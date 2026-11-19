# Kiswahili Mwalimu (prototype)

A single-file web app for intermediate adult learners of Kenyan Kiswahili. It's the seed of the Wazazi level.

## Run

Open `index.html` in a browser. Progress is saved to `localStorage`. The AI features (roleplays, feedback, generated reading texts) and cloud sync need the Claude artifact runtime (`window.claude`) and are hidden without it.

## Audio

Audio is looked up by an FNV-1a hash of the normalised phrase text (`audio/<id>.mp3`). Clips are not committed.

```bash
cd scripts
python3 -m venv .venv && source .venv/bin/activate
pip install edge-tts
node extract.js ../index.html phrases.json   # refresh the phrase list after editing content
# embed the new phrase list into the generator script, or adapt it to read phrases.json
python3 gen_swahili_audio_edge.py            # writes audio/*.mp3 and kiswahili-audio.zip
```

Then copy `audio/` next to `index.html` and fill the `AUDIO` set in `index.html` with the ids from `audio/manifest.json`.

- `gen_swahili_audio_edge.py`: free Microsoft sw-KE neural voices (Zuri, Rafiki) via edge-tts. Unofficial; personal and prototype use only.
- `gen_swahili_audio.py`: Google Cloud Text-to-Speech (sw-KE, Chirp 3 HD), using the official API with your key.
