# 05 · Family recording and archive

The heart of the product: relatives in Kenya record, and children abroad learn.

## Flow

1. The parent picks a prompt (or writes their own) and taps **Invite Shosho** → share link via WhatsApp/SMS.
2. The relative opens the link. It's a lightweight web page with no app or account, and uses a signed, expiring magic link.
3. The page shows the prompt in their chosen language, a big **Record** button, a timer and **Listen back / Re-record / Send**.
4. Upload is chunked and resumable, and retries in the background. The page shows "Imetumwa ✓" when it's done.
5. The parent is notified, reviews the transcript and translation, and approves.
6. The child listens; the relative receives a "listened" notice or a thank-you voice note.

## Prompt library (examples)

- *Nisimulie hadithi uliyosikia ukiwa mtoto.* Tell a story you heard as a child.
- *Imba wimbo uliokuwa ukimwimbia [mzazi].* Sing the song you used to sing to [parent].
- *Sema methali moja na maana yake.* Say a proverb and what it means.
- *Eleza jinsi ya kupika [chakula].* Explain how to cook [dish].
- *Tuambie kuhusu kijiji/mji ulikokulia.* Tell us about the village or town where you grew up.
- *Majina ya familia yetu yanatoka wapi?* Where do our family names come from?

## Low-connectivity requirements

- Record locally first (MediaRecorder → Opus/WebM, about 24 kbps mono), then upload.
- Resumable uploads (tus or S3 multipart), and keep pending recordings if the tab is closed.
- Page weight under 200 KB; usable on 3G and older Android phones.
- Optional fallback: receive voice notes through a WhatsApp Business number (Phase 2).

## Archive

- **Private family archive** (default): searchable by person, topic, language and date. Families can export everything (audio plus transcripts) at any time.
- **Community library** (opt-in per recording): the speaker's consent is recorded with the recording, and can be withdrawn.
- Metadata per item: speaker (relationship, region, approximate age band), language, dialect, topic, consent level, review status.
