# Stage content schema (src/data/stages/part-N.json)

Each part file is a JSON array of stage objects. Videos are NOT written here; they live in
src/data/videos.json and are merged in by `npm run merge-stages` into src/data/stages.json.

```jsonc
{
  "stage": 19,                         // integer, unique, sequence position
  "slug": "minor-pentatonic",          // kebab-case
  "title": "Minor Pentatonic: Shape 1",
  "focus": "Lead",                     // one of: Foundations, Chords, Rhythm, Technique, Lead, Theory, Harmony, Artistry
  "tagline": "One sentence that sells the stage.",
  "estimatedTime": "1–2 weeks",        // how long to spend on the stage
  "dailyMinutes": 20,                  // size of the daily routine
  "goals": ["3–5 concrete, checkable outcomes, starting with a verb"],
  "theory": [                          // 2–4 sections of REAL teaching text (not lorem ipsum)
    {
      "heading": "Why this matters",
      "body": ["Paragraph. May use **bold** for key terms.", "Another paragraph."],
      "list": ["optional bullet", "optional bullet"],
      "diagrams": [ /* optional, see Diagram types */ ]
    }
  ],
  "exercises": [                       // 2–4
    { "title": "…", "description": "How to do it and what 'done' looks like.",
      "startBpm": 60, "targetBpm": 90, "minutes": 5,
      "diagram": { /* optional diagram */ } }
  ],
  "routine": [                         // the daily routine; minutes must sum to dailyMinutes
    { "label": "Warm-up",  "minutes": 3, "task": "…" },
    { "label": "Technique","minutes": 8, "task": "…" },
    { "label": "Song",     "minutes": 6, "task": "…" },
    { "label": "Review",   "minutes": 3, "task": "Something from an EARLIER stage (spaced review)." }
  ],
  "song": { "title": "Real song title", "artist": "Artist", "why": "Which of this stage's skills it uses and how.",
            "chords": ["optional chord keys"], "tip": "One practical tip." },
  "mistakes": [ { "mistake": "…", "fix": "…" } ],   // 3–4
  "review": "One short task the spaced-repetition system can show weeks later to keep this skill alive.",
  "quiz": [                            // 3–5 multiple choice, 3–4 options each
    { "question": "…", "options": ["…","…","…"], "answer": 0, "explain": "Why the right answer is right." }
  ]
}
```

## Diagram types

Strings are numbered like guitarists number them: **6 = low E, 1 = high e**.

- Chord from the library: `{ "type": "chord", "chord": "Em" }` – key must exist in src/data/chords.json.
- Custom chord: `{ "type": "chord", "name": "C/G", "frets": [3,3,2,0,1,0], "fingers": [3,4,2,0,1,0] }`
  frets are listed low E → high e; -1 muted, 0 open. Optional `"barre": { "fret": 3, "from": 6, "to": 1 }`.
- Fretboard / scale: `{ "type": "fretboard", "title": "A minor pentatonic, shape 1", "startFret": 5, "fretCount": 4,
  "notes": [ { "s": 6, "f": 5, "l": "R", "root": true }, { "s": 6, "f": 8, "l": "b3" } ] }`
  `f` is the absolute fret (0 = open). `l` is a short label (note name, interval or finger number).
- Tab: `{ "type": "tab", "title": "…", "lines": ["e|-----", "B|-----", "G|-----", "D|-----", "A|-----", "E|-----"] }`
  exactly 6 lines, high e first, all lines the same length. Original exercises only – never copy tabs of copyrighted songs.
