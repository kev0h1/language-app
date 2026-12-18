"""Audit regional and individual playback against the original generated voice packs."""
import argparse
from array import array
from base64 import b64decode
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from restore_audio import embedded_pack
from voice_pack import nia_lines


def unpack(data):
    return b64decode(data.split(',', 1)[1], validate=True)


def decode(raw):
    result = subprocess.run([
        'ffmpeg', '-threads', '1', '-v', 'error', '-xerror', '-nostdin', '-i', 'pipe:0',
        '-ac', '1', '-ar', '24000', '-f', 's16le', '-'
    ], input=raw, capture_output=True, check=True)
    samples = array('h', result.stdout)
    assert len(samples) > 3600 and max(samples) > 128, 'Empty or silent audio'
    return len(samples) / 24


def check(build, kenya, tanzania, alternates=None, voca=None, chirp=None, nia=None):
    src = (build / 'index.html').read_text(encoding='utf-8')
    pack = embedded_pack(src)
    assert '<script src=' not in src
    for tag, folder in [('ART', 'art'), ('BOOKS', 'books')]:
        embedded = json.loads(re.search(r'window\.MIZIZI_'+tag+r'=(.*?);</script>', src)[1])
        for path in (ROOT / folder).iterdir():
            if path.suffix not in ('.webp', '.jpg', '.mp3'):
                continue
            key = path.stem if tag == 'ART' else path.name
            raw = unpack(embedded[key])
            assert raw == path.read_bytes(), path
            if path.suffix == '.mp3':
                decode(raw)
        print('Verified', len(embedded), tag, 'assets', flush=True)
    phrases = {p['id']: p['text'] for p in json.loads((ROOT / 'scripts/phrases.json').read_text())}
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / 'cards.json'
        subprocess.run(['node', ROOT / 'scripts/extract.js', ROOT / 'index.html',
                        path, '--cards'], check=True)
        core = {p['id'] for p in json.loads(path.read_text())}
    packs = [('KE', kenya, pack, 'audio'), ('TZ', tanzania, pack['tz'], 'audio-tz')]
    assert bool(alternates) == ('alternate' in pack)
    assert bool(voca) == ('jabali' in pack) == ('neema' in pack)
    if voca:
        for name in ('jabali', 'neema'):
            assert set(pack[name]['speakers'].values()) == {'sw-voca-' + name}
            packs.append(('voca', voca / name, pack[name], 'audio-' + name))
    if alternates:
        assert len(src.encode()) < 25 * 1024 * 1024, 'Page too large for static delivery'
        packs.extend([('KE', alternates[0], pack['alternate'], 'audio-alt'),
                      ('TZ', alternates[1], pack['tz']['alternate'], 'audio-tz-alt')])
        subprocess.run(['node', ROOT / 'tests/check_voices.js', build], check=True)
    planned = [json.loads((folder / 'manifest.json').read_text()) for folder in chirp or []]
    assert pack.get('chirp', []) == [g['voice'] for g in planned]
    hd = all('sw-KE-Chirp3-HD-' + name in pack.get('chirp', []) for name in ('Charon', 'Kore'))
    assert bool(pack.get('chirpPacks')) == hd
    for directory, google in zip(chirp or [], planned):
        voice = google['voice']
        assert re.fullmatch(r'sw-KE-Chirp3-HD-[A-Za-z0-9]+', voice)
        files = build / ('audio-' + voice)
        assert set(google['ids']) == set(phrases)
        model = pack.get('chirpPacks', {}).get(voice.rsplit('-', 1)[-1])
        if model:
            external = {k for k, text in phrases.items() if k not in core and len(text)>30}
            assert model['voice'] == voice and set(model['audio']) == set(phrases) - external
            assert {p.stem for p in files.glob('*.mp3')} == external
            assert set(model['pending']) == set(model['audio']) - set(pack['timings'])
        else:
            assert {p.stem for p in files.glob('*.mp3')} == set(phrases)

        def verify_google(key):
            raw = unpack(model['audio'][key]) if model and key in model['audio'] else (files / (key + '.mp3')).read_bytes()
            assert raw == (directory / (key + '.mp3')).read_bytes()
            expected = sha256((voice + '\n' + phrases[key] + '\n').encode() + raw).hexdigest()
            assert expected == google['digests'][key], key
            length = decode(raw)
            if model and key in model.get('timings', {}):
                cue = json.loads((directory / 'cues.json').read_text())[key]
                assert cue['digest'] == expected and cue['ms'] == model['timings'][key]
                assert len(cue['ms']) == len(pack['timings'][key])
                assert sorted(set(cue['ms'])) == cue['ms'] and 0 <= cue['ms'][0] and cue['ms'][-1] < length, key

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(verify_google, phrases))
        print(voice, 'verified', len(phrases), 'verified from page and assets' if model else 'on-demand', 'MP3s', flush=True)
    assert bool(nia) == bool(pack.get('nia'))
    if nia:
        guest = pack['nia']
        ids = {p['id'] for p in nia_lines()}
        assert set(guest['ids']) == set(guest['timings']) == set(guest['audio']) == ids
        cues = json.loads((nia / 'cues.json').read_text())
        for key in ids:
            raw = unpack(guest['audio'][key])
            assert raw == (nia / (key + '.mp3')).read_bytes()
            expected = sha256((guest['voice'] + '\n' + phrases[key] + '\n').encode() + raw).hexdigest()
            ms = guest['timings'][key]
            assert cues[key] == {'digest':expected,'ms':ms}
            assert sorted(set(ms)) == ms and len(ms) == len(pack['timings'][key])
            assert 0 <= ms[0] and ms[-1] < decode(raw), key
        print('Verified',len(ids),'guest lines with Leda.')
    for region, folder, model, extra in packs:
        assert set(model['ids']) == set(phrases)
        embedded_keys = {'dafa5081', 'd5981fc0'} if hd else core
        assert set(model['audio']) == embedded_keys
        assert model['folder'] == extra
        standalone = set(phrases) - (set(model['timings']) if alternates and not hd else embedded_keys)
        assert {p.stem for p in (build / extra).glob('*.mp3')} == standalone
        scene_lines = json.loads(subprocess.check_output(
            ['node', '-p', "JSON.stringify([...require('./stories.js').flatMap(s=>s.pages),...require('./nyumbani.js').actors].map(p=>p[1]))"], cwd=ROOT))
        assert {phrases[k] for k in model['timings']} == set(scene_lines)

        def verify(key):
            speaker = model['speakers'][key]
            assert speaker.startswith('sw-'+region+'-'), speaker
            text = phrases[key]
            signature = sha256((speaker + '\n' + text).encode()).hexdigest()
            assert signature == (folder / f'{key}.key').read_text(), key
            raw = (folder / f'{key}.mp3').read_bytes()
            if key in standalone:
                assert (build / extra / f'{key}.mp3').read_bytes() == raw, key
            if key in embedded_keys:
                embedded = unpack(model['audio'][key])
                if alternates and key in standalone:
                    assert embedded.startswith(b'OggS')
                    # Check the actual cached conversion for this MP3, not just a filename.
                    signature = sha256(b'opus-19-tail-v2\n' + raw).hexdigest()
                    assert (folder / '.compact' / (signature + '.ogg')).read_bytes() == embedded, key
                    raw = embedded
                else:
                    assert raw == embedded, key
            length = decode(raw)
            if key in model['timings']:
                times = model['timings'][key]
                assert len(times) == len(re.findall(r"[^\W\d_]+(?:[’'][^\W\d_]+)*", text.lower())), key
                assert sorted(set(times)) == times and 0 <= times[0] and times[-1] < length, key

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(verify, model['ids']))
        print(extra, 'verified', len(phrases), 'clips,', len(embedded_keys), 'embedded', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ('build', 'kenya', 'tanzania'):
        parser.add_argument(arg, type=Path)
    parser.add_argument("--alternates", type=Path, nargs=2)
    parser.add_argument("--voca", type=Path)
    parser.add_argument("--chirp", type=Path, action="append")
    parser.add_argument("--nia", type=Path)
    args = parser.parse_args()
    check(args.build, args.kenya, args.tanzania, args.alternates, args.voca, args.chirp, args.nia)
