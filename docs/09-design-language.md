# Mizizi design language

Mizizi means roots. Imagine a learner recognising their grandmother’s turn of phrase, then trying it at the market. The app should give them a place, a voice and a reason to speak. A parent opening a book should be able to put an arm around a child and start reading with one free hand.

[Working prototype](../prototype/kiswahili-mwalimu/README.md) · [Cultural story board](10-cultural-board.md) · [Story credits](../prototype/kiswahili-mwalimu/books/README.md)

## Screens to match

These are captures of the working prototype. Tap a screen for full size. The mobile captures use a 393 CSS pixel phone frame with browser scrollbars. The orange ring shows keyboard focus. A returning learner sees their own lesson, review count and name. The first set predates the Kenyan voice pair, Saturday episodes and time choices. Use the narrator order below when building the picker or labelling lesson and card audio.

| Today | Story lesson | Flashcards |
| --- | --- | --- |
| [![Today with a Nairobi matatu at sunset](screens/today.jpg)](screens/today.jpg) | [![Juma asks the fare to town](screens/lesson.jpg)](screens/lesson.jpg) | [![Kiliahirishwa and its sentence with separate audio controls](screens/flashcards.jpg)](screens/flashcards.jpg) |
| Open with one useful activity. | Centre the line a learner can use today. | Hear the word, then hear it in context. |

| Starting point | Earlier voice picker | Family reading |
| --- | --- | --- |
| [![Optional reading prompt](screens/check.jpg)](screens/check.jpg) | [![Lauwo George selected above the Kenyan course voices](screens/voices.jpg)](screens/voices.jpg) | [![A child reads while a baby sleeps](screens/reading.jpg)](screens/reading.jpg) |
| A single decision and a visible skip. | Name the narrator and explain where the recordings are available. | Leave space to pause, whisper or talk. |

### Karibu Nyumbani

| Day 1 · Answer Nia | Day 6 · Offer tea |
| --- | --- |
| ![Nia calls from the veranda](../prototype/kiswahili-mwalimu/art/call.webp) | ![Bibi chooses ginger tea](../prototype/kiswahili-mwalimu/art/chai.webp) |
| Leave room around Nia’s phone and wave. | Keep the people and the choice of drinks in the frame. |

- **Today** can open with the chapter. Give the call one primary action and a smaller **All days** link. Keep the seven or eight numbered controls for the current chapter within the phone width. A returning standalone learner keeps their original hero and sees the chapter underneath.
- **All days** shows a single column on phones and two on wider screens. Keep the title, concept, saved place and thumbnail together. Give the blue cup its own moment. Wait for the knock before showing the guest’s portrait in that scene.
- **Choose your practice** offers One turn, Short practice, Full lesson and Mwalimu. Describe what each adds. A short visit offers one checkpoint. Name the achievement, the next task and the choices to finish or continue. Show a recap of the previous line only on return.
- **The spoon test** starts with the learner’s turn. Check both the desktop caption and mobile task before revealing *viwili*. Include the noun in the prompt for anyone who needs it.
- **Pamoja** keeps the illustrated frame, speaker and optional translation. End each scene with a family game. Use the reader’s own voice. Keep the microphone and practice scoring in the adult course.

### Mtaani · Days 9–15

| Amina in Lamu | Nia repairs the invitation |
| --- | --- |
| ![Amina finds Babu at the carved doorway](../prototype/kiswahili-mwalimu/art/doors.webp) | ![Nia and Baba repair the map](../prototype/kiswahili-mwalimu/art/invite.webp) |
| **Day 12** uses the door’s colour and position as clues. Keep faces and the door visible in mobile crops. | **Day 13** turns an ink smudge into a missing direction. Carry the landmark the learner chose into **Day 15**. |

Use `#mtaani` on a phone to check the following screens. The original artwork is fictional. Confirm dialogue, architecture and regional details with local reviewers before a public pilot.

