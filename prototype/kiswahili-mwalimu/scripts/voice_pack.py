"""Build a portable copy with only the audio actually present in this pack."""
import json
from pathlib import Path
import re
from shutil import copyfile, copytree
import sys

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


def assemble(directory, output):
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
    package = json.dumps({"voice": manifest["voice"], "ids": ids}).replace("<", r"\u003c")
    html, count = re.subn(r"^window\.MIZIZI_PACK = .*?; // AUDIO_MANIFEST$",
                          lambda _: f"window.MIZIZI_PACK = {package}; // AUDIO_MANIFEST",
                          html, flags=re.MULTILINE)
    if count != 1:
        raise ValueError("Missing audio manifest slot in index.html.")
    (output / "audio").mkdir(parents=True)
    for key in ids:
        name = f"{key}.mp3"
        copyfile(directory / name, output / "audio" / name)
    for name in ("art", "fonts"):
        copytree(ROOT / name, output / name)
    for source in [*ROOT.glob("*.js"), ROOT / "mizizi.css"]:
        copyfile(source, output / source.name)
    (output / "index.html").write_text(html, encoding="utf-8")
    print(f"Wrote {output} with {len(ids)} clips.")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Usage: python3 voice_pack.py AUDIO_FOLDER NEW_OUTPUT_FOLDER")
    assemble(Path(sys.argv[1]), Path(sys.argv[2]))
