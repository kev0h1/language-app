#!/usr/bin/env python3
"""Build exact Kenyan Kiswahili recordings with Google Cloud Text-to-Speech.

Run with --voices, --sample or --dry-run first. Only the static script is sent.
Use a signed-in gcloud CLI (or GOOGLE_TTS_API_KEY in the build environment).
"""
import argparse
import base64
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import time
import urllib.error
import urllib.request
import zipfile

API = "https://texttospeech.googleapis.com/v1"
LANGUAGE = "sw-KE"
CHIRP = re.compile(r"sw-KE-Chirp3-HD-[A-Za-z0-9]+")
DEFAULT_VOICES = ("sw-KE-Chirp3-HD-Charon", "sw-KE-Chirp3-HD-Kore")
# Juma's fare question, the reply, the fare flashcard and the longer opening.
SAMPLE_IDS = ("dafa5081", "d5981fc0", "9e94ee60", "02879fde")


def sample_lines(lines):
    by_id = {line["id"]: line for line in lines}
    return [by_id[k] for k in SAMPLE_IDS]


def discovery(request):
    response = request("GET", "/voices?languageCode=sw-KE")
    return sorted({v["name"] for v in response.get("voices", [])
                   if LANGUAGE in v.get("languageCodes", [])
                   and CHIRP.fullmatch(v.get("name", ""))})


def select_voices(available, requested):
    if not available:
        raise ValueError("Google returned no sw-KE Chirp 3 HD voices. Check the project and API.")
    if not requested or len(set(requested)) != len(requested):
        raise ValueError("Choose distinct voices.")
    missing = [v for v in requested if v not in available]
    if missing:
        raise ValueError("Unavailable in this project: " + ", ".join(missing)
                         + ". Choose from " + ", ".join(available))
    return requested


def synth(request, text, voice):
    if not CHIRP.fullmatch(voice) or not text.strip() or len(text.encode()) > 5000:
        raise ValueError("Invalid voice or text for Kenyan Kiswahili synthesis.")
    body = {"input": {"text": text}, "voice": {"languageCode": LANGUAGE, "name": voice},
            "audioConfig": {"audioEncoding": "MP3"}}
    raw = base64.b64decode(request("POST", "/text:synthesize", body)["audioContent"], validate=True)
    if len(raw) < 500 or not (raw.startswith(b"ID3") or raw[0] == 255 and raw[1] & 224 == 224):
        raise ValueError("The response did not contain a playable MP3 candidate.")
    return raw


def signature(voice, text, raw):
    return sha256((voice + "\n" + text + "\n").encode() + raw).hexdigest()


def record(request, voice, lines, directory, *, complete=False, progress=None):
    """Reuse only matching takes. A sample set is never a published course pack."""
    if not CHIRP.fullmatch(voice):
        raise ValueError("Expected a sw-KE Chirp 3 HD voice.")
    directory.mkdir(parents=True, exist_ok=True)
    marker = directory / "voice.txt"
    if marker.exists() and marker.read_text().strip() != voice:
        raise ValueError("Use a separate directory for each voice.")
    if not marker.exists() and any(directory.glob("*.mp3")):
        raise ValueError("Use a clean folder for these recordings.")
    marker.write_text(voice)
    hashes = {}
    next_request = 0
    for i, line in enumerate(lines, 1):
        key, text = line["id"], line["text"]
        if not re.fullmatch(r"[0-9a-f]{8}", key) or key in hashes:
            raise ValueError("Invalid or duplicate audio ID.")
        path = directory / (key + ".mp3")
        stamp = path.with_suffix(".sha256")
        if not (path.is_file() and stamp.is_file() and
                stamp.read_text() == signature(voice, text, path.read_bytes())):
            # Stay under the default Chirp project quota even for very short words.
            time.sleep(max(0, next_request - time.monotonic()))
            next_request = time.monotonic() + 0.36
            raw = synth(request, text, voice)
            tmp = path.with_suffix(".part")
            tmp.write_bytes(raw)
            tmp.replace(path)
            stamp.write_text(signature(voice, text, raw))
        hashes[key] = stamp.read_text()
        if progress:
            progress(i, len(lines))
    if complete:
        manifest = {"voice": voice, "ids": list(hashes), "digests": hashes}
        temp = directory / "manifest.tmp"
        temp.write_text(json.dumps(manifest), encoding="utf-8")
        temp.replace(directory / "manifest.json")


