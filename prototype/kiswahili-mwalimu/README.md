# Mizizi · Kiswahili for adults and shared reading

[Design and screen references](../../docs/09-design-language.md) · [Cultural story board](../../docs/10-cultural-board.md) · [Family book credits](books/README.md)

## Run the narrated edition

The narrated edition uses Google’s Kenyan Kiswahili voices Charon and Kore by default. Juma asks the fare in Charon’s voice. The conductor replies in Kore’s voice. Kore also reads flashcards. Leda takes Nia’s 18 lines across **Karibu Nyumbani** and **A Saturday with Nia**. Leda is a synthetic character voice. Google’s [voice catalogue](https://cloud.google.com/text-to-speech/docs/chirp3-hd) does not identify a child speaker for Kenyan Kiswahili. **Charon & Kore only** restores Kore on Nia’s lines. A learner can select a solo speaker, another pair, Lauwo’s available recordings or a Kiswahili device voice.

### Reuse a private release

If you have a trusted copy of the narrated edition’s `dist` directory, use the matching Git revision and an empty workspace for the cache. Run `python3 scripts/restore_audio.py /path/to/dist audio`. This recovers the six complete voices, any Nia guest takes, original MP3s, timings and cache markers locally. It refuses to overwrite an existing folder. Run the packaging command below and [audit the rebuild](#checks). For the same source revision, `diff -qr /path/to/dist build-full` should report no differences. Restore before editing the prompt list. After a content change, only new and changed prompts need fresh audio.

### Generate and package

Use Node.js 20+, Python 3.10+, FFmpeg and a separate folder for each speaker. To generate missing recordings, first [configure Google Cloud](#google-cloud-recordings). The generation commands below contact speech services and may incur charges. If the six verified packs and the optional guest takes already exist, start at the alignment step. With current `cues.json` files you can go straight to packaging. Packaging and playback never call a synthesis API.

```bash
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install edge-tts==7.4.2 numpy scipy

# Generate only the packs you need.
python3 scripts/narrate.py audio/ke --include-deck
python3 scripts/narrate.py audio/tz --include-deck --region TZ
python3 scripts/narrate.py audio/ke-alt --include-deck --alternate
python3 scripts/narrate.py audio/tz-alt --include-deck --region TZ --alternate
python3 scripts/gen_swahili_audio.py --voice sw-KE-Chirp3-HD-Charon --directory audio/charon
python3 scripts/gen_swahili_audio.py --voice sw-KE-Chirp3-HD-Kore --directory audio/kore
python3 scripts/gen_swahili_audio.py --nia --directory audio/leda

# Estimate read-along timings locally for each new recording.
python3 scripts/align_chirp.py audio/charon audio/ke audio/ke-alt audio/tz audio/tz-alt
python3 scripts/align_chirp.py audio/kore audio/ke audio/ke-alt audio/tz audio/tz-alt
python3 scripts/align_chirp.py audio/leda audio/ke audio/ke-alt audio/tz audio/tz-alt

# Package and serve a fresh output directory.
python3 scripts/voice_pack.py audio/ke build-full --embed --tz audio/tz --alternates audio/ke-alt audio/tz-alt --chirp audio/charon --chirp audio/kore --nia audio/leda
python3 -m http.server 8000 --bind 127.0.0.1 --directory build-full
```

Open [the local app](http://127.0.0.1:8000/). Serve all of `build-full` over HTTPS on phones. The page is about 25.1 MB before transport compression. Each of the six full synthetic voices covers 636 distinct prompts. The Google cast covers 57 timed lines, including 18 extra Leda takes. All chapter, story and flashcard Google recordings are in the page. The eight longest classic reading and studio passages per Google speaker load from the same site as MP3s. Two comparison lines for each of the other four speakers are included. Their other clips load from the same site on demand.

[The alignment script](scripts/align_chirp.py) estimates word starts for each Google recording by matching it against four timed readings of the exact scene. These highlights are approximate. Keep them out of pronunciation scoring. Rerun alignment if the recording or wording changes. The packer rejects stale timings and omits highlighting if the file is absent. Both playback speeds use the same recording and timeline.

The 18 original illustrations, local fonts, scripts, 16 illustrated book pages, 16 full readings and 36 short human recordings are also in the page. Opening [index.html](index.html) directly from the source tree works for visual development and human-read books. The original recordings and story cards work in that version. Other adult lines need a saved note or device voice. Generated packs and builds stay out of Git.

## Karibu Nyumbani

Open **Today → All 8 days**, **Explore → Karibu Nyumbani** or `#karibu`. A learner with a standalone lesson underway keeps that lesson at the top of Today. Every chapter day opens directly. These are visits in a suggested order, with no calendar locks.

| Day | What happens | What to try |
| --- | --- | --- |
| 1 · Nia calls | Answer a call from Nairobi. | Try five optional speaking turns before seeing examples. Try a made-up name and place, or skip straight to the story. |
| 2 · Who is in the picture? | Meet Baba the goalkeeper. | Switch from *niko* to *yuko* when talking about someone else. |
| 3 · Before the rain | A pair of socks saves the match. | Make a plan with *mvua ikinyesha* and *tutacheza*. |
| 4 · The third cup | Two people set out three cups. | Compare *wawili* and *vitatu*. Guess who uses the blue cup. |
| 5 · The referee at the door | A knock resolves the guess. | Respond to *Hodi!* and offer tea. |
| 6 · Ginger or milk? | Bibi chooses ginger. Nia notes your choice. | Talk about what you like and what Bibi likes. |
| 7 · The spoon test | The tray is missing two spoons. | Try *vijiko viwili* before Nia gives the answer. |
| 8 · Bibi takes your seat | Become the host. Use the choice from Day 6. | Welcome Bibi, offer a drink, listen for her new order and ask for two cups. |

### Chapter checks

1. Use the **2 min** option on Day 1. Mark how much help you used, save and exit. Reopen the day and check the next question. **5 min** pauses after two skill activities, **10 min** runs through the day, and **25 min · Mwalimu** adds five scripted dialogue turns. Time estimates never stop an answer mid-turn. A workshop you already chose stays in your saved visit.
2. Open **Support**. Set Reconnecting for speaking, Guided for writing and Immersion for reading. In automatic mode each skill uses its own practice history. Reconnecting hides the prompt until requested. Try **Read instead** on a listening activity and check that no listening credit appears. Speaking uses self-assessment. A learner can accept another valid written response after comparing it to an example.
3. Leave the day and open another one. Return after 30 minutes, or reopen a saved place immediately. The recap uses only scenes already completed. Try Day 4 through the guess, then enter Day 5. Choose water on Day 6 and check the example offered on Day 8. Due grammar or skill exercises return one at a time, including from **Progress**.
4. Open **Pamoja** from the map or a day’s time choices. Read the dialogue aloud together, reveal English if helpful, then try that day’s game. Reopening `#pamoja` restores the family page. This mode has no narrator, recording or grading. **Books with a storyteller** opens the original human recordings.
5. Use a second local profile. The visits, family page and first-call support choices must be separate. A first call stores the level of help used for each question. Practice writing drafts stay in session storage. Submitted text can remain in local feedback until the learner continues. The app sends no chapter responses to a tutor service.

[nyumbani.js](nyumbani.js) holds the script and exact narration text. Days 3–5 borrow the Saturday story pages. [visit.js](visit.js) stores progress separately under `learner.nyumbani` and uses the shared memory schedule. [chapter-ui.js](chapter-ui.js) presents the adult and family routes. Keep story character assignments in `actors` and extend [visits.test.js](tests/visits.test.js) when adding a day. The rainfall and Kenyan tea notes link to the same sources as their stories. The rest of the family details are fictional. Review the new dialogue, art, recorded pronunciations and in-person prompts with Kenyan speakers before wider release.

## A first visit

1. Start **Matatu to town** and choose **10 min**. Select **Play whole story** to follow Juma from the stage to the market. Use **Listen** or **0.75×** to hear one line. Tap an underlined word to hear it or save it to the flashcard deck.
2. Try switching who gets off at the market. Compare the two forms and read the note about Nairobi matatu art. Practise listening, speaking, reading and writing. Use **Read instead** when audio is unavailable. Transcript use leaves listening progress unchanged.
3. Mark a speaking attempt **Needs practice**. Check **Progress** for the next review. **Today** recommends a different story once you finish.
4. Try **My plan** with Immersion, Speaking and History. With no prior progress this recommends the Fort Jesus story in Mombasa. You can always pick any story in **Explore**.
5. Tap the avatar to add another local adult learner. Each profile has its own story session, bookmarks, progress and flashcards. The first profile inherits the existing prototype name and `ksw_state` on the same origin. Additional profiles use separate storage keys. The original optional Claude integrations are restricted to the first profile.
6. Open **Kiswahili** and try **Charon**, **Kore** and **Charon & Kore**. Each tap previews and saves the selection. **Compare** plays the same line twice without changing the preference. Select **Lauwo George**, return to scene two of **Matatu to town** and tap *nauli*. Lauwo reads the word and Charon reads Juma’s full question. Open **Practice → Spaced flashcards → Usafiri** and listen to *nauli* and *kituo* at both speeds. Tap the speaker name to switch voices.
7. Open **Read together** on Today or Explore. Choose a book. Read aloud yourself, reveal English, listen to one page, or tap **Read to us**. Use the family prompt and return to the book later. Each adult profile remembers its page locally. Finishing resets that book. The two [credited books](books/README.md) use the original human recordings only. There is no child login, voice capture or grading in this reader.
8. Choose **My plan → Find my starting point** or open the check from Progress. The check is optional. You can skip questions, keep your existing plan or choose your own support. A saved session always stays available.

## A Saturday with Nia

1. On **Explore**, choose **Before the rain** and **2 min**. Hear Nia ask where they’ll play if it rains. Dad answers in Charon’s voice. Save *mvua* to the deck. Try the conditional and replay its complete sentence at either speed.
2. Choose **Wrap up → Save for later**. After reopening, the catch-up card should mention Dad’s improvised football. Change to five minutes and continue at the note on the rains in Nairobi. The next two activities follow the learner’s skill order.
3. Open **The third cup**. Help Nia count the cups. Compare *kikombe kimoja kiko* with *vikombe vitatu viko*. Reopen the first episode from **Practice**. Both episodes should retain their own places.
4. In **Kiswahili**, the default cast preview starts with Nia’s question in Leda’s voice. Repeat with **Charon & Kore only** to hear Kore on the same question. A picker opened from a specific line always previews that line for these two casts. Check *mvua* and its example separately in the deck.
5. Try **Practice → Grammar in stories → Active & passive → Who built the fort?** Choose *ilijengwa*. Try the other way and choose *walijenga*. This leaves the story session intact.

### Pauses and returns

The time choices are estimates. [Journey](journey.js) sets a stopping point after the grammar prompt, after two adaptive activities or at the end. Shortening a visit keeps the remaining activities. When partway through practice, two minutes adds one task and five adds up to two. Learners can continue, stop, change time or ask for a reminder at any point. Only finishing the activities marks a lesson complete.

The local adult profile retains a place per story and practice type, including feedback, choice order and hints. **Catch up** on Today replays context on request. The reminder appears automatically after a planned pause or 30 minutes away, including when the same tab returns to the foreground. In the middle of a story it offers the previous line. Later it reconnects the plot to the last example and names the next activity. A writing draft is kept in the same tab’s session storage. Unsubmitted microphone practice stays temporary. There is no cross-device sync.

### Teaching a pattern

For every story, add a concise English recap to [stories.js](stories.js) and a pair of sentences to [patterns.js](patterns.js). Put square brackets around one changing word in each. Give it a plausible alternative, translation and explanation. Both complete sentences need matching audio in all full packs. Guided support models the contrast first. On a return the learner can try the opposite direction. Explicit hints and errors schedule a retry in ten minutes. Successful recalls schedule 1, 3, 7 and 21 days independently of the skill record. An early success leaves the due date intact.

Check agreement and verb forms against the University of Kansas lessons on [noun classes](https://kiswahili.ku.edu/sites/kiswahili/files/documents/lessons/Lesson%201-10/all.pdf#page=34) and [passive verbs](https://kiswahili.ku.edu/sites/kiswahili/files/documents/lessons/Lesson%201-10/all.pdf#page=281), and the [Swahili Grammar Guide on conditional -ki-](https://swahiligrammar.com/when-we-get-to-the-market-the-situational-ki-tense). The weather and tea notes link to Kenya Meteorological Department and Tea Board of Kenya material in the lessons. Have Kenyan contributors review dialogue, model answers, voice delivery and the location details before a wider pilot.

## Practise with Lauwo

Open **Practice → Practise with Lauwo** or `#lauwo`. In **Taxi ride**, listen to *Mbuzi* alone and then use **Hear the page** to hear the same word in the original sentence. Reveal the meaning, then save the card and find it in **Spaced flashcards → Maneno yangu**. Both recordings remain available in review, even after switching the course voice. **At home** brings six cards from the shorter book. **Course words** lists all 22 standalone recordings that also match the course. This view plays only the original narrator. It stores its position on the adult profile, separately from family reading and any paused lesson.

[The clip list](lauwo.js) matches entire strings. No text is generated in the narrator’s voice. Choosing him in the picker uses his recordings for the 22 matching course words and the default cast for other course lines. A picker demonstration can preview an individual word from the current line or a labelled book sample. The lesson always plays the displayed line. For new dialogue, obtain a matching recording with reuse permission and preserve the [edition credits and cut information](books/README.md). The 14 story cards use existing page assets and original recordings, outside the synthetic prompt list.

## A starting suggestion

[placement.js](placement.js) samples two reading passages, two listening questions, one written verb and one self-assessed spoken request. It averages answered prompts within each skill, then averages skills equally. Skipped prompts are excluded. At least three answers across two skills are needed for a suggestion. Guided is the default below 55%. Independent starts at 55%. Immersion requires at least 85%, five answers and a fully successful productive task. These are provisional support settings, with no proficiency certification.

Only the selected plan is saved. No placement answers enter the review schedule. When focus is automatic, a suggested weak skill can go first until practised. Turning off **Adapt support as I practise** keeps the selected support even with strong past results. Reviews still adapt. No story is locked.

## How the course adapts

[learning.js](learning.js) ranks skills from each learner’s practice history. A chosen focus takes priority. The starting level and preferred topic guide story selection. Guided displays English support and short writing gaps. Independent expects full sentences. Immersion starts with different production tasks and Kiswahili speaking cues. Later speaking and writing exercises revisit the skill in a second context.

Each story has a separate memory record for each skill. After an error or hint the interval is ten minutes. Successful recall schedules 1, 3, 7, 21 and then 45 days. Early replays cannot advance that schedule. Up to two due exercises from previous stories return in a new lesson. A later success in two stories across three skills increases the suggested challenge. These are prototype thresholds. Speaking is self-assessed against a model, with no automated pronunciation rating. Writing checks a short list of model answers, so other valid translations may be missed.

[stories.js](stories.js) contains original fictional scenes, glossary items, exercises and links to the sources behind the cultural notes. The illustrations are generated artwork. The scenes teach Kenyan Kiswahili. Community stories do not certify proficiency in the community’s language. The wording, visuals and community context still need review by Kenyan speakers and community contributors before a pilot.

## Audio and privacy

- **Listening** uses the exact scene indexed by `story.listen[0]`. Replaying a saved session from a previous version also uses the current story. Choices unlock after playback ends or when the learner chooses **Read instead**.
- [gen_swahili_audio.py](scripts/gen_swahili_audio.py) sends only fixed course prompts for synthesis. No learner answers, recordings or profile data go to Google. The browser plays the supplied audio and requires no Google credentials.
- [narrate.py](scripts/narrate.py) sends only the fixed course text to the speech service at build time. It uses Microsoft’s synthetic Kenyan Kiswahili voices Rafiki and Zuri, or Tanzanian Kiswahili voices Daudi and Rehema, through the unofficial `edge-tts` client for the private prototype. Use a licensed speech provider for production and reviewed human voices for children’s stories and community languages.
- The Kenya and Tanzania settings describe Microsoft’s presets. The Rafiki and Daudi clips can sound nearly identical. Zuri and Rehema also sound alike. Avoid claiming that the settings demonstrate regional accents. **Compare** follows the current line’s part and uses a second model. Only tapping a name or cast saves a change.
- [narrate_voca.py](scripts/narrate_voca.py) can reproduce the retired Jabali and Neema experiment locally using [tiny-voca Kiswahili by adoamesh](https://huggingface.co/adoamesh/tiny-voca-swahili/tree/e1b97760bc6897b2dd6aae4cacd350197bc0ee85), trained on [Google WAXAL](https://huggingface.co/datasets/google/WaxalNLP) (`swa_tts`). The names are app labels for model indices 3 and 4. Both are synthetic. The model and training data use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Keep the credits and that licence with these two rendered audio sets. The generator checks the graph hash and reference pronunciation examples. It trims non-speech boundary frames, normalises levels and uses the actual phoneme durations for scene highlights. The packer trims trailing silence on compact clips. The browser needs no model download. No family notes or learner text enter either generator.
- Review short words, names, numbers and borrowed words with Kiswahili speakers before a pilot. The current release leaves Jabali and Neema out of the picker. Profiles using either experimental voice return to automatic selection.
- **By character** uses the original role assignments. Automatic profiles use Charon and Kore when both are installed, plus Leda for Nia where available. **More AI voices** includes Rafiki and Zuri (`cast-ke`) and Daudi and Rehema (`cast-tz`). **Solo** uses a single speaker throughout the synthetic course. Existing supported selections and saved-note preferences stay in place. A device voice may need a network connection.
- **Voice note** lets an adult record after confirming permission. **Choose audio** opens a local audio file, including a note from a phone recorder. Use up to 30 seconds and 8 MB. File support depends on the browser. **Recording help** offers phone capture and a link to the same line for Chrome or Safari if the embedded browser blocks recording or file selection.
- Preview a take before saving. A saved note plays first on that exact line by default. Each learner can turn off **Play my saved voice notes first on matching lines** without deleting a recording. The voice comparison always plays the selected speaker. **Kiswahili → Saved recordings** lets you play or remove notes. IndexedDB stays local to this browser and origin. Clearing site data deletes saved notes. There is no voice upload, cross-device sync or private boundary between profiles. Speaking exercise takes are temporary.
- The legacy reading room, shadowing drills, spaced cards and proverbs are in **Practice** and **Progress**. Generated lessons, AI roleplay and optional legacy sync require the original `window.claude` runtime.

## Rebuild with other voices

Run `node scripts/extract.js index.html scripts/phrases.json` after content changes. The regular list contains 636 prompts. Write to a separate file with `--stories` for the 264 story phrases or `--cards` for the 572 lesson and card prompts.

An existing single-voice build can use `python3 scripts/voice_pack.py audio build-other --embed` with a complete `audio/manifest.json` and matching MP3s. Omit `--embed` for a partial pack with separate asset files. Keep provider credentials out of the app and Git.

### Google Cloud recordings

Choose a Google Cloud project with billing and [enable Cloud Text-to-Speech](https://console.cloud.google.com/apis/library/texttospeech.googleapis.com). Check [pricing](https://cloud.google.com/text-to-speech/pricing) and current usage. Use `gcloud auth login` and `gcloud config set project YOUR_PROJECT_ID` on the build machine, or supply a restricted `GOOGLE_TTS_API_KEY` from a secret store. The key takes precedence over gcloud. Keep credentials out of source files, logs and the deployed site.

```bash
python3 scripts/gen_swahili_audio.py --dry-run --voice sw-KE-Chirp3-HD-Charon
python3 scripts/gen_swahili_audio.py --voices
```

A dry run counts [prompts](scripts/phrases.json) offline. Discovery checks the project’s available [Google voices](https://cloud.google.com/text-to-speech/docs/chirp3-hd). A full voice takes 636 requests and 17,735 characters. Both together take 35,470 characters before cache hits. The optional `--nia` mode adds 504 characters in 18 requests for Leda. Omit the Leda generation, alignment and `--nia audio/leda` arguments to build without her. The optional `--sample` mode generates four examples per voice (322 characters combined) in `samples/<voice>/`. To reuse those takes on a first full build, copy the matching sample folder with its voice marker and checksums into the empty destination for that voice first.

Rerun an interrupted job in its existing folder. A cached take must match the speaker, exact prompt and audio bytes. A completed ZIP contains MP3s and a manifest. To rebuild from an archive, pass its extracted voice folder to alignment and `--chirp`. Keep the original cache to resume synthesis later. Generated packs stay outside Git.

If only one Google voice is supplied, the picker offers it individually and the automatic pair remains Rafiki and Zuri. Packaging both Charon and Kore with `--embed` enables the narrated edition. Run the audit below before releasing it.

## Checks

```bash
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
python3 -m py_compile scripts/*.py tests/check_build.py
# After the full build, with ffmpeg installed
python3 tests/check_build.py build-full audio/ke audio/tz --alternates audio/ke-alt audio/tz-alt --chirp audio/charon --chirp audio/kore --nia audio/leda
```

Node tests cover placement, scheduling, time changes, an evening return, saved places, patterns, content and voice routing. The build audit decodes 3,834 synthetic takes including 18 guest lines, 16 full human readings and 36 human clips. It checks signatures, embedded art, source MP3s and timing alignment. It also runs [the playback audit](tests/check_voices.js) against the built app, checking which audio actually reaches the player for six solo voices, three pairings, Nia’s guest voice and Lauwo’s exact-word mode across 636 phrases, plus the two audio targets on each of the 14 story cards. It verifies each Google comparison uses the same text with a different speech model. Check speech quality, microphone permissions and recording playback on physical phones before release.
