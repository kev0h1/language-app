#!/usr/bin/env python3
"""Record every Kiswahili Mwalimu phrase with Microsoft's free Kenyan Swahili neural voices.

No account or API key. Setup:  pip install edge-tts
Run:      python3 gen_swahili_audio_edge.py              # Zuri (female, sw-KE)
          VOICE=sw-KE-RafikiNeural python3 gen_swahili_audio_edge.py   # Rafiki (male)
          python3 gen_swahili_audio_edge.py --sample     # one test clip per voice into ./samples
Output:   kiswahili-audio.zip — send it back to Claude. Re-running skips finished clips.
"""
import asyncio, json, os, sys, zipfile
try:
    import edge_tts
except ImportError:
    sys.exit("Install first:  pip install edge-tts")

from pathlib import Path
from voice_pack import check_voice, phrases

PHRASES = phrases()
VOICES = ["sw-KE-ZuriNeural", "sw-KE-RafikiNeural"]

async def save(text, voice, path):
    err = RuntimeError("No audio data")
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, voice).save(path)
            if os.path.getsize(path) > 0:
                return
        except Exception as e:
            err = e
        await asyncio.sleep(2 ** attempt)
    sys.exit(f"Failed on: {text[:60]} ({err})")

async def main():
    if "--sample" in sys.argv:
        os.makedirs("samples", exist_ok=True)
        for v in VOICES:
            await save("Habari za asubuhi. Kikao kimeahirishwa hadi kesho saa tatu.", v, f"samples/{v}.mp3")
            print("sample:", v)
        return
    voice = os.environ.get("VOICE", VOICES[0])
    print(f"Voice: {voice}  ({len(PHRASES)} phrases)")
    os.makedirs("audio", exist_ok=True)
    check_voice(Path("audio"), voice)
    for i, p in enumerate(PHRASES, 1):
        path = f"audio/{p['id']}.mp3"
        if os.path.exists(path) and os.path.getsize(path) > 0:
            continue
        await save(p["text"], voice, path + ".part")
        os.replace(path + ".part", path)
        print(f"[{i}/{len(PHRASES)}] {p['text'][:60]}")
    with open("audio/manifest.json", "w") as f:
        json.dump({"voice": voice, "ids": [p["id"] for p in PHRASES]}, f)
    with zipfile.ZipFile("kiswahili-audio.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name in sorted(os.listdir("audio")):
            z.write(os.path.join("audio", name), "audio/" + name)
    print("Done: kiswahili-audio.zip — send it back to Claude.")

asyncio.run(main())
