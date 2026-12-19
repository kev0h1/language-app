"""Build a portable copy with only the audio actually present in this pack."""
import argparse
from base64 import b64encode
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
from shutil import copyfile, copytree
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def phrases():
    return json.loads(Path(__file__).with_name("phrases.json").read_text(encoding="utf-8"))


def check_voice(directory, voice):
    """Resuming should never silently mix the two speakers."""
    marker = directory / "voice.txt"
    manifest = directory / "manifest.json"
    if marker.exists():
        existing = marker.read_text(encoding="utf-8")
    elif manifest.exists():
        existing = json.loads(manifest.read_text(encoding="utf-8"))["voice"]
    elif any(directory.glob("*.mp3")):
        raise ValueError("Unlabelled clips. Generate in a clean directory.")
    else:
        existing = voice
    if existing != voice:
        raise ValueError(f"Found {existing} clips. Generate {voice} in a clean directory.")
    marker.write_text(voice, encoding="utf-8")


def data_url(path, mime):
    return f"data:{mime};base64," + b64encode(path.read_bytes()).decode("ascii")


COMPACT_VERSION = b"opus-19-tail-v2\n"
EXTRA_NAMES = ("jabali", "neema")


def compact_clip(path):
    """Keep all decks inline at phone-friendly size. Retain the original MP3 as a fallback."""
    source = path.read_bytes()
    signature = sha256(COMPACT_VERSION + source).hexdigest()
    cache = path.parent / ".compact" / (signature + ".ogg")
    if not cache.exists():
        cache.parent.mkdir(exist_ok=True)
        encoded = subprocess.run([
            "ffmpeg", "-nostdin", "-threads", "1", "-v", "error", "-i", "pipe:0",
            # Shorten only trailing silence. Keep the full internal pauses and
            # 140 ms after the last sound. Scene cues always use the original MP3.
            "-af", "areverse,silenceremove=start_periods=1:start_duration=0.005:"
                   "start_threshold=-62dB:start_silence=0.14,areverse",
            "-map_metadata", "-1", "-c:a", "libopus", "-b:a", "19k", "-vbr", "on",
            "-application", "voip", "-f", "opus", "pipe:1"
        ], input=source, stdout=subprocess.PIPE, check=True).stdout
        if not encoded.startswith(b"OggS") or len(encoded) < 500:
            raise ValueError(f"Unable to compress {path}")
        tmp = cache.with_suffix(".part")
        tmp.write_bytes(encoded)
        tmp.replace(cache)
    return data_url(cache, "audio/ogg")


def js_data(value):
    return json.dumps(value, separators=(",", ":")).replace("<", r"\u003c")


def core_ids(with_cards):
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "lines.json"
        subprocess.run(["node", ROOT / "scripts/extract.js", ROOT / "index.html",
                        path, "--cards" if with_cards else "--stories"], check=True)
        return {p["id"] for p in json.loads(path.read_text(encoding="utf-8"))}


def embed_assets(html):
    """Avoid follow-up artwork, script and font requests inside embedded browsers."""
    art = {p.stem: data_url(p, "image/webp") for p in sorted((ROOT / "art").glob("*.webp"))}
    pages = {p.name: data_url(p, "image/jpeg" if p.suffix == ".jpg" else "audio/mpeg")
             for p in sorted((ROOT / "books").iterdir()) if p.suffix in (".jpg", ".mp3")}
    html = html.replace("<body>", "<body>\n<script>window.MIZIZI_BOOKS=" + js_data(pages) + ";</script>")
    css = (ROOT / "mizizi.css").read_text(encoding="utf-8")
    for font in (ROOT / "fonts").glob("*.woff"):
        css = css.replace("fonts/" + font.name, data_url(font, "font/woff"))
    for license_file in (ROOT / "fonts").glob("*OFL.txt"):
        css += "\n/*" + license_file.read_text(encoding="utf-8") + "*/"
    html = re.sub(r'<link rel="preload" href="fonts/[^>]+>', "", html)
    html = html.replace('<link href="mizizi.css" rel="stylesheet">', "<style>" + css + "</style>")
    html = html.replace("<body>", "<body>\n<script>window.MIZIZI_ART=" + js_data(art) + ";</script>")

    def inline(match):
        code = (ROOT / match[1]).read_text(encoding="utf-8").replace("</script", r"<\/script")
        return "<script>\n" + code + "\n</script>"

    return re.sub(r'<script src="([\w.-]+\.js)"></script>', inline, html)


