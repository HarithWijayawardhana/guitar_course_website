import ChordDiagram from './ChordDiagram'
import Fretboard from './Fretboard'
import Tab from './Tab'

/** Renders any diagram object from the stage data (see docs/STAGE_SCHEMA.md). */
export default function Diagram({ d }) {
  if (!d) return null
  if (d.type === 'chord') return <ChordDiagram {...d} />
  if (d.type === 'fretboard') return <Fretboard {...d} />
  if (d.type === 'tab') return <Tab {...d} />
  return null
}
