# Mizizi · Kiswahili for adults

Open [index.html](index.html) with the adjacent JS, CSS, artwork and fonts in place. There are no packages to install for the app. For microphone testing, serve this directory on localhost or HTTPS. From this folder, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local app](http://127.0.0.1:8000/).

## A first visit

1. Start **Matatu to town**. Follow Juma from the stage to the market. Tap a marked word to hear it when a voice is available, or save it to the original flashcard deck.
2. Read the note about Nairobi matatu art. Practise listening, speaking, reading and writing. Use **Read instead** when audio is unavailable. Transcript use leaves listening progress unchanged.
3. Mark a speaking attempt **Needs practice**. Check **Progress** for the next review. **Today** recommends a different story once you finish.
4. Try **My plan** with Immersion, Speaking and History. With no prior progress this recommends the Fort Jesus story in Mombasa. You can always pick any story in **Explore**.
5. Tap the avatar to add another local adult learner. Each profile has its own story session, bookmarks, progress and flashcards. The first profile inherits the existing prototype name and `ksw_state` on the same origin. Additional profiles use separate storage keys. The original optional Claude integrations are restricted to the first profile.

## How the course adapts

[learning.js](learning.js) ranks skills from each learner’s practice history. A chosen focus takes priority. The starting level and preferred topic guide story selection. Guided displays English support and short writing gaps. Independent expects full sentences. Immersion starts with different production tasks and Kiswahili speaking cues. Later speaking and writing exercises revisit the skill in a second context.

Each story has a separate memory record for each skill. After an error or hint the interval is ten minutes. Successful recall schedules 1, 3, 7, 21 and then 45 days. Early replays cannot advance that schedule. Up to two due exercises from previous stories return in a new lesson. A later success in two stories across three skills increases the suggested challenge. These are prototype thresholds. Speaking is self-assessed against a model, with no automated pronunciation rating. Writing checks a short list of model answers, so other valid translations may be missed.

[stories.js](stories.js) contains original fictional scenes, glossary items, exercises and links to the sources behind the cultural notes. The illustrations are generated artwork. The scenes teach Kenyan Kiswahili. Community stories do not certify proficiency in the community’s language. The wording, visuals and community context still need review by Kenyan speakers and community contributors before a pilot.

## Audio and privacy

- For original lines, playback prefers a saved family recording, a packaged clip, then a Kiswahili system voice. Automatic selection prefers `sw-KE`. Where these are absent, the app offers recording and an explicit link to Google Translate. Device voices may use the device provider's online service.
- **Listening** includes eight separate narrated excerpts. [listening.js](listening.js) records the work, author, translator, reader, page, source MP3 and per-story Creative Commons licence. The app streams the unmodified recordings from [Global Storybooks](https://globalstorybooks.net/) only on request. The player links to the relevant [Storybooks Kenya](https://global-asp.github.io/storybooks-kenya/stories/sw/) page and licence. These passages are separate from Juma’s and the other original stories’ dialogue.
- Speaking practice takes stay in memory. The app drops the take when leaving the exercise. An adult can explicitly save a model line in IndexedDB after confirming permission. Use **Kiswahili → Saved recordings** to replay or remove it. Recordings are shared by profiles on this browser. There is no upload or cross-device family archive. Browser storage can be cleared and is not an account or a privacy boundary.
- The legacy reader, shadowing drills, spaced cards and proverbs are in **Practice** and **Progress**. Generated lessons, AI roleplay and optional legacy sync require the original `window.claude` runtime. Story records are local.

## Prepare an optional Kenyan voice pack

MP3s are excluded from Git. To prepare a local build with the existing generators, start in this directory. The checked-in phrase list covers the original study tools and the new scenes. Regenerate the list after content edits.

```bash
node scripts/extract.js index.html scripts/phrases.json
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install edge-tts
cd scripts
python3 gen_swahili_audio_edge.py --sample
VOICE=sw-KE-ZuriNeural python3 gen_swahili_audio_edge.py
python3 voice_pack.py audio ../build-zuri
```

Open the new build’s index file or host the whole output directory. The packer validates IDs and clip presence, copies the runtime assets and injects the matching manifest into the copy. Use a new output directory each time. Add `--stories` to the extraction command for a smaller recording run and regenerate the full list before committing. Human excerpts are kept separate.

The Edge generator is unofficial and intended for personal prototyping. `sw-KE-RafikiNeural` is another option. Run a different speaker in a clean working directory to avoid mixing cached voices. For Google Cloud, use the existing `gen_swahili_audio.py --voices` and `--sample` options with an authorised project, then run the generator and packer. Google usage may incur charges. Keep credentials outside the app and Git. Use reviewed human recordings for children’s content and community languages.

## Checks

```bash
node --test tests/*.test.js
python3 -m py_compile scripts/*.py
```

The tests exercise scheduling, different starting points, answer variants, content references, audio extraction, voice preference, stopped playback and microphone cleanup using test doubles. Check speech quality, microphone permissions and recording playback on physical phones before release.