def load_pack(directory, embed, compact=False, scenes_only=False):
    manifest = json.loads((directory / "manifest.json").read_text(encoding="utf-8"))
    ids = list(dict.fromkeys(manifest["ids"]))
    if not ids or any(not re.fullmatch("[0-9a-f]{8}", key) for key in ids):
        raise ValueError("Expected one or more eight-digit audio IDs.")
    for key in ids:
        if not (directory / f"{key}.mp3").stat().st_size:
            raise ValueError(f"Empty clip: {key}")
    package = {"voice": manifest["voice"], "ids": ids}
    for field in ("speakers", "timings"):
        if field in manifest:
            package[field] = manifest[field]
    embedded = set()
    if embed and scenes_only:
        package["audio"] = {k: data_url(directory / (k + ".mp3"), "audio/mpeg")
                            for k in sorted(package["timings"]) if k in {"dafa5081", "d5981fc0"}}
    elif embed:
        # A stories-only build is useful during editing. A full build must include every card.
        stories = core_ids(False)
        embedded = core_ids(True) if set(ids) - stories else stories
        missing = embedded.difference(ids)
        if missing:
            raise ValueError(f"Missing {len(missing)} course clips, including {min(missing)}")
        def encode(k):
            path = directory / f"{k}.mp3"
            if compact and k not in package.get("timings", {}):
                return k, compact_clip(path)
            return k, data_url(path, "audio/mpeg")

        with ThreadPoolExecutor(max_workers=4) as pool:
            package["audio"] = dict(pool.map(encode, sorted(embedded)))
    return package


def defer_deck(html, packs):
    """Let the app render with the illustrated scenes before the larger deck arrives."""
    chunks = []
    for _, model, _, suffix in packs:
        scenes = model.get("timings") or packs[0][1].get("timings")
        if not scenes or not model.get("audio"):
            continue
        audio = model["audio"]
        rest = {k: audio.pop(k) for k in sorted(audio) if k not in scenes}
        if rest:
            model["pending"] = list(rest)
            target = "window.MIZIZI_PACK" + suffix
            chunks.append(f"<script>Object.assign({target}.audio,{js_data(rest)});"
                          f"delete {target}.pending;</script>")
    return html.replace("</body>", "\n".join(chunks) + "\n</body>")


def nia_lines():
    scenes = json.loads(subprocess.check_output(
        ["node", "-p", "JSON.stringify([...require('./stories.js'),{pages:require('./nyumbani.js').actors}])"], cwd=ROOT))
    wanted = {page[1] for s in scenes for page in s['pages'] if page[0] == 'Nia'}
    lines = [p for p in phrases() if p['text'] in wanted]
    if not wanted or len(lines) != len(wanted):
        raise ValueError("Regenerate the course prompts to include Nia's dialogue.")
    return lines


