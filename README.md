# Mizizi (working name)

> *Mizizi* means "roots" in Kiswahili.

A family app that helps Kenyans in the diaspora pass their languages and culture on to their children, and helps adults reconnect with them. Grandparents in Kenya record stories, songs and proverbs. The app turns those recordings into lessons for kids, teens and adults, and keeps them as a family and community archive.

Teaching and preservation are one loop: every recording that teaches a child also preserves part of the language.

## Status

Idea and specification stage. A working single-language prototype (Kiswahili, adult learner) is in [`prototype/kiswahili-mwalimu`](prototype/kiswahili-mwalimu).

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

## Prototype

`prototype/kiswahili-mwalimu/index.html` is a self-contained web app built during Kiswahili tutoring sessions. It includes:

- spaced-repetition flashcards (Leitner boxes) with typed or spoken answers
- graded Kenyan reading texts with tap-to-translate and read-aloud scoring
- shadowing with stress marking and pronunciation scoring
- AI roleplays and feedback (these need the Claude artifact runtime)

Audio clips are not committed. Regenerate them with `prototype/kiswahili-mwalimu/scripts/gen_swahili_audio_edge.py` (see that folder's README).
