#!/usr/bin/env python3
"""Record every phrase in the Kiswahili Mwalimu app with Google Cloud Text-to-Speech (sw-KE).

Usage:
  export GOOGLE_TTS_API_KEY=...        # key restricted to the Cloud Text-to-Speech API
  python3 gen_swahili_audio.py         # records all phrases into ./audio and builds kiswahili-audio.zip
  python3 gen_swahili_audio.py --voices          # list the Kenyan Swahili voices available
  VOICE=sw-KE-Chirp3-HD-Kore python3 gen_swahili_audio.py   # pick a specific voice
  python3 gen_swahili_audio.py --sample          # one test phrase per voice into ./samples

No API key? If gcloud is installed and logged in, the script uses `gcloud auth print-access-token`.
Standard library only. Re-running skips files that already exist.
"""
import json, os, sys, base64, subprocess, urllib.request, urllib.error, zipfile, time

API = "https://texttospeech.googleapis.com/v1"
KEY = os.environ.get("GOOGLE_TTS_API_KEY", "").strip()
from pathlib import Path
from voice_pack import check_voice, phrases

PHRASES = phrases()

def _req(method, path, body=None):
    url = API + path
    headers = {"Content-Type": "application/json; charset=utf-8"}
    if KEY:
        url += ("&" if "?" in url else "?") + "key=" + KEY
    else:
        try:
            tok = subprocess.check_output(["gcloud", "auth", "print-access-token"], text=True).strip()
        except Exception:
            sys.exit("Set GOOGLE_TTS_API_KEY, or install and log in to gcloud.")
        headers["Authorization"] = "Bearer " + tok
        proj = os.environ.get("GOOGLE_CLOUD_PROJECT")
        if proj:
            headers["x-goog-user-project"] = proj
    data = json.dumps(body).encode() if body is not None else None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers, method=method), timeout=60) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")
            if e.code in (429, 500, 503) and attempt < 3:
                time.sleep(2 ** attempt); continue
            sys.exit(f"Google API error {e.code}: {msg[:500]}")

def voices():
    vs = _req("GET", "/voices?languageCode=sw-KE").get("voices", [])
    return sorted(vs, key=lambda v: v["name"])

def pick_voice(vs):
    want = os.environ.get("VOICE")
    if want:
        return want
    for tag in ("Chirp3-HD", "Chirp-HD", "Neural2", "Wavenet", "Standard"):
        for v in vs:
            if tag in v["name"]:
                return v["name"]
    if vs:
        return vs[0]["name"]
    sys.exit("No sw-KE voices returned. Is the Text-to-Speech API enabled on this project?")

def synth(text, voice):
    body = {"input": {"text": text}, "voice": {"languageCode": "sw-KE", "name": voice},
            "audioConfig": {"audioEncoding": "MP3"}}
    return base64.b64decode(_req("POST", "/text:synthesize", body)["audioContent"])

def main():
    vs = voices()
    if "--voices" in sys.argv:
        for v in vs:
            print(v["name"], v.get("ssmlGender", ""))
        return
    if "--sample" in sys.argv:
        os.makedirs("samples", exist_ok=True)
        line = "Habari za asubuhi. Kikao kimeahirishwa hadi kesho saa tatu."
        for v in vs:
            open(f"samples/{v['name']}.mp3", "wb").write(synth(line, v["name"]))
            print("sample:", v["name"])
        return
    voice = pick_voice(vs)
    print(f"Voice: {voice}  ({len(PHRASES)} phrases)")
    os.makedirs("audio", exist_ok=True)
    check_voice(Path("audio"), voice)
    for i, p in enumerate(PHRASES, 1):
        path = f"audio/{p['id']}.mp3"
        if os.path.exists(path) and os.path.getsize(path) > 0:
            continue
        open(path, "wb").write(synth(p["text"], voice))
        print(f"[{i}/{len(PHRASES)}] {p['text'][:60]}")
    with open("audio/manifest.json", "w") as f:
        json.dump({"voice": voice, "ids": [p["id"] for p in PHRASES]}, f)
    with zipfile.ZipFile("kiswahili-audio.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name in sorted(os.listdir("audio")):
            z.write(os.path.join("audio", name), "audio/" + name)
    print("Done: kiswahili-audio.zip — send it back to Claude.")

if __name__ == "__main__":
    main()
