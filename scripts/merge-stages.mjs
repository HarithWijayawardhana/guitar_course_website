// Merges src/data/stages/part-*.json (lesson content) with src/data/videos.json
// (YouTube IDs) into the single file the app reads: src/data/stages.json.
// Run: npm run merge-stages
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const dir = path.join(root, 'src/data/stages')
const videos = JSON.parse(fs.readFileSync(path.join(root, 'src/data/videos.json'), 'utf8'))

const parts = fs.readdirSync(dir).filter((f) => /^part-\d+\.json$/.test(f)).sort()
const stages = parts.flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
stages.sort((a, b) => a.stage - b.stage)

const merged = stages.map((s) => {
  const { stage, title, ...rest } = s
  return { stage, title, videos: videos[String(stage)] ?? [], ...rest }
})

fs.writeFileSync(path.join(root, 'src/data/stages.json'), JSON.stringify(merged, null, 2) + '\n')
// A light index (no lesson text) so the roadmap and home page load fast; the full
// lessons in stages.json are loaded on demand when a stage page opens.
const INDEX_KEYS = ['stage', 'title', 'slug', 'focus', 'tagline', 'estimatedTime', 'dailyMinutes', 'videos', 'review']
const index = merged.map((s) => Object.fromEntries(INDEX_KEYS.map((k) => [k, s[k]])))
fs.writeFileSync(path.join(root, 'src/data/stage-index.json'), JSON.stringify(index) + '\n')

console.log(`stages.json: ${merged.length} stages from ${parts.join(', ')}`)
