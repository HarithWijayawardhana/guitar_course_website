import {
  Compass, CirclePlay, Timer, BadgeCheck, Gauge, Activity, BookOpen, Repeat, Flame, Trophy, Hand, Music,
  Dumbbell, Feather, Zap, Brain, Map, Guitar, Palette, Sparkles, GraduationCap, CalendarCheck, Crown, Clock,
  Hourglass, Medal, Milestone,
} from 'lucide-react'

const ICONS = {
  Compass, PlayCircle: CirclePlay, CirclePlay, Timer, BadgeCheck, Gauge, Activity, BookOpen, Repeat, Flame, Trophy,
  Hand, Music, Dumbbell, Feather, Zap, Brain, Map, Guitar, Palette, Sparkles, GraduationCap, CalendarCheck, Crown,
  Clock, Hourglass, Medal, Milestone,
}

/** Renders a Lucide icon by name (names are stored in the JSON data files). */
export default function Icon({ name, ...props }) {
  const C = ICONS[name] ?? Sparkles
  return <C aria-hidden="true" {...props} />
}