- **Map** keeps both chapters and every day available. Use a single row for Beginner, Intermediate and Adaptive wherever space permits. Highlight selection through colour and pressed state. Keep the full per-skill choices in Support.
- **Beginner** starts with one pictured word, its meaning and two choices. Break the first spoken line into small translated parts. Skip the first-call questions on this path.
- **Intermediate** gives the task, answer choices and feedback in Kiswahili. Keep English help a tap away. Full practice adds three replies, Mwalimu includes five replies and two sentence puzzles. In this chapter both end with a message that combines two intentions.
- **Speaking** offers Start mic and Type instead. Preserve phrases across pauses. Let the learner stop, add speech, edit and choose Check reply. Show one feedback state and give a concrete correction on a miss. A typed answer lets the learner keep going without changing speaking history. Silence, denial and a failed connection must leave the field usable. Never score pronunciation.
- **Word help** belongs in the line, including intermediate grammar tips. Preserve the font and word spacing. Keep answer buttons and word tiles single-purpose. Offer those same words in the caption dictionary. In a puzzle, hint at the next word and keep tiles still.
- **Auto-read** sits beside Words in the illustration caption, clear of faces. Show its state. A forward tap plays the available prompt once when enabled. Respect reading mode, microphone use, private examples and the pace of family reading.
- **Audio** keeps the speaker name as a separate, underlined action without a dropdown arrow. Read instead reveals the exact prompt. Reading mode keeps text available across activities. Day 14 binds the taxi excerpt to its specific illustration, Lauwo George’s recording and page credits. Resume Nia’s synthetic voice only on her own line.

### The Lamu visit

- Give the learner an immediate purpose. The fisherman’s line supplies the directions. Keep the next scene number and speaker visible as the learner listens or reads. Use a close crop of the local illustration for the carving observation. Let the learner make a choice before revealing the reason. A family’s preference belongs to that family.
- Keep the input in place when **Nikumbushe** opens. Offer a small set of Kiswahili clues about one fact at a time, then return to speaking or typing. Retain the example as a separate action. A successful clue never completes a reply.
- In **Panga maneno**, reserve the sentence area at its final height. Keep the original word buttons mounted and dim used tiles. Repeated words need distinct identities. No page transition or focus reset on word taps or undo.
- Close the same progress track with all segments filled. Use one short outcome in the story’s language. If a learner needed help, offer a single prompt with a tucked-away example. Give the next day its own labelled action. Keep the course map out of the lesson bar.
- See [the field notes](11-lesson-field-notes.md) for what to verify with learners.

### A Saturday with Nia and lesson length

| Before the rain | The third cup |
| --- | --- |
| [![Nia and Dad watching a Nairobi shower](../prototype/kiswahili-mwalimu/art/rain.webp)](../prototype/kiswahili-mwalimu/art/rain.webp) | [![Nia holds the third cup as Dad pours tea](../prototype/kiswahili-mwalimu/art/cups.webp)](../prototype/kiswahili-mwalimu/art/cups.webp) |
| **Part 1 · Conditionals** opens on Nia asking where they’ll play. | **Part 2 · Ngeli** asks who the extra cup is for. |

Use these examples to check the 393 px phone layout. Reproduce them with a local demo profile.

- **Today** can place both episode cards below the chapter link when a standalone lesson is in progress. The label can wrap. Keep both titles visible above the bottom navigation.
- **Choose your practice** opens a dialog with up to three full-width choices. Pair the icon with the exact activities remaining. Closing leaves the current page intact.
- **One cup or three?** uses a shallow illustration above the script. After an answer, highlight *vitatu* in the full sentence and explain the repeated *vi-* in *vikombe vitatu viko*. Put **Compare both forms** below playback.
- **Where we left off** pairs Bibi’s arrival with the reminder about the spare cup. The last Kiswahili line has a mint rule. The bookmark panel below it names the next step. **Change practice** and **Continue** sit together at the bottom.
- **Kiswahili voices** shows the active cast and the speaker used for the preview separately. For a quick check, switch between the two cast buttons and listen to *Baba, mvua ikinyesha, tutacheza wapi?*

