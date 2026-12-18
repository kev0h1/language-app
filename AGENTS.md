# Working on Mizizi

Start with [the design guide and screen captures](docs/09-design-language.md), [the cultural story board](docs/10-cultural-board.md) and [the prototype runbook](prototype/kiswahili-mwalimu/README.md). Documents 01–08 describe the wider product. The working app lives in `prototype/kiswahili-mwalimu/`.

- Use the existing local fonts, tokens, illustrations and four main destinations. Check both a phone layout and a wide screen. Keep reduced motion and dark mode working.
- Preserve adult profiles, current sessions, saved cards and recordings. Keep the starting check optional. Let learners open every lesson.
- Bind audio to exact text. Identify region, AI and human contributions accurately. Family books use human narration only. Carry the [page credits](prototype/kiswahili-mwalimu/books/README.md) with reused materials.
- Keep family reading free of recording and grading. Do not commit private references, learner data, generated TTS packs or credentials.
- If lesson or deck text changes, regenerate `scripts/phrases.json` and rebuild both regions. Run `node --test tests/*.test.js` in the prototype folder. For a release with narration, use the runbook’s audio audit and test listening, slow playback, voice changes and a saved word on a phone.
- Keep proposed cultural work on the board until its sources, language, artwork and permissions have been reviewed. Record remaining uncertainties in the handoff.
