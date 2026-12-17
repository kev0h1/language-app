# Mizizi · Kiswahili for adults

## Run the narrated edition

For the private adult prototype, start in this directory with Node.js, Python 3.10+ and internet access. Generate the audio once on the build machine.

```bash
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install edge-tts==7.4.2
python3 scripts/narrate.py audio --build build-ke
python3 -m http.server 8000 --bind 127.0.0.1 --directory build-ke
```

Open [the local app](http://127.0.0.1:8000/). For mobile, serve the contents of `build-ke` over HTTPS. Use a new output folder on each build. The generator can resume using the same `audio` directory. Add `--include-deck` to the generator to include the older study tools.

The default build embeds all 11 illustrations, fonts, code and 124 Kiswahili clips in the page. The 25 illustrated scenes include word timings. A phone can play them without a system voice or a follow-up request. The optional classic deck loads additional MP3s on demand. The source [index.html](index.html) can also be opened with the adjacent assets for development. It needs a device voice or a saved note for speech until a pack is built. Audio and generated builds stay out of Git.

## A first visit

1. Start **Matatu to town**. Select **Play whole story** to follow Juma from the stage to the market. Use **Listen** or **0.75×** to hear one line. Tap an underlined word to hear it or save it to the flashcard deck.
2. Read the note about Nairobi matatu art. Practise listening, speaking, reading and writing. Use **Read instead** when audio is unavailable. Transcript use leaves listening progress unchanged.
3. Mark a speaking attempt **Needs practice**. Check **Progress** for the next review. **Today** recommends a different story once you finish.
4. Try **My plan** with Immersion, Speaking and History. With no prior progress this recommends the Fort Jesus story in Mombasa. You can always pick any story in **Explore**.
5. Tap the avatar to add another local adult learner. Each profile has its own story session, bookmarks, progress and flashcards. The first profile inherits the existing prototype name and `ksw_state` on the same origin. Additional profiles use separate storage keys. The original optional Claude integrations are restricted to the first profile.

## How the course adapts

[learning.js](learning.js) ranks skills from each learner’s practice history. A chosen focus takes priority. The starting level and preferred topic guide story selection. Guided displays English support and short writing gaps. Independent expects full sentences. Immersion starts with different production tasks and Kiswahili speaking cues. Later speaking and writing exercises revisit the skill in a second context.

Each story has a separate memory record for each skill. After an error or hint the interval is ten minutes. Successful recall schedules 1, 3, 7, 21 and then 45 days. Early replays cannot advance that schedule. Up to two due exercises from previous stories return in a new lesson. A later success in two stories across three skills increases the suggested challenge. These are prototype thresholds. Speaking is self-assessed against a model, with no automated pronunciation rating. Writing checks a short list of model answers, so other valid translations may be missed.

[stories.js](stories.js) contains original fictional scenes, glossary items, exercises and links to the sources behind the cultural notes. The illustrations are generated artwork. The scenes teach Kenyan Kiswahili. Community stories do not certify proficiency in the community’s language. The wording, visuals and community context still need review by Kenyan speakers and community contributors before a pilot.

## Audio and privacy

- **Listening** uses the exact scene indexed by `story.listen[0]`. Replaying a saved session from a previous version also uses the current story. Choices unlock after playback ends or when the learner chooses **Read instead**.
- [narrate.py](scripts/narrate.py) sends only the fixed course text to the speech service at build time. It uses Microsoft’s synthetic Kenyan Kiswahili voices Rafiki and Zuri through the unofficial `edge-tts` client for the private prototype. Use a licensed speech provider for production and reviewed human voices for children’s stories and community languages.
- Playback tries a saved note for the same line, course audio, then a Kiswahili device voice. The default device preference is `sw-KE`. Device voices may use a network connection. Highlighting uses the timestamps of the packaged voice only.
- **Voice note** lets an adult record after confirming permission. **Choose audio** opens a local audio file, including a note from a phone recorder. Use up to 30 seconds and 8 MB. File support depends on the browser. **Recording help** offers phone capture and a link to the same line for Chrome or Safari if the embedded browser blocks recording or file selection.
- Preview a take before saving. A saved note overrides the line’s narration for all profiles in this browser. **Kiswahili → Saved recordings** lets you play or remove notes. IndexedDB stays local to this browser and origin. Clearing site data deletes saved notes. There is no voice upload, cross-device sync or private boundary between profiles. Speaking exercise takes are temporary.
- The legacy reading room, shadowing drills, spaced cards and proverbs are in **Practice** and **Progress**. Generated lessons, AI roleplay and optional legacy sync require the original `window.claude` runtime.

## Rebuild with other voices

Run `node scripts/extract.js index.html scripts/phrases.json` after content changes. The regular list contains all 445 prompts. Add `--stories` and write to a separate file for just the story prompts.

The existing single-voice or Google Cloud generators can still produce an `audio/manifest.json` and matching MP3s. Use `python3 scripts/voice_pack.py audio build-other --embed` to package a complete set. Omit `--embed` for a partial pack with separate asset files. Keep provider credentials out of the app and Git.

## Checks

```bash
node --test tests/*.test.js
python3 -m py_compile scripts/*.py
```

The tests exercise scheduling, different starting points, answer variants, content references, audio extraction, voice preference, stopped playback and microphone cleanup using test doubles. Check speech quality, microphone permissions and recording playback on physical phones before release.
