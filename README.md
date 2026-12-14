# Fretpath

One continuous guitar course: 48 stages from "this is the headstock" to writing, recording and
performing your own music. React + Vite + Tailwind CSS 4 + Framer Motion, with no backend:
progress is saved in `localStorage`.

- **Research behind the design:** [`docs/RESEARCH.md`](docs/RESEARCH.md)
- **Stage content format:** [`docs/STAGE_SCHEMA.md`](docs/STAGE_SCHEMA.md)

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/
npm run validate     # check all data files (structure + musical correctness of fretboard labels)
npm run merge-stages # rebuild src/data/stages.json after editing stage parts or videos
```

## Editing content (no code changes needed)

| File | What it holds |
|---|---|
| `src/data/stages/part-1…4.json` | Lesson content for stages 1–12, 13–24, 25–36, 37–48: goals, theory, diagrams, exercises, routine, song, mistakes, quiz, review prompt |
| `src/data/videos.json` | YouTube videos per stage (`youtubeId`, `title`, `channel`, `main`, `verify`) |
| `src/data/stages.json` | **Generated** by `npm run merge-stages`: the full stage file (content + videos) the site reads |
| `src/data/stage-index.json` | **Generated**: a light copy for the roadmap so the home page loads fast |
| `src/data/placement.json` | Placement questions |
| `src/data/chords.json` | Chord shape library used by the diagrams |
| `src/data/site.json` | Hero copy and images, feature lists, colours per focus area |

After editing, run `npm run merge-stages && npm run validate`.

### Videos

Every video ID was checked against YouTube's oEmbed endpoint, so each one exists and allows
embedding. Titles and channels are YouTube's own metadata. Most come from JustinGuitar, Marty
Music, Andy Guitar, Paul Davids, Active Melody, Jens Larsen, Rick Beato and similar channels.
**26 of 136 are marked `"verify": true`**. These are mostly for stages 39–48, where the
well-known beginner channels have little content, so the picks come from smaller teachers. A
VERIFY tag shows next to them in the playlist during `npm run dev`. Watch them and set `verify`
to `false`, or swap the ID.

### Images

The hero and secondary photos are **Unsplash placeholders** (`site.json` → `hero.image`,
`secondaryImage.src`). Replace them with your own; credit the photographer if you keep them.
Stage thumbnails come from `https://img.youtube.com/vi/VIDEO_ID/hqdefault.jpg`.

### Brand

`public/brand/fretpath-icon.svg`, `fretpath-logo-dark.svg` (for dark backgrounds),
`fretpath-logo-light.svg` (for light backgrounds), and `public/favicon.svg`. The mark is a
headstock whose strings run down the neck and end in a path marker. Fonts: Bricolage Grotesque
(display) and Inter (body). Colours are the `@theme` tokens in `src/index.css`.

## Placement scoring (`src/lib/placement.js`)

1. **Order.** Each scored question carries the `stage` that teaches its skill, and questions run
   from easiest to hardest (validated by `npm run validate`). There are 20 scored questions:
   skill self-checks, knowledge checks (an animated chord diagram, a tab, a pentatonic
   fretboard, keys, intervals, modes, ii–V–I) and 3 listening questions (major vs. minor, E vs.
   Em vs. E7, a perfect 5th). Plus 2 unscored profile questions: how long you've played, and
   whether you read tab or notation.
2. **Pass/fail.** A knowledge or listening question passes on the option marked `correct`. A
   skill question passes on options marked `pass`. "Not sure" and "Not yet" always fail.
3. **Adaptive stop.** The quiz ends as soon as **two scored questions in a row fail**. Profile
   questions never count.
4. **Starting stage.**
   - Stopped on a failing streak → start at the stage of the *first* question in that streak:
     the earliest thing you can't do yet.
   - Got through every question → start one stage past the hardest stage tested (Stage 45).
   - The last answer was a single miss → start at that question's stage.
5. **Known stages.** Every stage before the start is marked **Known**. They stay open and show
   as Known on the roadmap, and they count toward overall progress.
6. **Review stages.** Any one-off miss before the start (a fail followed by a pass), plus the
   stage just before the start as a warm-up. These go straight into the spaced-review queue.

