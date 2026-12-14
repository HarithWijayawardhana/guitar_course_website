import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Play, CheckCircle2, ListVideo, RotateCcw } from 'lucide-react'
import { loadYouTubeApi } from '../lib/youtube'
import { actions, getStageProgress, getState, useProgress } from '../lib/progress'
import { thumbnailFor } from '../lib/content'

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/**
 * Lite YouTube embed + playlist.
 * - Shows the thumbnail and a custom play button; the iframe (and the IFrame API) load only on click.
 * - Uses youtube-nocookie.com, rel=0, modestbranding=1.
 * - Saves the playback position every few seconds and resumes from it.
 * - Marks the video watched when it ends (or passes 95%), which counts toward stage progress.
 */
export default function YouTubePlayer({ stage, videos }) {
  const s = useProgress()
  const sp = getStageProgress(s, stage)
  const [index, setIndex] = useState(0)
  const [active, setActive] = useState(false)
  const [failed, setFailed] = useState(false)
  const host = useRef(null)
  const player = useRef(null)
  const poll = useRef(null)
  const video = videos[index]
  const resumeAt = sp.positions?.[video?.youtubeId] ?? 0

  useEffect(() => {
    setActive(false)
    setFailed(false)
  }, [stage])

  useEffect(() => {
    if (!active || !video) return
    let cancelled = false
    const id = video.youtubeId
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !host.current) return
        const mount = document.createElement('div')
        host.current.replaceChildren(mount)
        player.current = new YT.Player(mount, {
          host: 'https://www.youtube-nocookie.com',
          videoId: id,
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, start: Math.max(0, resumeAt - 2) },
          events: {
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.ENDED) {
                actions.markVideoWatched(stage, id)
                actions.savePosition(stage, id, 0)
              }
            },
          },
        })
        poll.current = setInterval(() => {
          const p = player.current
          if (!p?.getCurrentTime) return
          const t = p.getCurrentTime()
          const d = p.getDuration?.() || 0
          if (t > 3) actions.savePosition(stage, id, t)
          if (d > 0 && t / d >= 0.95 && !getStageProgress(getState(), stage).watched?.[id]) actions.markVideoWatched(stage, id)
        }, 4000)
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      clearInterval(poll.current)
      try {
        const p = player.current
        if (p?.getCurrentTime) {
          const t = p.getCurrentTime()
          if (t > 3) actions.savePosition(stage, id, t)
        }
        p?.destroy?.()
      } catch { /* player already gone */ }
      player.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, index, stage])

  if (!videos?.length) return null
  const thumb = thumbnailFor(video.youtubeId, 'hqdefault')
  const choose = (i) => {
    setIndex(i)
    setActive(true)
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px] [&>*]:min-w-0">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/[0.06] bg-black shadow-card">
        <div ref={host} className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" />
        <AnimatePresence>
          {!active && (
            <motion.button
              type="button"
              key={video.youtubeId}
              onClick={() => setActive(true)}
              className="group absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              aria-label={`Play video: ${video.title}${resumeAt ? `, resume at ${fmt(resumeAt)}` : ''}`}
            >
              <img src={thumb} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
              <span className="relative flex h-20 w-20 items-center justify-center">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-amber-brand/50" />
                <motion.span
                  className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-glow to-amber-deep text-ink-950 shadow-glow"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <Play size={30} fill="currentColor" className="ml-1" />
                </motion.span>
              </span>
              <span className="absolute bottom-4 left-4 right-4 text-left">
                <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-amber-glow">{video.main ? 'Main lesson' : 'Extra video'} · {video.channel}</span>
                <span className="mt-1 block font-display text-lg font-bold text-cream sm:text-xl">{video.title}</span>
                {resumeAt > 0 && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-cream">
                    <RotateCcw size={12} /> Resume at {fmt(resumeAt)}
                  </span>
                )}
              </span>
            </motion.button>
          )}
        </AnimatePresence>
        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink-900 p-6 text-center">
            <p className="text-sand">The video player couldn't load (blocked by an extension or offline?).</p>
            <a className="btn-ghost" href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noreferrer">Watch on YouTube</a>
          </div>
        )}
      </div>

      <div className="card flex flex-col p-3">
        <div className="flex items-center gap-2 px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          <ListVideo size={14} /> Playlist · {videos.length}
        </div>
        <ol className="flex flex-col gap-1.5">
          {videos.map((v, i) => {
            const watched = !!sp.watched?.[v.youtubeId]
            return (
              <li key={v.youtubeId}>
                <button
                  type="button"
                  onClick={() => choose(i)}
                  aria-current={i === index ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition ${i === index ? 'bg-amber-brand/12 ring-1 ring-amber-brand/40' : 'hover:bg-white/[0.04]'}`}
                >
                  <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-ink-700">
                    <img src={thumbnailFor(v.youtubeId, 'mqdefault')} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    {watched && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-moss"><CheckCircle2 size={22} /></span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm font-medium text-cream">{v.title}</span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {v.main ? 'Main lesson' : 'Optional'} · {v.channel}
                      {import.meta.env.DEV && v.verify && <span className="ml-1.5 rounded bg-ember/20 px-1 text-[10px] font-bold text-ember">VERIFY</span>}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="mt-auto px-2 pt-3 text-xs leading-relaxed text-muted">
          Lessons are hosted on YouTube by their creators. Watching the main lesson to the end counts toward this stage.
        </p>
      </div>
    </div>
  )
}