def archive(result, folders):
    """Allowlist only the current manifest and its audio. Exclude local settings and old files."""
    with zipfile.ZipFile(result, "w", zipfile.ZIP_DEFLATED) as output:
        for dest, directory in folders.items():
            manifest = directory / "manifest.json"
            ids = json.loads(manifest.read_text(encoding="utf-8"))["ids"]
            output.write(manifest, dest + "/manifest.json")
            for key in ids:
                if not re.fullmatch(r"[0-9a-f]{8}", key):
                    raise ValueError("Bad audio ID")
                output.write(directory / (key + ".mp3"), dest + "/" + key + ".mp3")


def cli_request():
    headers = {"Content-Type": "application/json; charset=utf-8"}
    key = os.getenv("GOOGLE_TTS_API_KEY", "").strip()
    if key:
        headers["x-goog-api-key"] = key
    else:
        try:
            token = subprocess.check_output(["gcloud", "auth", "print-access-token"], text=True).strip()
            project = os.getenv("GOOGLE_CLOUD_PROJECT") or subprocess.check_output(
                ["gcloud", "config", "get-value", "project"], text=True).strip()
        except (OSError, subprocess.CalledProcessError):
            raise SystemExit("Sign in with gcloud and select a project before generating audio.") from None
        if not project or project == "(unset)" or not token:
            raise SystemExit("Set GOOGLE_CLOUD_PROJECT and sign in with gcloud.")
        headers.update({"Authorization": "Bearer " + token, "x-goog-user-project": project})

    def request(method, path, body=None):
        req = urllib.request.Request(API + path, headers=headers, method=method,
                                     data=json.dumps(body).encode() if body is not None else None)
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=60) as response:
                    return json.load(response)
            except urllib.error.HTTPError as error:
                if error.code in (429, 500, 502, 503, 504) and attempt < 3:
                    time.sleep(2 ** attempt)
                    continue
                raise SystemExit(f"Google TTS returned {error.code}. Check the project, API, billing and quota.") from None
    return request


def main():
    from voice_pack import phrases
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--voices", action="store_true", help="List the project's sw-KE Chirp 3 HD voices")
    mode.add_argument("--nia", action="store_true", help="Record only the lines for Nia with Leda")
    mode.add_argument("--sample", action="store_true", help="Read four actual course prompts per voice")
    parser.add_argument("--voice", default=os.getenv("VOICE"), help="Full voice name returned by --voices")
    parser.add_argument("--directory", type=Path, help="Output folder for a single course voice")
    parser.add_argument("--dry-run", action="store_true", help="Count requests without authentication or synthesis")
    args = parser.parse_args()
    if args.voices:
        if args.dry_run:
            parser.error("Discovery needs an authenticated request.")
        print(*discovery(cli_request()), sep="\n")
        return
    if args.directory and args.sample:
        parser.error("Samples are kept separately in samples/<voice>.")
    lines = sample_lines(phrases()) if args.sample else phrases()
    requested = [args.voice] if args.voice else list(DEFAULT_VOICES if args.sample else DEFAULT_VOICES[:1])
    if args.nia:
        from voice_pack import nia_lines
        lines, requested = nia_lines(), ["sw-KE-Chirp3-HD-Leda"]
        if not args.directory and not args.dry_run:
            parser.error("Choose a separate --directory for Nia.")
    print(f"{len(requested)} voice(s), {len(lines)*len(requested)} requests, "
          f"{sum(len(p['text']) for p in lines)*len(requested)} characters before caching")
    if args.dry_run:
        return
    request = cli_request()
    for voice in select_voices(discovery(request), requested):
        output = Path("samples") / voice if args.sample else (args.directory or Path("audio"))
        print(voice, output)
        record(request, voice, lines, output, complete=not args.sample)
        if not args.sample:
            result = output.with_name(voice + ".zip") if args.directory else Path("kiswahili-audio.zip")
            archive(result, {voice if args.directory else "audio": output})
            print("Saved", result)


if __name__ == "__main__":
    main()
