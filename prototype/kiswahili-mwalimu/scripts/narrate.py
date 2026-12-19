"""Prepare exact Kiswahili MP3s for a private prototype with edge-tts."""
import argparse
import asyncio
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
ZURI = "sw-KE-ZuriNeural"
RAFIKI = "sw-KE-RafikiNeural"


def script(include_deck, region="KE", alternate=False):
    """Use the same ID normalization as the client and keep scenes first."""
    def extract(path, *args):
        subprocess.run(["node", ROOT / "scripts/extract.js", ROOT / "index.html",
                        path, *args], check=True)
        return json.loads(path.read_text(encoding="utf-8"))

    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "lines.json"
        lines = extract(path, "--stories")
        if include_deck:
            lines += extract(path)
    stories = json.loads(subprocess.check_output(
        ["node", "-p", "JSON.stringify([...require('./stories.js'),{pages:require('./nyumbani.js').actors}])"], cwd=ROOT))
    speakers = {text: RAFIKI if role in ("Juma", "Mvuvi", "Mjomba", "Mwenyeji", "Salim", "Baba")
                else ZURI for story in stories for role, text, *_ in story["pages"]}
    entries = {line["id"]: line["text"] for line in lines}
    if not set(speakers).issubset(entries.values()):
        raise ValueError("A scene is missing from the phrase list")
    cast = {RAFIKI: "sw-TZ-DaudiNeural", ZURI: "sw-TZ-RehemaNeural"} if region == "TZ" else {RAFIKI: RAFIKI, ZURI: ZURI}
    # Each regional pair has one complementary take per line for single-speaker playback.
    if alternate:
        cast[ZURI], cast[RAFIKI] = cast[RAFIKI], cast[ZURI]
    return [(key, text, cast[speakers.get(text, ZURI)], text in speakers)
            for key, text in sorted(entries.items(), key=lambda item: item[1] not in speakers)]


async def generate(directory, lines):
    directory.mkdir(parents=True, exist_ok=True)
    slots = asyncio.Semaphore(3)
    if os.environ.get("SSL_CERT_FILE"):
        from edge_tts.network import SSL_CTX
        SSL_CTX.load_verify_locations(os.environ["SSL_CERT_FILE"])
    timings = {}

    async def record(key, text, voice, scene):
        path = directory / (key + ".mp3")
        marker = path.with_suffix(".key")
        marks = path.with_suffix(".timing.json")
        signature = hashlib.sha256((voice + "\n" + text).encode()).hexdigest()
        if (path.exists() and path.stat().st_size and marker.exists()
                and marker.read_text() == signature and (not scene or (marks.exists() and json.loads(marks.read_text())))):
            if scene:
                timings[key] = json.loads(marks.read_text())
            return
        part = path.with_suffix(".part")
        async with slots:
            for attempt in range(4):
                try:
                    client = edge_tts.Communicate(text, voice, proxy=os.getenv("HTTPS_PROXY"),
                                                  boundary="WordBoundary")
                    meta = part.with_suffix(".metadata")
                    await client.save(str(part), str(meta) if scene else None)
                    if scene:
                        cues = [json.loads(line) for line in meta.read_text().splitlines()]
                        meta.unlink()
                        # Never highlight mismatched words if provider tokenization changes.
                        words = re.findall(r"[^\W\d_]+(?:[’'][^\W\d_]+)*", text.lower())
                        spoken = [c["text"].lower() for c in cues]
                        if words != spoken:
                            print("No alignment", key, flush=True)
                        timings[key] = [round(c["offset"] / 10000) for c in cues] if words == spoken else []
                    if part.stat().st_size < 1000:
                        raise ValueError("Empty speech response")
                    part.replace(path)
                    if scene:
                        marks.write_text(json.dumps(timings[key]))
                    marker.write_text(signature)
                    print(key, voice, path.stat().st_size, flush=True)
                    return
                except Exception as exc:
                    part.unlink(missing_ok=True)
                    print(key, type(exc).__name__, flush=True)
                    if attempt == 3:
                        raise RuntimeError(f"Failed to narrate {key}") from None
                    await asyncio.sleep(2 ** attempt)

    await asyncio.gather(*(record(*entry) for entry in lines))
    country = "Kenyan" if lines[0][2].startswith("sw-KE-") else "Tanzanian"
    manifest = {"voice": country + " Kiswahili · Synthetic", "timings": timings,
                "ids": [key for key, *_ in lines],
                "speakers": {key: voice for key, _, voice, _ in lines}}
    (directory / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--include-deck", action="store_true", help="Also narrate the classic deck")
    parser.add_argument("--build", type=Path, help="Write a self-contained story edition to a new folder")
    parser.add_argument("--region", choices=["KE", "TZ"], default="KE")
    parser.add_argument("--alternate", action="store_true", help="Generate the second speaker for each line in a separate cache")
    args = parser.parse_args()
    if args.alternate and args.build:
        parser.error("Package complementary takes with voice_pack.py and the matching main pack.")
    asyncio.run(generate(args.directory, script(args.include_deck, args.region, args.alternate)))
    if args.build:
        from voice_pack import assemble
        assemble(args.directory, args.build, embed=True)