### Story cards for adults

[![Mbuzi with the original taxi illustration, individual word and full page controls](screens/story-card.jpg)](screens/story-card.jpg)

Keep the full square illustration above the text on phones. The first Listen action plays one word or expression. Underline that expression in the original passage. The second action plays that page. Let the learner reveal the English meaning and save one card for spaced review.

### Read together on a wide screen

![Two books beneath an illustration of a father and daughter reading at dusk](screens/library.jpg)

The page and book covers above include artwork from African Storybook via Storybooks Kenya. [Credits, source editions and licence](../prototype/kiswahili-mwalimu/books/README.md) travel with these images.

## How a screen works

| Surface | Layout and behaviour |
| --- | --- |
| **Today** · `#nyumbani` | Greeting and My plan. One illustrated hero holds a place, title, practical goal and one yellow action. Give a saved session priority. Offer the level check below the hero when no plan or session exists. Place the two illustrated **A Saturday with Nia** episode cards side by side with their grammar topics. Four skill tiles lead to practice. A shorter family banner and story shelf follow. |
| **My plan** | Keep the learner in context with a native dialog. Starting support, automatic adaptation, preferred skill, interests and motion are editable. The optional six-prompt check recommends support and previews a story. Skips carry no score. Show the learner the effect before saving. |
| **Lesson** · open a story | Replace navigation with exit, title, segmented progress and position. The picture establishes place. Name the speaker, set the Kiswahili line in large serif type, add translation and one audio group. Underlined words open a meaning and a path to flashcards. After the last line, ask for one change in a sentence. Follow it with a sourced cultural note, four skills and a practical question to try at home. |
| **Choose your practice** | Show a small illustration and the available stopping points. Stop after grammar, after two skills or at the end. The title bar changes the plan. Use **Keep going** or **Save for later** at a pause. |
| **Where we left off** | Give the learner the previous line with optional translation, its speaker and a replay button. After the story include one sentence to recall the plot. Say what comes next and offer **Change practice** and **Continue**. Avoid revealing the next answer. |
| **Grammar in stories** · `#grammar` | Let learners filter by pattern and revisit either direction. Use the same illustration, highlight the changing word in the model and offer full-line audio. Write feedback about the specific contrast in the sentence. Explain the grammar term in plain language. |
| **Kiswahili voices** | Open from the header or the speaker under a line. Show the saved choice, then a full-width **Charon & Kore** button with **By character · Leda as Nia** when the guest is installed. **Charon & Kore only** uses Kore for Nia. Start both cast previews with Nia’s question unless the learner has opened a specific line. Place the two **Solo** buttons side by side below. Compare plays the same line without saving. Follow with Lauwo George, the taxi illustration, recording coverage and a link to practice. Keep Rafiki, Zuri, Daudi and Rehema under **More AI voices**. Tapping a name previews and saves. Announce playback only once sound starts. Stop on close. |
| **Practise with Lauwo** · `#lauwo` | Offer Taxi ride, At home and Course words. Record the adult’s position separately from the picture book and the story lesson. The adult chooses which cards enter spaced review. Keep the page credits one action away. |
| **Practice** · `#practice` | Give equal visual weight to listening, speaking, reading and writing. Show reviews if due. Study tools use title, one useful line and a chevron. Keep the model distinct from the learner’s recording. |
| **Cards** · `#kumbuka` | Reveal word and sentence as separate audio targets. Give each its own normal speed, slow speed, voice note and source. In recall, explicitly label hearing the answer as help and schedule another attempt. |
| **Explore** · `#explore` | Let people choose any story. Topic filters and saved items stay above a grid. Keep the save button separate from opening the story. |
| **Read together** · `#together` | One warm parent and child image, then book covers, reading invitations and bookmarks. The reader shows one original square illustration, one passage, optional English, human narration and a prompt. Manual turns are the default. Continuous reading starts on request. No mic, child account, grading or streak. |
| **Progress** · `#progress` | Explain why a skill returns. Show delayed recall, next review and completed stories. The learner can retake the check or change support at any time. |

