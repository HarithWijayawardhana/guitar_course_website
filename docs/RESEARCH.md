# Fretpath research summary

What I looked at before building, what I found, and how each finding shaped the course.
Sources are listed at the end. Where a claim is my own teaching judgement and not a
published finding, it says so.

## 1. What the best platforms do well, and where they fall short

| Platform | Does best | Falls short |
|---|---|---|
| **JustinGuitar** | The clearest beginner order on the web (Grades 1–3, ~23 modules, ~200 lessons). Tiny goals per lesson, "One-Minute Changes", a song at every step, practice routines. | Grades and modules feel like levels; little tracking; theory sits in a separate course. |
| **Fender Play** | Clean, modern, friendly UX; picks a genre path; short videos. | Shallow past beginner; little supplementary material (tabs, theory, routines). |
| **Guitar Tricks** | Depth and breadth: style paths, tabs, notation, audio, text summaries. Top-rated in comparison reviews. | Dated UX; lots of choice and not much guidance ("what do I do today?"). |
| **Yousician** | Game loop: listens to you play and scores you. Very engaging. | Engagement over musicianship; thin theory and technique explanation. |
| **Pickup Music** | Six-grade "Learning Pathway" with daily lessons, jam tracks, and 1:1 video feedback once per grade. | Feedback is gated and slow (~1 week); geared to intermediate players. |
| **TrueFire / Berklee Online** | Expert, deep, style-specific courses; Berklee has real assessment and theory order. | Expensive or academic; no single path from day one. |
| **Marty Music / Andy Guitar / Guitareo** | Warm, very approachable YouTube teaching; Andy's 10-day starter, Marty's song-first approach. | Free but unordered: the learner has to build the curriculum. |

**What I took:** JustinGuitar's order and small goals, Fender Play's UX, Guitar Tricks'
supplementary material (written theory, diagrams, tabs), Pickup's single "pathway" with daily
routines, and some of Yousician's motivation loop (streaks, badges, instant feedback), without
turning it into a game.

## 2. Why learners quit and how to keep them

- Fender's CEO has said **~90% of new players quit within a year**, many within the first
  three months. (This is a company statement, not a published study.) The commonly given reasons are slow progress, finger pain,
  no clear plan, and never getting to play songs they care about.
- **Design response:**
  - A real song at every stage, and a full song by Stage 9 (≈ week 4–6).
  - Sore fingertips and chord changes get dedicated stages (3, 7) with timed, measurable goals.
  - The F barre chord, the #1 beginner wall, comes *after* power chords (Stage 13) and
    fretboard notes (Stage 14), so the hand and the "why" are ready. Partial barres come first.
  - One linear path with no levels: the next step is always obvious. A placement quiz stops
    experienced players from being bored by Stage 1.

## 3. Learning science

- **Deliberate practice** (Ericsson): specific goals, focused effort, immediate feedback,
  just past current ability. → Every exercise has a start BPM, a target BPM and a "done when…"
  definition. The metronome opens at the exercise's tempo.
- **Interleaving / contextual interference** (Carter & Grahn 2016, clarinet; replicated in
  sport): mixing tasks feels harder but is retained better than blocked practice. → Every daily
  routine has a **Review** block from an earlier stage.
- **Spacing:** strong in verbal learning; motor-skill evidence is thinner, and fewer than 10%
  of spacing studies look at motor skills. → Finished stages return on a Leitner schedule
  (1, 3, 7, 14, 30, 60, 120 days). "Nailed it" lengthens the gap; "Needs work" resets it.
- **Short sessions, daily** beat long irregular ones (habit formation; JustinGuitar and Pickup
  both use 15–30 min routines). → A 10–40 min routine per stage, a daily goal, a streak.
- **Check skill, not video watching.** → A stage counts as progress from three signals: main
  video watched to the end, the stage check passed (≥75%), and the learner marking it complete
  after a self-check against tempo targets. Quizzes test understanding; the "Ready to move on?"
  copy asks for an honest playing self-check too.

## 4. Theory order for guitarists

