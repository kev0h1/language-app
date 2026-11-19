# 02 · MVP spec

## Goal

Test one thing: **will diaspora families come back week after week if grandparents' recordings are turned into lessons for their kids?**

## Scope

- **Language:** Kiswahili only
- **Levels:** Watoto (3–8) and Wazazi (adults). Vijana comes after the MVP.
- **Platform:** a mobile-first PWA (installable web app). Native apps later.
- **Markets:** UK and US diaspora families, starting with friends and networks

## Core features

### 1. Family setup
- A parent creates a family and adds child profiles (first name or nickname, age band, avatar). No child email or login.
- The parent invites relatives by link (WhatsApp share).

### 2. Grandparent recording link
- The relative opens a link on their phone, with no install and no account (a magic link).
- They see a prompt in Kiswahili and English, e.g. "Tell a story from when you were a child", "Sing a song you sang to [parent]", "Say a proverb and what it means".
- They record (up to 5 minutes) and can re-record before sending.
- The recording uploads with retries. It must cope with slow or patchy connections and be data-light.
- Full spec: [05-family-recording.md](05-family-recording.md).

### 3. Story player (Watoto)
- Picture-book layout with read-along audio. Words highlight in time with the narration where a transcript exists.
- Sources: a curated library (5 launch stories) plus family recordings.
- Tap a word to hear it and see its meaning.
- "Say it with me": the child repeats key words; the parent marks it done (no speech scoring for kids in the MVP).

### 4. Turning recordings into lessons
- AI transcribes and translates the recording; the parent or a reviewer checks it before kids see it.
- From an approved transcript the app generates: a read-along story, 5–8 key-word flashcards, and 2–3 simple questions.

### 5. Adult learning (Wazazi)
- Port the prototype: spaced-repetition cards, reading texts, shadowing, roleplays and proverbs.

### 6. Family feed and archive
- A timeline of recordings, plus what each child has listened to and learned.
- "Send a thank-you voice note" back to the grandparent.

## User stories and acceptance criteria

| # | Story | Accepted when |
|---|---|---|
| U1 | As a parent, I can set up my family and add two kids in under 3 minutes | Timed with 5 testers; no child PII beyond first name and age band |
| U2 | As a grandparent, I can record a story from a link without installing anything | Works on a low-end Android phone over 3G; upload retries succeed after a dropped connection |
| U3 | As a parent, I get a reviewable transcript and translation of each recording within 10 minutes | Parent can edit and approve; nothing reaches a child profile unapproved |
| U4 | As a child (with a parent), I can listen to Shosho's story with highlighted words | Highlighting within about 300 ms of the audio; tapping a word plays it |
| U5 | As an adult, I can do a 10-minute review session | Cards scheduled by Leitner boxes; progress synced across devices |
| U6 | As a grandparent, I hear when my grandchild listened | Thank-you voice note or a "listened" notification reaches the grandparent |

## Not in the MVP

Mother tongues other than Kiswahili, kids' speech scoring, live tutors, school or group licences, offline mode, native app-store apps, a public community archive.

## Success metrics (8-week pilot, 10–20 families)

- 60% of families active in week 4
- At least 1 grandparent recording per family per fortnight
- Parents rate the transcript and translation "good enough" 4/5 or higher
- 5 or more families say they'd pay (and at what price)