Example: you pass everything up to Stage 8's listening question, then miss Stage 10 (G-C-D
changes at 80 BPM with strumming) and Stage 12 (hear E7). Result: **start at Stage 10**,
Stages 1–9 Known, Stage 9 suggested for review.

## Progress model (`src/lib/progress.js`)

All learner state is one JSON object behind a storage adapter (`load()` / `save()`). To move to a
backend, write an adapter that calls your API and pass it to `setAdapter()`. Nothing else changes.
State: placement result, per-stage progress (videos watched, resume positions, quiz, completion),
practice sessions, spaced-review boxes, badges already celebrated, settings.

- **Unlocking:** Stage *n* opens when Stage *n−1*'s check is passed (≥75%) or it's completed or
  Known. "Unlock anyway" is always available on a locked stage.
- **Stage progress:** main video watched to the end (IFrame API `ENDED`, or 95% watched), check
  passed, marked complete.
- **Spaced review:** completing a stage schedules it for 1 day later; "Nailed it" moves it up the
  intervals 1 → 3 → 7 → 14 → 30 → 60 → 120 days, and "Needs work" sends it back to 1 day.
- **Badges** are derived from state (`src/lib/achievements.js`), so they never drift.

## Accounts and the database (Supabase)

People sign up and sign in with a **username and password only**. Accounts and progress are stored in Supabase (Postgres), provisioned through the Vercel Marketplace, so progress follows a learner across devices. Visitors who never sign in keep their progress in the browser as a guest.

- **Sign-up** runs on the server: `api/signup.js` (a Vercel Function) checks the username, creates the Supabase user and can copy the guest progress into the new account. Supabase Auth needs an email, so each account gets a made-up address, `<username>@users.fretpath.invalid`, created already confirmed. No email is ever sent, so there is no password reset by email.
- **Sign-in** uses Supabase Auth from the browser (`src/lib/auth.js`). Supabase stores and checks the hashed passwords.
- **Sync** (`src/lib/cloudSync.js`): changes are cached locally and uploaded about 1.5 seconds later. On sign-in the newer of the server copy and the local copy wins.
- **Tables** (`supabase/schema.sql`): `profiles` (username) and `progress` (the whole progress object as JSON). Row level security lets each user read and write only their own rows; signed-out visitors can read nothing.

Setup on a new machine:

```bash
vercel link                 # connect the folder to the Vercel project
vercel env pull             # writes the Supabase keys to .env.local (git-ignored)
npm run db:setup            # creates the tables and access rules (safe to re-run)
npm run dev                 # also serves /api/signup locally
```

Only the public URL and publishable key (`NEXT_PUBLIC_*`) reach the browser. The service-role key is used only by `api/signup.js`.

Supabase also allows sign-ups straight from the browser with a real email. The site never uses that path, so you can turn it off in the Supabase dashboard (Authentication → Sign In / Providers → "Allow new users to sign up"); sign-up through `/api/signup` keeps working because it uses the admin key.

## Structure

```
src/
  pages/        Home, PathPage, StagePage, PlacementPage, PracticePage, NotFound
  components/   Hero (vibrating strings, word-by-word headline, floating notes), Roadmap (self-drawing path),
                RoadmapPreview, StageCard (tilt), YouTubePlayer (lite embed + playlist + resume),
                StageQuiz, PracticeTimer, BadgeToaster, Confetti, AnimatedCheck, Nav, Footer
  components/diagrams/  ChordDiagram (animated finger dots, playable), Fretboard, Tab
  components/tools/     Metronome (Web Audio scheduler + pendulum), Tuner (mic pitch detection + needle)
  lib/          content, progress, placement, achievements, audio (Karplus-Strong synth), timer, tools, youtube
scripts/        merge-stages, validate-data, check-theory
```

Accessibility: skip link, visible focus rings, keyboard-operable quiz (number keys), metronome
(space bar), drawer (Esc), alt text on all images, ARIA on progress bars and the tools dialog.
`prefers-reduced-motion` turns off transform animations, floating notes, confetti and the pendulum swing.
