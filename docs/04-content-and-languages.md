# 04 · Content and languages

## Language rollout

| Phase | Languages | Why |
|---|---|---|
| MVP | Kiswahili (Kenyan Sanifu, Sheng flagged) | Shared by all Kenyans; synthetic voices and resources exist |
| Phase 2 | Gĩkũyũ, Dholuo | Large diaspora communities; family recordings fill the content gap |
| Phase 3 | Luhya varieties, Kamba, Kalenjin, Kisii (Ekegusii), Meru | Driven by demand from families |
| Later | Maasai, Turkana, Somali (Kenya), coastal varieties | Partner with community organisations |

Mother tongues have dialects. Tag every item with **language, dialect and region** from day one; don't force one standard.

## Content sources

1. **Curated library:** commissioned stories, songs and lessons, written and narrated by Kenyan writers and voice artists.
2. **Family recordings:** private by default; can be shared to the community library with consent.
3. **Public-domain and openly licensed material:** traditional stories, proverbs and songs whose licences are confirmed.

## Pipeline

```
record → transcribe (AI) → translate (AI) → human review → enrich (glossary, key words, questions) → publish (family or library)
```

- **Transcription and translation:** an AI model drafts; a native speaker approves. AI is a draft, never the final word.
- **Review roles:** parent (family content), community reviewer (library content), language lead (per language).
- **Quality checks:** spelling conventions per language, tone-mark policy, kid-appropriate wording.

## Audio

| Use | Source |
|---|---|
| Kids' stories | Human narrators or family recordings (required) |
| Adult flashcards and examples | Synthetic sw-KE voices are acceptable (prototype uses Microsoft's free Zuri/Rafiki voices via edge-tts; production should use a licensed TTS API such as Azure or Google Cloud sw-KE) |
| Mother tongues | Human recordings only, since good synthetic voices mostly don't exist |

## Launch library (MVP)

- 5 Watoto stories (Kiswahili), each with 5 key words and a song
- 50 adult flashcards plus 10 grammar cards (reuse the prototype deck)
- 4 graded reading texts (reuse the prototype)
- 10 methali with meanings
