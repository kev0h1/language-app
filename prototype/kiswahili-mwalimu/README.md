# Mizizi · Kiswahili for adults and shared reading

[Design and screen references](../../docs/09-design-language.md) · [Cultural story board](../../docs/10-cultural-board.md) · [Family book credits](books/README.md)

## Run the narrated edition

Start here with Node.js 20+, Python 3.10+ and internet access on the build machine. Generate the private prototype’s two adult audio packs once. Use a separate cache per region.

```bash
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install edge-tts==7.4.2
python3 scripts/narrate.py audio/ke --include-deck
python3 scripts/narrate.py audio/tz --include-deck --region TZ
python3 scripts/voice_pack.py audio/ke build-full --embed --tz audio/tz
python3 -m http.server 8000 --bind 127.0.0.1 --directory build-full
```

Open [the local app](http://127.0.0.1:8000/). Serve the full contents of `build-full` over HTTPS on phones. Use a new output directory when rebuilding. Keep the two caches to reuse clips whose text and voice are unchanged.

Each regional pack has 496 distinct phrases. The page embeds all 432 that a built-in course story or flashcard can use, including reading-room vocabulary and example sentences. The 25 illustrated scene recordings in each pack have word timings. The first screen can render before the remaining embedded cards arrive. The other 64 study-tool recordings per region load on demand. The complete page is about 24 MB before transport compression. Initial load cost on mobile data remains a trade-off.

The 12 original illustrations, local fonts, scripts, 16 illustrated book pages and 16 human recordings are also in the page. Opening [index.html](index.html) directly from the source tree works for visual development and human-read books. Adult speech in that version needs a saved note or a device voice. Generated packs and builds stay out of Git.

## A first visit

1. Start **Matatu to town**. Select **Play whole story** to follow Juma from the stage to the market. Use **Listen** or **0.75×** to hear one line. Tap an underlined word to hear it or save it to the flashcard deck.
2. Read the note about Nairobi matatu art. Practise listening, speaking, reading and writing. Use **Read instead** when audio is unavailable. Transcript use leaves listening progress unchanged.
3. Mark a speaking attempt **Needs practice**. Check **Progress** for the next review. **Today** recommends a different story once you finish.
4. Try **My plan** with Immersion, Speaking and History. With no prior progress this recommends the Fort Jesus story in Mombasa. You can always pick any story in **Explore**.
5. Tap the avatar to add another local adult learner. Each profile has its own story session, bookmarks, progress and flashcards. The first profile inherits the existing prototype name and `ksw_state` on the same origin. Additional profiles use separate storage keys. The original optional Claude integrations are restricted to the first profile.

6. In **Kiswahili**, compare the same two lines across regions. Switch the course voices. Open **Practice → Spaced flashcards** and expand a topic. Check the labels, both speeds and the adult note option. New cards and feedback let you play the word and sentence separately. During recall, choosing to hear the answer schedules another attempt.
7. Open **Read together** on Today or Explore. Choose a book. Read aloud yourself, reveal English, listen to one page, or tap **Read to us**. Use the family prompt and return to the book later. Each adult profile remembers its page locally. Finishing resets that book. The two [credited books](books/README.md) use the original human recordings only. There is no child login, voice capture or grading in this reader.
8. Choose **My plan → Find my starting point** or open the check from Progress. The check is optional. You can skip questions, keep your existing plan or choose your own support. A saved session always stays available.

## A starting suggestion

[placement.js](placement.js) samples two reading passages, two listening questions, one written verb and one self-assessed spoken request. It averages answered prompts within each skill, then averages skills equally. Skipped prompts are excluded. At least three answers across two skills are needed for a suggestion. Guided is the default below 55%. Independent starts at 55%. Immersion requires at least 85%, five answers and a fully successful productive task. These are provisional support settings, with no proficiency certification.

Only the selected plan is saved. No placement answers enter the review schedule. When focus is automatic, a suggested weak skill can go first until practised. Turning off **Adapt support as I practise** keeps the selected support even with strong past results. Reviews still adapt. No story is locked.

## How the course adapts

[learning.js](learning.js) ranks skills from each learner’s practice history. A chosen focus takes priority. The starting level and preferred topic guide story selection. Guided displays English support and short writing gaps. Independent expects full sentences. Immersion starts with different production tasks and Kiswahili speaking cues. Later speaking and writing exercises revisit the skill in a second context.

Each story has a separate memory record for each skill. After an error or hint the interval is ten minutes. Successful recall schedules 1, 3, 7, 21 and then 45 days. Early replays cannot advance that schedule. Up to two due exercises from previous stories return in a new lesson. A later success in two stories across three skills increases the suggested challenge. These are prototype thresholds. Speaking is self-assessed against a model, with no automated pronunciation rating. Writing checks a short list of model answers, so other valid translations may be missed.

[stories.js](stories.js) contains original fictional scenes, glossary items, exercises and links to the sources behind the cultural notes. The illustrations are generated artwork. The scenes teach Kenyan Kiswahili. Community stories do not certify proficiency in the community’s language. The wording, visuals and community context still need review by Kenyan speakers and community contributors before a pilot.

## Audio and privacy

- **Listening** uses the exact scene indexed by `story.listen[0]`. Replaying a saved session from a previous version also uses the current story. Choices unlock after playback ends or when the learner chooses **Read instead**.
- [narrate.py](scripts/narrate.py) sends only the fixed course text to the speech service at build time. It uses Microsoft’s synthetic Kenyan Kiswahili voices Rafiki and Zuri, or Tanzanian Kiswahili voices Daudi and Rehema, through the unofficial `edge-tts` client for the private prototype. Use a licensed speech provider for production and reviewed human voices for children’s stories and community languages.
- A saved adult note for the same text comes first. The chosen regional pack or selected Kiswahili device voice follows. Kenya is the default and fallback course pack. A device voice may use a network connection. A sample button auditions just the named voice. Only the playing clip’s own timings can drive highlights.
- **Voice note** lets an adult record after confirming permission. **Choose audio** opens a local audio file, including a note from a phone recorder. Use up to 30 seconds and 8 MB. File support depends on the browser. **Recording help** offers phone capture and a link to the same line for Chrome or Safari if the embedded browser blocks recording or file selection.
- Preview a take before saving. A saved note overrides the line’s narration for all profiles in this browser. **Kiswahili → Saved recordings** lets you play or remove notes. IndexedDB stays local to this browser and origin. Clearing site data deletes saved notes. There is no voice upload, cross-device sync or private boundary between profiles. Speaking exercise takes are temporary.
- The legacy reading room, shadowing drills, spaced cards and proverbs are in **Practice** and **Progress**. Generated lessons, AI roleplay and optional legacy sync require the original `window.claude` runtime.

## Rebuild with other voices

Run `node scripts/extract.js index.html scripts/phrases.json` after content changes. The regular list contains 496 prompts. Write to a separate file with `--stories` for the 124 story phrases or `--cards` for the 432 embedded phrases.

The existing single-voice or Google Cloud generators can still produce an `audio/manifest.json` and matching MP3s. Use `python3 scripts/voice_pack.py audio build-other --embed` to package a complete set. Omit `--embed` for a partial pack with separate asset files. Keep provider credentials out of the app and Git.

## Checks

```bash
node --test tests/*.test.js
python3 -m py_compile scripts/*.py tests/check_build.py
# After the full build, with ffmpeg installed
python3 tests/check_build.py build-full audio/ke audio/tz
```

Node tests cover placement, scheduling, content and voice routing. The build audit decodes all 1,008 audio files, checks text and voice signatures, verifies embedded art and checks timing alignment. Check speech quality, microphone permissions and recording playback on physical phones before release.
