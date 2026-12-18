# Mizizi · Kiswahili for adults and shared reading

[Design and screen references](../../docs/09-design-language.md) · [Cultural story board](../../docs/10-cultural-board.md) · [Family book credits](books/README.md)

## Run the narrated edition

Use Node.js 20+, Python 3.10+, FFmpeg with libopus and libmp3lame, curl and internet access on the build machine. Generate the two regional casts, their complementary takes and the two independent readings once. Each command uses a separate cache so a rebuild can reuse unchanged clips.

```bash
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install edge-tts==7.4.2 onnxruntime==1.23.2 numpy
python3 scripts/narrate.py audio/ke --include-deck
python3 scripts/narrate.py audio/tz --include-deck --region TZ
python3 scripts/narrate.py audio/ke-alt --include-deck --alternate
python3 scripts/narrate.py audio/tz-alt --include-deck --region TZ --alternate
mkdir -p audio/model
model=https://huggingface.co/adoamesh/tiny-voca-swahili/resolve/e1b97760bc6897b2dd6aae4cacd350197bc0ee85
for file in swahili.onnx metadata.json cases.json
do
  curl --fail --location --silent --show-error "$model/$file" -o "audio/model/$file" || exit 1
done
python3 scripts/narrate_voca.py audio/model audio/voca
python3 scripts/voice_pack.py audio/ke build-full --embed --tz audio/tz --alternates audio/ke-alt audio/tz-alt --voca audio/voca
python3 -m http.server 8000 --bind 127.0.0.1 --directory build-full
```

