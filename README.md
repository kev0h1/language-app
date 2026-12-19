# Mizizi (working name)

> *Mizizi* means "roots" in Kiswahili.

A family app that helps Kenyans in the diaspora pass their languages and culture on to their children, and helps adults reconnect with them. Grandparents in Kenya record stories, songs and proverbs. The app turns those recordings into lessons for kids, teens and adults, and keeps them as a family and community archive.

Teaching and preservation are one loop: every recording that teaches a child also preserves part of the language.

## Status

The [Kiswahili prototype](prototype/kiswahili-mwalimu) includes 15 connected days in **Karibu Nyumbani** and **Mtaani**, ten standalone illustrated Kenyan lessons, grammar in context, adaptive practice, an optional starting check and two human-narrated picture books for shared reading. Family accounts, child learning paths, remote recording invitations and cloud archiving are still at the specification stage.

## Documents

| Doc | What it covers |
|---|---|
| [Product vision](docs/01-product-vision.md) | Problem, audience, positioning, competitors |
| [MVP spec](docs/02-mvp-spec.md) | What the first version does, user stories, acceptance criteria |
| [Learning design](docs/03-learning-design.md) | Levels (Watoto, Vijana, Wazazi), lesson formats, spaced repetition |
| [Content and languages](docs/04-content-and-languages.md) | Language rollout, content pipeline, native-speaker review |
| [Family recording](docs/05-family-recording.md) | The grandparent recording link and the archive |
| [Architecture](docs/06-architecture.md) | Proposed stack, data model, audio and AI services |
| [Privacy and safety](docs/07-privacy-and-safety.md) | Children's data, consent, community ownership |
| [Roadmap and validation](docs/08-roadmap.md) | Phases, experiments, success metrics, open questions |
| [Design language](docs/09-design-language.md) | Screen references, typography, colour, artwork, interactions and code map |
| [Cultural story board](docs/10-cultural-board.md) | Eleven briefs, editorial stages and review checklist |

## Prototype

Open [the app](prototype/kiswahili-mwalimu/index.html) from a local checkout, keeping its assets together. See the [prototype guide](prototype/kiswahili-mwalimu/README.md) for phone testing, audio, sources and tests.

- **Karibu Nyumbani** follows a call from Nia to a round of tea with Bibi. Each day connects a language pattern, a cultural question and four skills. Adults can pause, switch days or extend a conversation. **Pamoja** turns the same scenes into family reading and play. See the [chapter map and checks](prototype/kiswahili-mwalimu/README.md#karibu-nyumbani).
- **Mtaani** continues on Days 9–15. Follow Juma to the market, help Amina in Lamu and repair Nia’s invitation. Try **Intermediate → Day 11 → Mwalimu** to change an order when only one mango is ripe. **Beginner** teaches a word before the scene and breaks spoken phrases into parts.
- **Speaking** checks the words recognised by the browser in Kenyan Kiswahili. You can type or read instead. The matcher accepts known alternatives and may miss other valid wording. It does not rate pronunciation.
- **Today** recommends a story based on your plan and what you remember. In **A Saturday with Nia**, rain interrupts a football match and a spare teacup gives away a surprise guest. Choose how much practice to include. After a break, replay the last line and pick up where you left off.
- **Practice** brings back speaking, listening, reading and writing separately. **Grammar in stories** lets you revisit ngeli, active and passive verbs, conditionals and other patterns in either direction. The original flashcards, graded texts and shadowing exercises are still here.
- **Explore** covers modern life, history and communities, from Nairobi’s matatus to Luo nyatiti music and the Mijikenda Kaya forests.
- **Progress** shows what is ready for review and what you recalled over time.
- **Practise with Lauwo** pairs 14 adult story cards with the original narration and illustrations. Select Lauwo George in the voice picker to hear him on 22 course words and matching story-card words. The course cast reads other course lines in the narrated edition.
- **Read together** offers illustrated family stories, human narration by Lauwo George, bilingual prompts and page bookmarks. See [credits and licences](prototype/kiswahili-mwalimu/books/README.md).

The [narrated build](prototype/kiswahili-mwalimu/README.md#run-the-narrated-edition) pairs Google’s Kenyan Kiswahili voices Charon and Kore by character. Kore reads flashcards by default. Both voices cover all 708 prompts. Leda plays Nia on 24 lines by default. Choose **Charon & Kore only** to have Kore read those lines. All three voices are synthetic. Learners can switch to a solo voice, another Kenyan or Tanzanian pair, saved adult recordings or a Kiswahili device voice. Narration stays with the exact line or page. Cultural notes link to their sources. Original content is awaiting community review.