def google_pack(folder, ids, existing, *, guest=False):
    """Only expose a complete set of distinct, verified sw-KE recordings."""
    from gen_swahili_audio import CHIRP, signature
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    voice = manifest["voice"]
    if not CHIRP.fullmatch(voice) or any(pack.get("voice") == voice for _, pack, _, _ in existing):
        raise ValueError("Expected a distinct sw-KE Chirp 3 HD voice.")
    if guest and voice != "sw-KE-Chirp3-HD-Leda":
        raise ValueError("Expected the Leda recordings for Nia.")
    lines = {p["id"]: p["text"] for p in (nia_lines() if guest else phrases())}
    if set(ids) != set(lines) or set(manifest["ids"]) != set(lines) or len(manifest["ids"]) != len(lines):
        raise ValueError("Google voices need the full course, including every flashcard.")
    for key, text in lines.items():
        raw = (folder / (key + ".mp3")).read_bytes()
        if not raw or signature(voice, text, raw) != manifest.get("digests", {}).get(key):
            raise ValueError(f"Wrong or changed audio for {voice} / {key}")
        if any(raw == (other / (key + ".mp3")).read_bytes() for other, *_ in existing):
            raise ValueError(f"Duplicated speaker audio for {voice} / {key}")
    model = {"voice": voice, "ids": ids}
    cues = folder / "cues.json"
    if cues.exists():
        timings = json.loads(cues.read_text(encoding="utf-8"))
        if set(timings) != set(existing[0][1]["timings"]).intersection(ids):
            raise ValueError(f"Missing scene cues for {voice}")
        for key, cue in timings.items():
            ms = cue["ms"]
            if (cue["digest"] != manifest["digests"][key] or ms != sorted(set(ms)) or
                    len(ms) != len(existing[0][1]["timings"][key]) or ms[0] < 0):
                raise ValueError(f"Invalid scene cues for {voice} / {key}")
        model["timings"] = {k: cue["ms"] for k, cue in timings.items()}
    return model