Open [the local app](http://127.0.0.1:8000/). Serve the full contents of `build-full` over HTTPS on phones. Use a new output directory when rebuilding.

The six synthetic voices cover all 496 distinct course phrases. Lauwo George’s recordings cover 22 of those words and a separate set of 14 story cards. The 25 illustrated scenes use each speaker’s own MP3 and word timings. The page also embeds the other 407 course and card clips per speaker as Opus, including reading-room vocabulary and example sentences. If a browser cannot play Opus it loads the same speaker’s MP3. The remaining 64 study-tool phrases per speaker load on demand. Scenes render before the rest of the embedded audio arrives. The full page is about 26.2 MB before transport compression, which matters on mobile data.

The 12 original illustrations, local fonts, scripts, 16 illustrated book pages, 16 full readings and 36 short human recordings are also in the page. Opening [index.html](index.html) directly from the source tree works for visual development and human-read books. The original recordings and story cards work in that version. Other adult lines need a saved note or device voice. Generated packs and builds stay out of Git.

## A first visit

1. Start **Matatu to town**. Select **Play whole story** to follow Juma from the stage to the market. Use **Listen** or **0.75×** to hear one line. Tap an underlined word to hear it or save it to the flashcard deck.
2. Read the note about Nairobi matatu art. Practise listening, speaking, reading and writing. Use **Read instead** when audio is unavailable. Transcript use leaves listening progress unchanged.
3. Mark a speaking attempt **Needs practice**. Check **Progress** for the next review. **Today** recommends a different story once you finish.
4. Try **My plan** with Immersion, Speaking and History. With no prior progress this recommends the Fort Jesus story in Mombasa. You can always pick any story in **Explore**.
5. Tap the avatar to add another local adult learner. Each profile has its own story session, bookmarks, progress and flashcards. The first profile inherits the existing prototype name and `ksw_state` on the same origin. Additional profiles use separate storage keys. The original optional Claude integrations are restricted to the first profile.
6. Tap **Kiswahili → Lauwo George** to preview and select the original storyteller. In scene two of **Matatu to town**, tap *nauli* and listen. Rafiki reads Juma’s full question. Under **Practice → Spaced flashcards → Usafiri**, listen to *nauli* and *kituo* at both speeds. Change voices from the speaker name. Try **Rafiki**, **Zuri** or **Rafiki & Zuri**. **More AI voices** holds the other choices and side-by-side comparisons. A saved adult voice note still takes priority when enabled.
7. Open **Read together** on Today or Explore. Choose a book. Read aloud yourself, reveal English, listen to one page, or tap **Read to us**. Use the family prompt and return to the book later. Each adult profile remembers its page locally. Finishing resets that book. The two [credited books](books/README.md) use the original human recordings only. There is no child login, voice capture or grading in this reader.
8. Choose **My plan → Find my starting point** or open the check from Progress. The check is optional. You can skip questions, keep your existing plan or choose your own support. A saved session always stays available.

## Practise with Lauwo

Open **Practice → Practise with Lauwo** or `#lauwo`. In **Taxi ride**, listen to *Mbuzi* alone and then use **Hear the page** to hear the same word in the original sentence. Reveal the meaning, then save the card and find it in **Spaced flashcards → Maneno yangu**. Both recordings remain available in review, even after switching the course voice. **At home** brings six cards from the shorter book. **Course words** lists all 22 standalone recordings that also match the course. This view plays only the original narrator. It stores its position on the adult profile, separately from family reading and any paused lesson.

[The clip list](lauwo.js) matches entire strings. No text is generated in the narrator’s voice. Choosing him in the picker uses his recordings for the 22 matching course words and the Kenyan pair for other course lines. A picker demonstration can preview an individual word from the current line or a labelled book sample. The lesson always plays the displayed line. For new dialogue, obtain a matching recording with reuse permission and preserve the [edition credits and cut information](books/README.md). The 14 story cards use existing page assets and original recordings, outside the synthetic prompt list.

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
- The Kenya and Tanzania settings describe Microsoft’s presets. The Rafiki and Daudi clips can sound nearly identical. Zuri and Rehema also sound alike. Avoid claiming that the settings demonstrate regional accents. **Compare** follows the current line’s part and uses a second model. Only tapping a name or cast saves a change.
- [narrate_voca.py](scripts/narrate_voca.py) renders Jabali and Neema locally using [tiny-voca Kiswahili by adoamesh](https://huggingface.co/adoamesh/tiny-voca-swahili/tree/e1b97760bc6897b2dd6aae4cacd350197bc0ee85), trained on [Google WAXAL](https://huggingface.co/datasets/google/WaxalNLP) (`swa_tts`). The names are app labels for model indices 3 and 4. Both are synthetic. The model and training data use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Keep the credits and that licence with these two rendered audio sets. The generator checks the graph hash and reference pronunciation examples. It trims non-speech boundary frames, normalises levels and uses the actual phoneme durations for scene highlights. The packer trims trailing silence on compact clips. The browser needs no model download. No family notes or learner text enter either generator.
- Review short words, names, numbers and borrowed words with Kiswahili speakers before a pilot. No regional accent is asserted for Jabali or Neema. After changing pronunciation rules, use a fresh `audio/voca` directory. To reproduce the four-voice edition, omit both the extra generation step and `--voca` in the packaging and audit commands.
- A **Solo** AI choice uses the same voice throughout the synthetic course. **By character** assigns roles. In a pair, Zuri or Rehema voices flashcard words. Existing regional preferences stay in place, with Kenya as the default for new learners. Selecting a named voice never silently falls back to a different speaker. A device voice may need a network connection. Highlights always follow the playing recording’s own cues.
- **Voice note** lets an adult record after confirming permission. **Choose audio** opens a local audio file, including a note from a phone recorder. Use up to 30 seconds and 8 MB. File support depends on the browser. **Recording help** offers phone capture and a link to the same line for Chrome or Safari if the embedded browser blocks recording or file selection.
- Preview a take before saving. A saved note plays first on that exact line by default. Each learner can turn off **Play my saved voice notes first on matching lines** without deleting a recording. The voice comparison always plays the selected speaker. **Kiswahili → Saved recordings** lets you play or remove notes. IndexedDB stays local to this browser and origin. Clearing site data deletes saved notes. There is no voice upload, cross-device sync or private boundary between profiles. Speaking exercise takes are temporary.
- The legacy reading room, shadowing drills, spaced cards and proverbs are in **Practice** and **Progress**. Generated lessons, AI roleplay and optional legacy sync require the original `window.claude` runtime.

## Rebuild with other voices

Run `node scripts/extract.js index.html scripts/phrases.json` after content changes. The regular list contains 496 prompts. Write to a separate file with `--stories` for the 124 story phrases or `--cards` for the 432 embedded phrases.

An existing single-voice build can use `python3 scripts/voice_pack.py audio build-other --embed` with a complete `audio/manifest.json` and matching MP3s. Omit `--embed` for a partial pack with separate asset files. Keep provider credentials out of the app and Git.

### Try Google Chirp 3 HD for Kenyan Kiswahili

These recordings are optional. Generation uses the fixed [prompt list](scripts/phrases.json) on a build machine. The learner’s browser only requests audio files. Keep Google credentials, generated audio and model caches out of version control.

1. Choose a Google Cloud project with billing and [enable Cloud Text-to-Speech](https://console.cloud.google.com/apis/library/texttospeech.googleapis.com). Check [pricing](https://cloud.google.com/text-to-speech/pricing) and usage for that billing account. Authenticate locally with `gcloud auth login` and select the project with `gcloud config set project YOUR_PROJECT_ID`. A restricted `GOOGLE_TTS_API_KEY` from a secret store is also supported and takes precedence.
2. Run the commands below. Dry runs work offline. Discovery checks which [Google voices](https://cloud.google.com/text-to-speech/docs/chirp3-hd) the project offers for `sw-KE`. The two sample candidates are Charon and Kore. If unavailable, choose an exact name from discovery using `--voice`.

```bash
python3 scripts/gen_swahili_audio.py --dry-run --sample
python3 scripts/gen_swahili_audio.py --voices
python3 scripts/gen_swahili_audio.py --sample
```

Listen to the same question, reply, single word *nauli* and longer matatu introduction in `samples/<voice>/`. The eight samples use 322 characters. Check the rhythm of the question, the pronunciation of *themanini* and the pauses between sentences with Kenyan Kiswahili speakers. Only generate a full pack for a voice you want to evaluate in the app.

```bash
python3 scripts/gen_swahili_audio.py --voice sw-KE-Chirp3-HD-Charon --directory audio/charon
python3 scripts/gen_swahili_audio.py --voice sw-KE-Chirp3-HD-Kore --directory audio/kore
python3 scripts/voice_pack.py audio/ke build-google --embed --tz audio/tz --alternates audio/ke-alt audio/tz-alt --voca audio/voca --chirp audio/charon --chirp audio/kore
python3 tests/check_build.py build-google audio/ke audio/tz --alternates audio/ke-alt audio/tz-alt --voca audio/voca --chirp audio/charon --chirp audio/kore
```

For one choice, omit the other generation command and its `--chirp` argument in both commands. If importing a generated ZIP, point each `--chirp` at the extracted voice directory containing `manifest.json`. A complete voice currently takes 496 requests and 14,893 characters. Resume by rerunning the same command. A cached clip is reusable only when the voice, exact prompt and file bytes match.

The app only offers a Google voice after a full build with verified clips. The phone downloads the chosen MP3 on demand, so include all `audio-sw-KE-Chirp3-HD-*` directories when deploying. Select the speaker in **Kiswahili → Kenya**, then compare it to the original Kenyan cast on that same line. Slow playback works on the same file. These recordings have no word timing data, so the app omits word highlighting for them. Human book readings, story-only cards and saved voice notes keep their usual behaviour.

## Checks

```bash
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
python3 -m py_compile scripts/*.py tests/check_build.py
# After the full build, with ffmpeg installed
python3 tests/check_build.py build-full audio/ke audio/tz --alternates audio/ke-alt audio/tz-alt --voca audio/voca
```

Node tests cover placement, scheduling, content and voice routing. The build audit decodes 2,976 synthetic takes, 16 full human readings and 36 human clips. It checks signatures, embedded art, MP3 fallbacks and timing alignment. It also runs [the playback audit](tests/check_voices.js) against the built app, checking which audio actually reaches the player for each of the nine course choices across 496 phrases, plus the two audio targets on each of the 14 story cards. The audit also checks that every comparison uses the same text with different speech models. Check speech quality, microphone permissions and recording playback on physical phones before release.
