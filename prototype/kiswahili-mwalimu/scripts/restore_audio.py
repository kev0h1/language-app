"""Restore build caches from a trusted, complete Mizizi release without API calls."""
import argparse
from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from gen_swahili_audio import DEFAULT_VOICES, signature
from voice_pack import phrases, nia_lines


def embedded_pack(html):
    """Read the manifest and deferred clips as data without executing the page."""
    match = re.search(r'^window\.MIZIZI_PACK = (.*?); // AUDIO_MANIFEST$', html, re.M)
    if not match:
        raise ValueError("No audio manifest in this page.")
    pack = json.loads(match[1])
    for suffix, contents in re.findall(r'Object.assign\(window\.MIZIZI_PACK([.\w]*)\.audio,(\{.*?\})\);', html):
        target = pack
        for field in suffix.split('.')[1:]:
            target = target[field]
        rest = json.loads(contents)
        if set(target['pending']) != set(rest) or set(target['audio']).intersection(rest):
            raise ValueError("Incomplete or overlapping deferred audio.")
        target['audio'].update(rest)
    return pack


def restore(build, output):
    if output.exists():
        raise FileExistsError("Choose a new output directory.")
    pack = embedded_pack((build / 'index.html').read_text(encoding='utf-8'))
    texts = {p['id']: p['text'] for p in phrases()}
    if any(not re.fullmatch('[0-9a-f]{8}', key) for key in texts):
        raise ValueError("Invalid course ID.")
    if not pack.get('chirpPacks'):
        raise ValueError("Use a complete release with both Google voices.")
    models = [('ke', pack, 'audio'), ('ke-alt', pack['alternate'], 'audio-alt'),
              ('tz', pack['tz'], 'audio-tz'), ('tz-alt', pack['tz']['alternate'], 'audio-tz-alt')]
    for voice in DEFAULT_VOICES:
        name = voice.rsplit('-', 1)[-1]
        model = pack['chirpPacks'][name]
        if model['voice'] != voice or not set(model['audio']).issubset(texts):
            raise ValueError(f"Unexpected {name} recordings or mismatched course.")
        models.append((name.lower(), model, None))
    if 'nia' in pack:
        models.append(('leda', pack['nia'], None))
    count = 0
    with TemporaryDirectory(dir=output.parent) as tmp:
        staging = Path(tmp) / 'cache'
        for name, model, folder in models:
            if name == 'leda':
                texts = {p['id']: p['text'] for p in nia_lines()}
                if model['voice'] != 'sw-KE-Chirp3-HD-Leda':
                    raise ValueError("Unexpected guest voice")
            count += len(texts)
            if set(model['ids']) != set(texts) or (folder and model['folder'] != folder):
                raise ValueError(f"Unexpected audio pack for {name}.")
            target = staging / name
            target.mkdir(parents=True)
            digest = {}
            times = model.get('timings', {})
            for key, text in texts.items():
                path = target / (key + '.mp3')
                if key in model['audio']:
                    url = model['audio'][key]
                    if not url.startswith('data:audio/mpeg;base64,'):
                        raise ValueError(f"Expected an original MP3 for {key}.")
                    raw = b64decode(url.split(',', 1)[1], validate=True)
                else:
                    if not folder and name == 'leda':
                        raise ValueError("Missing guest recording.")
                    source = folder or ('audio-' + model['voice'])
                    raw = (build / source / path.name).read_bytes()
                if not raw:
                    raise ValueError(f"Empty recording for {key}.")
                path.write_bytes(raw)
                if folder:
                    tag = sha256((model['speakers'][key] + '\n' + text).encode()).hexdigest()
                    path.with_suffix('.key').write_text(tag)
                    if key in times:
                        path.with_suffix('.timing.json').write_text(json.dumps(times[key]))
                else:
                    digest[key] = signature(model['voice'], text, raw)
                    path.with_suffix('.sha256').write_text(digest[key])
            if folder:
                manifest = {k: model[k] for k in ('voice', 'ids', 'speakers', 'timings')}
            else:
                manifest = {'voice': model['voice'], 'ids': list(texts), 'digests': digest}
                (target / 'voice.txt').write_text(model['voice'])
                if times:
                    cues = {k: {'digest': digest[k], 'ms': ms} for k, ms in times.items()}
                    (target / 'cues.json').write_text(json.dumps(cues))
            (target / 'manifest.json').write_text(json.dumps(manifest))
        staging.rename(output)
    print(f"Restored {count} recordings to {output}.")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build', type=Path, help='Trusted release directory with index.html and audio folders')
    parser.add_argument('output', type=Path, help='New local cache, usually audio/')
    args = parser.parse_args()
    restore(args.build, args.output)