def assemble(directory, output, embed=False, tz=None, alternates=None, voca=None, chirp=None, nia=None):
    if output.exists():
        raise FileExistsError(f"Choose a new output directory instead of {output}.")
    if voca and not alternates:
        raise ValueError("Add the two extra speakers to a complete regional build.")
    if alternates and not tz:
        raise ValueError("Supply both regional packs before adding single-speaker takes.")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    from gen_swahili_audio import DEFAULT_VOICES
    # Keep both Kenyan HD takes at source quality for every prompt, including the deck.
    # Keep regional comparison samples inline. Other Microsoft clips load on demand.
    voices = {json.loads((folder / "manifest.json").read_text())["voice"] for folder in chirp or []}
    hd = embed and set(DEFAULT_VOICES).issubset(voices)
    package = load_pack(directory, embed, bool(alternates), scenes_only=hd)
    packs = [(directory, package, "audio", "")]
    if tz:
        package["tz"] = load_pack(tz, embed, bool(alternates), scenes_only=hd)
        packs.append((tz, package["tz"], "audio-tz", ".tz"))
        for region, (folder, model, dest, suffix) in enumerate(list(packs)):
            locale = ["KE", "TZ"][region]
            if set(model["ids"]) != set(package["ids"]):
                raise ValueError("The two regional packs must cover the same text.")
            if not all(model.get("speakers", {}).get(k, "").startswith(f"sw-{locale}-") for k in model["ids"]):
                raise ValueError(f"Expected sw-{locale} voices.")
            if alternates:
                extra = load_pack(alternates[region], embed, True, scenes_only=hd)
                expected = ({"sw-KE-RafikiNeural", "sw-KE-ZuriNeural"} if locale == "KE"
                            else {"sw-TZ-DaudiNeural", "sw-TZ-RehemaNeural"})
                if (set(extra["ids"]) != set(model["ids"]) or
                        set(extra["timings"]) != set(model["timings"]) or
                        any({model["speakers"][k], extra["speakers"][k]} != expected for k in model["ids"])):
                    raise ValueError(f"Complementary sw-{locale} recordings are missing or mismatched.")
                model["alternate"] = extra
                packs.append((alternates[region], extra, dest+"-alt", suffix+".alternate"))
    if voca:
        for name in EXTRA_NAMES:
            extra = load_pack(voca / name, embed, True, scenes_only=hd)
            if (set(extra["ids"]) != set(package["ids"]) or
                    set(extra.get("timings", {})) != set(package["timings"]) or
                    any(extra.get("speakers", {}).get(k) != "sw-voca-" + name for k in package["ids"])):
                raise ValueError(f"Missing or mismatched audio for {name}.")
            package[name] = extra
            packs.append((voca / name, extra, "audio-" + name, "." + name))
    if chirp and not alternates:
        raise ValueError("Add Google voices to a complete regional build.")
    # Keep every word and card inline. Only standalone studio and reading passages
    # can use a same-origin MP3, keeping the HTML under the static file limit.
    external = set()
    if hd:
        external = {p['id'] for p in phrases() if len(p['text']) > 30} - core_ids(True)
    for folder in chirp or []:
        model = google_pack(folder, package["ids"], packs)
        voice = model["voice"]
        package.setdefault("chirp", []).append(voice)
        suffix = ""
        if hd and voice in DEFAULT_VOICES:
            name = voice.rsplit("-", 1)[-1]
            model["audio"] = {k: data_url(folder / (k + ".mp3"), "audio/mpeg") for k in model["ids"] if k not in external}
            package.setdefault("chirpPacks", {})[name] = model
            suffix = ".chirpPacks." + name
        packs.append((folder, model, "audio-" + voice, suffix))
    if nia:
        if not hd:
            raise ValueError("Nia requires both embedded Kenyan Google voices.")
        ids = [p["id"] for p in nia_lines()]
        guest = google_pack(nia, ids, packs, guest=True)
        guest["audio"] = {key: data_url(nia / (key + ".mp3"), "audio/mpeg") for key in ids}
        package["nia"] = guest
    for _, model, dest, _ in packs:
        model["folder"] = dest
    if embed:
        html = defer_deck(embed_assets(html), packs)
    html, count = re.subn(r"^window\.MIZIZI_PACK = .*?; // AUDIO_MANIFEST$",
                          lambda _: f"window.MIZIZI_PACK = {js_data(package)}; // AUDIO_MANIFEST",
                          html, flags=re.MULTILINE)
    if count != 1:
        raise ValueError("Missing audio manifest slot in index.html.")
    if embed and len(html.encode("utf-8")) >= 25 * 1024 * 1024:
        raise ValueError(f"Page too large for static delivery ({len(html.encode('utf-8'))} bytes).")
    output.mkdir(parents=True)
    for folder, pack, dest, _ in packs:
        # Only compact Opus takes need a standalone copy of the original MP3.
        extra = set(pack["ids"]) - set(pack.get("audio", {}))
        if hd or not alternates:
            extra -= set(pack.get("pending", []))
        if extra:
            (output / dest).mkdir()
            for key in extra:
                name = f"{key}.mp3"
                copyfile(folder / name, output / dest / name)
    if not embed:
        for name in ("art", "fonts", "books"):
            copytree(ROOT / name, output / name)
        for source in [*ROOT.glob("*.js"), ROOT / "mizizi.css"]:
            copyfile(source, output / source.name)
    (output / "index.html").write_text(html, encoding="utf-8")
    print(f"Wrote {output} with {len(package['ids'])} phrases and {len(packs)} voice pack(s).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--embed", action="store_true", help="Bundle story media in index.html")
    parser.add_argument("--tz", type=Path, help="A second pack narrated in Tanzanian Kiswahili")
    parser.add_argument("--alternates", type=Path, nargs=2, metavar=("KENYA", "TANZANIA"),
                        help="Complementary takes for individual speaker selection. Embedding uses ffmpeg.")
    parser.add_argument("--voca", type=Path, help="Folder of Jabali and Neema clips from narrate_voca.py")
    parser.add_argument("--chirp", type=Path, action="append", help="Complete Google sw-KE speaker folder. Repeat per voice.")
    parser.add_argument("--nia", type=Path, help="Leda’s guest lines for Nia, embedded only")
    args = parser.parse_args()
    assemble(args.directory, args.output, args.embed, args.tz, args.alternates, args.voca, args.chirp, args.nia)
