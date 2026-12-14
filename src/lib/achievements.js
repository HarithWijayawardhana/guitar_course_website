/**
 * Achievement badges. Each badge is derived from the progress state (nothing extra is
 * stored), so badges can never drift out of sync with progress. `badgesSeen` in the
 * store only records which ones have already been celebrated with a toast.
 */
import { doneOrKnown, streak, bestStreak, totalMinutes, completedCount } from './progress'

const stageBadge = (id, stage, title, text, icon) => ({
  id,
  title,
  text,
  icon,
  test: (s) => doneOrKnown(s, stage),
  hint: `Finish Stage ${stage}`,
})

export const BADGES = [
  { id: 'placed', title: 'Found My Stage', text: 'Took the placement quiz.', icon: 'Compass', test: (s) => !!s.placement, hint: 'Take the placement quiz' },
  { id: 'first-session', title: 'First Session', text: 'Logged your first practice session.', icon: 'Timer', test: (s) => s.practice.length > 0, hint: 'Log a practice session' },
  stageBadge('first-chord', 5, 'First Chord', 'Played your first open chords.', 'Hand'),
  stageBadge('first-song', 9, 'First Song', 'Played a whole song from start to finish.', 'Music'),
  stageBadge('in-the-pocket', 11, 'In the Pocket', 'Locked in with the metronome.', 'Activity'),
  stageBadge('barre-breaker', 15, 'Barre Breaker', 'Conquered the F barre chord.', 'Dumbbell'),
  stageBadge('fingerstyle', 18, 'Fingerstyle', 'Travis picking unlocked.', 'Feather'),
  stageBadge('first-solo', 23, 'First Solo', 'Soloed across all five pentatonic shapes.', 'Zap'),
  stageBadge('theory-head', 26, 'Theory Head', 'Keys, intervals and the circle of fifths.', 'Brain'),
  stageBadge('fretboard-map', 28, 'Fretboard Map', 'The whole neck, mapped with CAGED.', 'Map'),
  stageBadge('blues-voice', 30, 'Blues Voice', 'Bent, slid and shuffled through the blues.', 'Guitar'),
  stageBadge('modal', 36, 'Modal Explorer', 'Heard the colour of every mode.', 'Palette'),
  stageBadge('shredder', 42, 'Shredder', 'Swept your first arpeggios.', 'Flame'),
  stageBadge('jazz-cat', 44, 'Jazz Cat', 'Voice-led a ii–V–I.', 'Sparkles'),
  stageBadge('graduate', 48, 'Fretpath Graduate', 'Completed all 48 stages.', 'GraduationCap'),
  { id: 'streak-3', title: 'Three in a Row', text: 'Practised 3 days running.', icon: 'Flame', test: (s) => Math.max(streak(s), bestStreak(s)) >= 3, hint: 'Practise 3 days in a row' },
  { id: 'streak-7', title: 'Week Warrior', text: 'Practised 7 days running.', icon: 'CalendarCheck', test: (s) => Math.max(streak(s), bestStreak(s)) >= 7, hint: 'Practise 7 days in a row' },
  { id: 'streak-30', title: 'Habit Formed', text: 'Practised 30 days running.', icon: 'Crown', test: (s) => Math.max(streak(s), bestStreak(s)) >= 30, hint: 'Practise 30 days in a row' },
  { id: 'hours-1', title: 'First Hour', text: 'One hour of logged practice.', icon: 'Clock', test: (s) => totalMinutes(s) >= 60, hint: 'Log 60 minutes' },
  { id: 'hours-10', title: 'Ten Hours', text: 'Ten hours of logged practice.', icon: 'Hourglass', test: (s) => totalMinutes(s) >= 600, hint: 'Log 10 hours' },
  { id: 'hours-100', title: 'Centurion', text: 'One hundred hours of practice.', icon: 'Medal', test: (s) => totalMinutes(s) >= 6000, hint: 'Log 100 hours' },
  { id: 'ten-stages', title: 'Ten Down', text: 'Completed ten stages yourself.', icon: 'Milestone', test: (s) => completedCount(s) >= 10, hint: 'Complete 10 stages' },
]

export const earnedBadges = (s) => BADGES.filter((b) => b.test(s))
