# 06 · Architecture (proposed)

## Stack

| Layer | Choice | Notes |
|---|---|---|
| Client | Next.js (React) PWA, TypeScript | Mobile-first; native wrapper (Capacitor/Expo) later |
| Hosting | Vercel | Fast iteration |
| Database and auth | Postgres (Supabase or Neon) | Parent accounts only; children are profiles under a family |
| File storage | S3-compatible (Supabase Storage or Cloudflare R2) | Audio, images; signed URLs |
| Background jobs | Queue (Inngest, Trigger.dev or a simple worker on the VPS) | Transcription, translation, audio processing |
| Transcription | Speech-to-text with sw-KE support (e.g. Whisper-class model or a cloud STT) | Evaluate accuracy on real elder recordings |
| Translation and lesson generation | Claude API | Draft transcripts, glossaries, questions, roleplays, feedback |
| TTS | Azure or Google Cloud sw-KE for production; edge-tts only for prototyping | Kids' content uses human audio |
| Analytics | Privacy-respecting, no third-party ad SDKs | Required for kids' safety |

## Data model (first pass)

```
Family(id, name, created_by)
Guardian(id, family_id, email, role[owner|parent], locale)
ChildProfile(id, family_id, nickname, age_band, avatar)        -- no email, no DOB
Contributor(id, family_id, display_name, relationship, region, language, magic_link_token)
Recording(id, family_id, contributor_id, prompt_id, audio_url, duration, language, dialect,
          status[uploaded|transcribed|approved|rejected], consent[private|community], created_at)
Transcript(id, recording_id, text, translation_en, segments_json, reviewed_by, reviewed_at)
Lesson(id, source[library|recording], recording_id?, level[watoto|vijana|wazazi], language,
       title, pages_json, glossary_json, questions_json)
Card(id, language, front, back, example, tags[], type[word|gap])
CardState(id, learner_id, card_id, box, due_at, right, wrong)   -- learner = guardian or child
Progress(id, learner_id, lesson_id, completed_at, score)
Prompt(id, language, text, text_en, category)
```

## Reuse from the prototype

- Leitner scheduler and answer checking (`checkAnswer`, `align` for read-aloud scoring)
- Reading-text format (lines, glossary, gist, questions, respond)
- Shadowing data format with stress marks (`Nita[shu]ka`)
- Audio ID scheme: FNV-1a hash of the normalised text → `audio/<id>.mp3` (lets audio be generated offline and cached)
- Prompt templates for roleplay, feedback and lesson generation

## Key technical risks

1. **Speech-to-text quality** on elderly speakers, background noise and code-switching (Kiswahili, English and Sheng mixed together). Mitigation: always show the transcript to a human for review.
2. **Upload reliability** from rural Kenya. Mitigation: resumable uploads and small Opus files.
3. **Read-along highlighting** needs word timestamps. Mitigation: STT word timings for recordings; forced alignment for library stories.