## Colour, type and spacing

Use [mizizi.css](../prototype/kiswahili-mwalimu/mizizi.css) as the token source. Check inline rules in [index.html](../prototype/kiswahili-mwalimu/index.html) before changing classic study tools.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#faf8f2` | `#11231f` | Paper or deep green canvas |
| `--card` | `#fffefa` | `#1c302b` | Book, card and dialog |
| `--ink` | `#152e28` | `#f8f6ed` | Headings and body |
| `--muted` | `#586960` | `#b2c1b8` | English, speaker and context |
| `--accent` | `#16634f` | `#89d4b6` | Active navigation, links, actions and playback |
| `--line` | `#e3e1d6` | `#364941` | Hairline divisions |
| `--sun` | `#ffbf42` | `#ffbf42` | Hero action with deep ink |
| `--sun-soft` | `#fff1ce` | `#42351f` | Shared reading surface |

- **Fraunces 700** carries the wordmark, titles, spoken language and story headings. Use 34–43 px for desktop greetings, 42–60 px for the hero, 30 px for a spoken line. On phones use 28–36, 32–40 and 24 px respectively. Let longer Kiswahili words wrap.
- **DM Sans 400 and 700** carries controls, body text, explanations and translations. Use 16–18 px body, 14–15 px controls and 11–12 px uppercase tracked category labels. Keep both font licences with the packaged fonts.
- **Skills** keep their colours in both themes. Listening uses mint `#dcefe6`, speaking peach `#f9e3d7`, reading lilac `#eae6f7` and writing maize `#fbefcf`. Pair each with its [illustrated icon](../prototype/kiswahili-mwalimu/icons.js) and a text label.
- **Layout** centres a 1120 px shell and a 1030 px reader. Use 16 px card corners, 20–24 px hero corners, 18 px grid gaps and 20 px mobile gutters. A dialog tops out at 470 px wide and 90dvh high. Keep primary and audio actions at least 44 px high.
- **Responsive rules** move navigation to the bottom at 740 px. A 45/55 split lesson becomes one column. The scene uses 28vh clamped to 160–265 px. Below 600 px the hero puts art above the copy with a dark fade. Leave room below the last control for the safe area. Check 360, 393, 768 and 1280 px, both colour schemes and increased text size.

## Art direction

| Establish a place | Show the exchange | Bring it home |
| --- | --- | --- |
| ![Nairobi matatu](../prototype/kiswahili-mwalimu/art/matatu.webp) | ![Conductor and passenger](../prototype/kiswahili-mwalimu/art/fare.webp) | ![Family reading at dusk](../prototype/kiswahili-mwalimu/art/together.webp) |

Mizizi’s original pictures use **screen-printed gouache**. Keep rich petrol and forest shadows, warm marigold light, small coral accents, dry brush edges and visible paper grain. Let facial expressions and gestures carry the scene. Draw present-day objects with the same care as historic places. The bus paint, way someone holds change or book resting on a lap should tell the viewer what is happening.

1. Name one place, time of day, action and relationship. Ground clothing, language, transport and architecture in specific references. Invite a local reviewer to check the details, especially community identity and sensitive places.
2. Make a wide establishing image and a closer view of the key action. For a desktop hero, leave the left 40% quiet for live text. Keep the face or interaction towards the right. A 3:2 scene needs a central focal point that survives a narrow portrait crop. Keep a reference for each recurring character, their clothes and props.
3. Leave all interface text, labels and controls to HTML. Keep pictures free of built-in buttons, fake writing, decorative flags and unrelated cultural symbols. Preserve licensed book illustrations in full at their original aspect ratio.
4. Export WebP into `art/`. Reuse the story ID for its cover, then specify any page-specific asset in the fourth slot of its page tuple. Set focal points with `.art-ID` selectors. Verify the still at phone size and at desktop width. The original art is generated and still needs local review. Never present it as historical evidence.

### A Saturday with Nia

