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


def story_ids():
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "lines.json"
        subprocess.run(["node", ROOT / "scripts/extract.js", ROOT / "index.html",
                        path, "--stories"], check=True)
        return {p["id"] for p in json.loads(path.read_text(encoding="utf-8"))}


def embed_assets(html):
    """Avoid follow-up artwork, script and font requests inside embedded browsers."""
    art = {p.stem: data_url(p, "image/webp") for p in sorted((ROOT / "art").glob("*.webp"))}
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


def assemble(directory, output, embed=False):
    manifest = json.loads((directory / "manifest.json").read_text(encoding="utf-8"))
    ids = list(dict.fromkeys(manifest["ids"]))
    if not ids or any(not re.fullmatch("[0-9a-f]{8}", key) for key in ids):
        raise ValueError("Expected one or more eight-digit audio IDs.")
    if output.exists():
        raise FileExistsError(f"Choose a new output directory instead of {output}.")
    for key in ids:
        if not (directory / f"{key}.mp3").stat().st_size:
            raise ValueError(f"Empty clip: {key}")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    package = {"voice": manifest["voice"], "ids": ids}
    for field in ("speakers", "timings"):
        if field in manifest:
            package[field] = manifest[field]
    embedded = set()
    if embed:
        embedded = story_ids()
        missing = embedded.difference(ids)
        if missing:
            raise ValueError(f"Missing {len(missing)} story clips, including {min(missing)}")
        package["audio"] = {k: data_url(directory / f"{k}.mp3", "audio/mpeg") for k in sorted(embedded)}
        html = embed_assets(html)
    html, count = re.subn(r"^window\.MIZIZI_PACK = .*?; // AUDIO_MANIFEST$",
                          lambda _: f"window.MIZIZI_PACK = {js_data(package)}; // AUDIO_MANIFEST",
                          html, flags=re.MULTILINE)
    if count != 1:
        raise ValueError("Missing audio manifest slot in index.html.")
    output.mkdir(parents=True)
    # The larger original flashcard deck loads individual MP3s only on demand.
    if len(ids) > len(embedded):
        (output / "audio").mkdir()
        for key in set(ids) - embedded:
            name = f"{key}.mp3"
            copyfile(directory / name, output / "audio" / name)
    if not embed:
        for name in ("art", "fonts"):
            copytree(ROOT / name, output / name)
        for source in [*ROOT.glob("*.js"), ROOT / "mizizi.css"]:
            copyfile(source, output / source.name)
    (output / "index.html").write_text(html, encoding="utf-8")
    print(f"Wrote {output} with {len(ids)} clips ({len(embedded)} embedded).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--embed", action="store_true", help="Bundle story media in index.html")
    args = parser.parse_args()
    assemble(args.directory, args.output, args.embed)
