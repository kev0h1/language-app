"""Build a portable copy with only the audio actually present in this pack."""
import argparse
from base64 import b64encode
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


def load_pack(directory, embed):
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
    if embed:
        # A stories-only build is useful during editing. A full build must include every card.
        stories = core_ids(False)
        embedded = core_ids(True) if set(ids) - stories else stories
        missing = embedded.difference(ids)
        if missing:
            raise ValueError(f"Missing {len(missing)} course clips, including {min(missing)}")
        package["audio"] = {k: data_url(directory / f"{k}.mp3", "audio/mpeg") for k in sorted(embedded)}
    return package


def defer_deck(html, packs):
    """Let the app render with the illustrated scenes before the larger deck arrives."""
    chunks = []
    for _, model, dest in packs:
        if not model.get("timings"):
            continue
        audio = model["audio"]
        rest = {k: audio.pop(k) for k in sorted(audio) if k not in model["timings"]}
        if rest:
            model["pending"] = list(rest)
            target = "window.MIZIZI_PACK" + (".tz" if dest == "audio-tz" else "")
            chunks.append(f"<script>Object.assign({target}.audio,{js_data(rest)});"
                          f"delete {target}.pending;</script>")
    return html.replace("</body>", "\n".join(chunks) + "\n</body>")


def assemble(directory, output, embed=False, tz=None):
    if output.exists():
        raise FileExistsError(f"Choose a new output directory instead of {output}.")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    package = load_pack(directory, embed)
    packs = [(directory, package, "audio")]
    if tz:
        other = load_pack(tz, embed)
        if set(other["ids"]) != set(package["ids"]):
            raise ValueError("The two regional packs must cover the same text.")
        for region, pack in [("KE", package), ("TZ", other)]:
            if not all(pack.get("speakers", {}).get(k, "").startswith(f"sw-{region}-") for k in pack["ids"]):
                raise ValueError(f"Expected sw-{region} voices.")
        package["tz"] = other
        packs.append((tz, other, "audio-tz"))
    if embed:
        html = defer_deck(embed_assets(html), packs)
    html, count = re.subn(r"^window\.MIZIZI_PACK = .*?; // AUDIO_MANIFEST$",
                          lambda _: f"window.MIZIZI_PACK = {js_data(package)}; // AUDIO_MANIFEST",
                          html, flags=re.MULTILINE)
    if count != 1:
        raise ValueError("Missing audio manifest slot in index.html.")
    output.mkdir(parents=True)
    for folder, pack, dest in packs:
        extra = set(pack["ids"]) - set(pack.get("audio", {})) - set(pack.get("pending", []))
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
    args = parser.parse_args()
    assemble(args.directory, args.output, args.embed, args.tz)