Theory arrives the moment the fretboard needs it (my teaching judgement, matching JustinGuitar's
Practical Music Theory order and Berklee's guitar sequence):

1. Note names on the E and A strings → needed for barre chords and power chords.
2. Minor pentatonic → the first lead vocabulary; intervals R, b3, 4, 5, b7 are learned as shapes.
3. Major scale & intervals → keys & diatonic chords → circle of fifths.
4. Triads → CAGED (CAGED is easier once triads exist inside each shape).
5. 7th/extended chords → arpeggios → modes (as "major scale with one note changed") →
   chord-tone improvisation → reharmonization, jazz and neo-soul voicings.

## 5. Placement tests

- Computerised adaptive tests stop on a precision or classification rule (SE, SPRT), usually
  with minimum and maximum lengths. Our course is a linear ladder of prerequisites, which is
  a mastery-classification problem: "has the learner mastered stage *k*?"
- **Design response:** items are ordered by the stage they test; a simple, explainable
  **two-misses-in-a-row stop rule** (a crude sequential test) classifies the boundary; one-off
  misses before the boundary become *review* suggestions, not the start point. Mixed item types
  (self-rated skill, knowledge, listening) cut the bias of pure self-report; every item has
  "Not sure"/"Not yet" so guessing is discouraged.

## 6. What makes learning sites feel premium

Consistent tokens and type (bold display font + readable sans-serif), restrained motion that
means something (progress fills, paths draw, completion celebrates), fast first paint (lite
video embeds, lazy images, code-splitting), onboarding that delivers value first (placement →
instant personalised path), and accessibility (`prefers-reduced-motion`, focus states, contrast).

## 7. Where Fretpath departs from the brief, and why

- **Vibrato moved earlier (Stage 22, right after bends).** Vibrato is the voice of every bend and
  sustained note; leaving it until after alternate picking lets bad habits set in.
- **Fretboard notes (14) inserted before barre chords (15–16)**: you can't move a barre chord
  without knowing the root note.
- **Triads (27) inserted before CAGED (28)**: CAGED is far easier once triad shapes are familiar.
- **Ear training & transcribing (31)** and **16th-note funk rhythm (32)** added: ear and rhythm
  are the two skills self-taught players most often lack.
- **Basic alternate picking introduced at Stage 19** (with the pentatonic), developed for speed
  at 38: picking habits form the first time you play single notes.
- **Open 7th chords (12)** and **Travis picking (18)** added: they unlock a huge song catalogue
  early (blues, folk, country).
- **Fender Play's genre choice** was not added: one path is the point. Style shows up through
  the songs.

## Sources

- Guitar World / MusicRadar (2019) and Fortune (2022) on Fender's 90% figure:
  https://guitarworld.com/news/90-percent-of-new-guitarists-abandon-the-instrument-within-a-year-according-to-fender ·
  https://www.musicradar.com/news/90-of-beginner-guitar-players-give-up-within-a-year-says-fender ·
  https://fortune.com/2022/10/21/guitar-industry-fender-ceo-credits-diversity-players-pandemic-revival
- JustinGuitar course structure: https://justinguitar.com/site-map-and-lesson-structure ·
  https://www.guitarworld.com/reviews/justinguitar-review
- Platform comparisons: https://www.guitarworld.com/features/fender-play-vs-yousician ·
  https://www.guitarchalk.com/yousician-vs-guitar-tricks/ · https://equipboard.com/posts/fender-play-vs-yousician
- Pickup Music pathways & feedback: https://help.pickupmusic.com/en/articles/6578353-what-s-a-learning-pathway ·
  https://help.pickupmusic.com/en/articles/10514040-how-1-1-feedback-works
- Interleaved practice in music: Carter & Grahn (2016), Frontiers in Psychology,
  https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01251/full
- Spacing and motor learning: https://pmc.ncbi.nlm.nih.gov/articles/PMC5553926
- CAT stopping rules: Stafford et al. (2018), https://link.springer.com/content/pdf/10.3758/s13428-018-1068-x.pdf ·
  sequential mastery testing, https://arxiv.org/pdf/1106.2559