Keep Nia recognisable through both episodes. Use two hair puffs and a mustard football shirt, Dad in teal and Bibi in a patterned dress. Keep their eyes and the key object clear of the lower caption. Carry the action from the rainy veranda into the living room and on to the tea table. Use [rain](../prototype/kiswahili-mwalimu/art/rain.webp), [goal](../prototype/kiswahili-mwalimu/art/goal.webp), [cups](../prototype/kiswahili-mwalimu/art/cups.webp) and [Bibi](../prototype/kiswahili-mwalimu/art/bibi.webp) as references. The light rain effect is decorative and respects reduced motion.

### Brief to adapt

> Paint a wide editorial gouache illustration of [people and relationship] in [specific place] at [time]. Capture [one action] through [gesture or expression]. Include [two observed details]. Use layered screen-print texture, deep green shadows, warm ochre light and a controlled coral accent. Keep [focal point] visible in [target crop]. Leave [area] quiet for live copy. Match the attached Mizizi scene’s print texture and the character reference. No typesetting or interface.

## Motion, sound and language

- A scene enters over 580 ms and the text over 320 ms. A distant bird can drift or a voice icon can pulse during playback. Stop motion on exit. Honour system reduced motion and the learner’s setting. A static frame must communicate the same action.
- Use Kiswahili first in the passage. Keep English support optional beyond Guided. Mark Kiswahili with `lang="sw"`. A source label should name the speaker and region where known. Label AI. Charon, Kore and Leda use Google’s Kenyan Kiswahili preset. Leda plays a fictional young character in the adult course. Label the voice as AI and make no claim about the age of a speaker. The optional Microsoft Kenya and Tanzania presets can sound alike. Keep the [model credits](../prototype/kiswahili-mwalimu/README.md#audio-and-privacy) accessible in the dialog. Keep the visible name, audio and highlights tied to the same take, including at slow speed. Google’s story highlights use approximate word times. A replay always uses the same speaker’s recording. Explain when a saved note takes priority. Family books keep their credited human reader.
- Test the narrator order in **Matatu to town**. Scene two should show Juma with **Charon · Kenyan Kiswahili · Google AI**. Scene three should switch to Kore for the conductor. Save *nauli* to a card, listen for Kore, then choose Charon solo and replay the card. The word, example and both speed controls should honour the choice. Check the saved-note override separately. **Mbuzi, Mbwa na Ng’ombe** always credits and plays Lauwo George.
- Provide visible focus, text alongside colour feedback, named icon buttons and an accessible stop action. When the microphone is blocked, keep typing available. Offer file import and phone recording for saved adult voice notes. When audio fails, keep the text and retry. Never award listening credit for reading a transcript.
- Prefer a small, kind invitation such as “Who could we read to?” or “Ask to get off at the market.” Give a reason to return to a phrase. Avoid rankings, guilt and unsupported claims about fluency.

## Agent handoff

Start in [the prototype guide](../prototype/kiswahili-mwalimu/README.md). The app uses static scripts loaded in order. `mizizi.js` owns routes, plans and profiles. `stories.js` owns standalone lesson content. `nyumbani.js`, `mtaani.js`, `mwongozo.js`, `visit.js` and `chapter-ui.js` hold the connected days, bilingual scaffolding, saved visits and family play. `replies.js` handles browser transcription and local answer checks. `learning.js` owns scheduling and support. `patterns.js` holds the paired sentences. `journey.js` handles checkpoints, saved places and grammar reviews. `journey-ui.js` presents them. `player.js`, `voices.js` and `recording.js` own narration, playback and adult voice notes. `placement.js` owns the check. `books.js` and `family.js` own the family reader. `lauwo.js` maps exact text to recordings and credits. `story-cards.js` owns adult practice. Keep changes to classic cards in `index.html` aligned with `scripts/extract.js`.

Before handing work on, run the checks in the prototype guide, refresh affected screen references, record content sources and identify anything that still needs a speaker, cultural reviewer or physical device. Keep generated voice packs, builds, private family references and credentials out of Git.
