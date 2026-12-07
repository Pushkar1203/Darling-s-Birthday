import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { buildCaptions } from '../captions'
import { stillUrl } from '../media'
import { getPacing } from '../pacing'
import type { FilmConfig, MediaItem } from '../types'
import { KissMoment } from './KissMoment'
import { Petals } from './Petals'

type FilmPlayerProps = {
  config: FilmConfig
  onClose: () => void
}

type Scene =
  | { kind: 'title'; duration: number }
  | { kind: 'media'; mediaIndex: number; caption: string; duration: number; ken: 'in' | 'out' }
  | { kind: 'interlude'; text: string; duration: number }
  | { kind: 'kiss'; duration: number }
  | { kind: 'finale'; duration: number }

function sceneDurationForMedia(item: MediaItem, photoMs: number) {
  if (item.kind === 'video' && item.durationMs) {
    return Math.min(Math.max(item.durationMs, 3000), 15000)
  }
  return photoMs
}

function buildScenes(config: FilmConfig): Scene[] {
  const pacing = getPacing(config.media.length)
  const captions = buildCaptions(config.herName, config.fromName, config.message)
  const scenes: Scene[] = [{ kind: 'title', duration: pacing.titleMs }]
  const mid = Math.floor(config.media.length / 2)

  config.media.forEach((item, index) => {
    const showMidInterlude =
      config.media.length > 2 &&
      index === mid &&
      (config.media.length < 10 || index % 2 === 0)

    if (showMidInterlude && config.media.length <= 12) {
      scenes.push({
        kind: 'interlude',
        text: captions[2] ?? 'Every moment with you',
        duration: pacing.interludeMs,
      })
    }

    scenes.push({
      kind: 'media',
      mediaIndex: index,
      caption: captions[Math.min(index + 1, captions.length - 2)] ?? '',
      duration: sceneDurationForMedia(item, pacing.photoMs),
      ken: index % 2 === 0 ? 'in' : 'out',
    })
  })

  scenes.push({
    kind: 'interlude',
    text: captions[captions.length - 2] ?? 'Happy birthday',
    duration: pacing.interludeMs,
  })
  scenes.push({ kind: 'kiss', duration: pacing.kissMs })
  scenes.push({ kind: 'finale', duration: pacing.finaleMs })
  return scenes
}

function pickKissStills(media: MediaItem[]) {
  const images = media.filter((item) => item.kind === 'image')
  const left = stillUrl(images[0] ?? media[0])
  const right = stillUrl(images[images.length - 1] ?? media[media.length - 1] ?? media[0])
  return { left, right }
}

export function FilmPlayer({ config, onClose }: FilmPlayerProps) {
  const pacing = useMemo(() => getPacing(config.media.length), [config.media.length])
  const scenes = useMemo(() => buildScenes(config), [config])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const elapsedRef = useRef(0)
  const indexRef = useRef(0)
  const musicRef = useRef<HTMLAudioElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    elapsedRef.current = elapsed
  }, [elapsed])

  useEffect(() => {
    indexRef.current = index
  }, [index])

  const scene = scenes[index]
  const totalDuration = scenes.reduce((sum, item) => sum + item.duration, 0)
  const playedBefore = scenes.slice(0, index).reduce((sum, item) => sum + item.duration, 0)
  const progress = Math.min(1, (playedBefore + elapsed) / totalDuration)

  const activeMedia =
    scene?.kind === 'media' ? config.media[scene.mediaIndex] : undefined
  const videoKeepsAudio = activeMedia?.kind === 'video' && Boolean(activeMedia.keepAudio)

  useEffect(() => {
    if (!playing) return

    const currentScene = scenes[indexRef.current]
    if (!currentScene) return

    const startedAt = performance.now() - elapsedRef.current
    let frame = 0

    const tick = (now: number) => {
      const nextElapsed = now - startedAt
      const active = scenes[indexRef.current]
      if (!active) return

      if (nextElapsed >= active.duration) {
        if (indexRef.current >= scenes.length - 1) {
          setElapsed(active.duration)
          elapsedRef.current = active.duration
          setPlaying(false)
          return
        }
        const nextIndex = indexRef.current + 1
        indexRef.current = nextIndex
        setIndex(nextIndex)
        setElapsed(0)
        elapsedRef.current = 0
        return
      }

      setElapsed(nextElapsed)
      elapsedRef.current = nextElapsed
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, index, scenes])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === ' ') {
        event.preventDefault()
        setPlaying((value) => !value)
      }
      if (event.key === 'ArrowRight') {
        const nextIndex = Math.min(scenes.length - 1, indexRef.current + 1)
        indexRef.current = nextIndex
        setIndex(nextIndex)
        setElapsed(0)
        elapsedRef.current = 0
        setPlaying(true)
      }
      if (event.key === 'ArrowLeft') {
        const nextIndex = Math.max(0, indexRef.current - 1)
        indexRef.current = nextIndex
        setIndex(nextIndex)
        setElapsed(0)
        elapsedRef.current = 0
        setPlaying(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, scenes.length])

  // Birthday music bed
  useEffect(() => {
    if (!config.music?.url) return
    const audio = new Audio(config.music.url)
    audio.loop = true
    audio.volume = 0.42
    musicRef.current = audio
    void audio.play().catch(() => {
      // Autoplay may be blocked until a gesture; film open counts as one on most browsers.
    })
    return () => {
      audio.pause()
      audio.src = ''
      musicRef.current = null
    }
  }, [config.music?.url])

  useEffect(() => {
    const audio = musicRef.current
    if (!audio) return
    if (!playing) {
      audio.pause()
      return
    }
    audio.volume = videoKeepsAudio ? 0.08 : 0.42
    void audio.play().catch(() => undefined)
  }, [playing, videoKeepsAudio, index])

  // Drive the active video clip with the scene clock
  useEffect(() => {
    const video = videoRef.current
    if (!video || activeMedia?.kind !== 'video') return
    video.currentTime = 0
    video.muted = !activeMedia.keepAudio
    if (playing) {
      void video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }, [activeMedia, index, playing])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) void video.play().catch(() => undefined)
    else video.pause()
  }, [playing])

  function restart() {
    indexRef.current = 0
    setIndex(0)
    setElapsed(0)
    elapsedRef.current = 0
    setPlaying(true)
    const audio = musicRef.current
    if (audio) {
      audio.currentTime = 0
      void audio.play().catch(() => undefined)
    }
  }

  if (!scene) return null

  const herName = config.herName.trim() || 'you'
  const fromName = config.fromName.trim() || 'me'
  const platform = config.platform ?? 'mobile'
  const isDesktop = platform === 'desktop'
  const overlay = `linear-gradient(180deg, rgba(8,7,6,${0.12 + (1 - pacing.crispness) * 0.12}) 0%, rgba(8,7,6,${0.05 + (1 - pacing.crispness) * 0.08}) 45%, rgba(8,7,6,${pacing.overlayBottom}) 100%)`
  const kissStills = pickKissStills(config.media)
  const objectFitClass = isDesktop ? 'object-contain' : 'object-cover'
  const kenScale = isDesktop ? Math.min(pacing.kenScale, 1.02) : Math.min(pacing.kenScale, 1.04)
  const kenDxIn = isDesktop ? '-0.45%' : '-0.85%'
  const kenDyIn = isDesktop ? '-0.25%' : '-0.45%'
  const kenDxOut = isDesktop ? '0.45%' : '0.85%'
  const kenDyOut = isDesktop ? '0.25%' : '0.45%'

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[var(--film)] text-[var(--cream)]"
      style={
        {
          '--ken-scale': String(kenScale),
          '--ken-duration': `${pacing.kenDurationSec}s`,
          '--grain-opacity': String(pacing.grainOpacity),
          '--ken-dx-in': kenDxIn,
          '--ken-dy-in': kenDyIn,
          '--ken-dx-out': kenDxOut,
          '--ken-dy-out': kenDyOut,
        } as CSSProperties
      }
    >
      {pacing.crispness < 0.85 ? (
        <div className="light-leak" style={{ opacity: 1 - pacing.crispness * 0.7 }} />
      ) : null}
      <div className="film-grain film-grain-dynamic" />
      <Petals density={pacing.petalCount} />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${scene.kind}-${index}`}
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: pacing.fadeSec, ease: [0.22, 1, 0.36, 1] }}
        >
          {scene.kind === 'title' ? (
            <div className="relative z-10 px-6 text-center">
              <motion.p
                className="font-script text-4xl text-[var(--blush)] sm:text-5xl"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: Math.max(0.45, pacing.fadeSec) }}
              >
                Darling&apos;s Birthday
              </motion.p>
              <motion.h1
                className="font-display mt-3 text-5xl tracking-tight sm:text-7xl md:text-8xl"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: Math.max(0.55, pacing.fadeSec + 0.15) }}
              >
                {herName}
              </motion.h1>
              <motion.p
                className="mx-auto mt-6 max-w-md text-sm tracking-[0.28em] text-[var(--cream-muted)] uppercase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: Math.max(0.4, pacing.fadeSec) }}
              >
                a film made of us
              </motion.p>
            </div>
          ) : null}

          {scene.kind === 'media' ? (
            <div className="absolute inset-0">
              <div className="absolute inset-0 overflow-hidden">
                {activeMedia?.kind === 'video' ? (
                  <video
                    key={activeMedia.id}
                    ref={videoRef}
                    src={activeMedia.url}
                    poster={activeMedia.posterUrl}
                    className={`photo-frame h-full w-full ${objectFitClass}`}
                    playsInline
                    muted={!activeMedia.keepAudio}
                    loop={false}
                  />
                ) : (
                  <img
                    src={activeMedia?.url}
                    alt=""
                    decoding="sync"
                    className={`photo-frame h-full w-full ${objectFitClass} ${scene.ken === 'in' ? 'ken-in' : 'ken-out'}`}
                  />
                )}
                <div className="absolute inset-0" style={{ background: overlay }} />
              </div>
              <motion.div
                className="absolute inset-x-0 bottom-0 z-10 px-6 pb-24 pt-16 sm:px-10 sm:pb-28"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: pacing.fadeSec * 0.35, duration: pacing.fadeSec }}
              >
                <p className="font-display mx-auto max-w-3xl text-center text-2xl leading-snug text-[var(--cream)] drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)] sm:text-4xl">
                  {scene.caption}
                </p>
              </motion.div>
            </div>
          ) : null}

          {scene.kind === 'interlude' ? (
            <div className="relative z-10 px-8 text-center">
              <motion.p
                className="font-display mx-auto max-w-3xl text-3xl leading-snug sm:text-5xl"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: pacing.fadeSec + 0.15 }}
              >
                {scene.text}
              </motion.p>
            </div>
          ) : null}

          {scene.kind === 'kiss' ? (
            <KissMoment
              leftPhotoUrl={kissStills.left}
              rightPhotoUrl={kissStills.right}
              herName={herName}
              fromName={fromName}
              fadeSec={pacing.fadeSec}
            />
          ) : null}

          {scene.kind === 'finale' ? (
            <div className="relative z-10 px-6 text-center">
              <motion.p
                className="font-script text-5xl text-[var(--blush)] sm:text-6xl"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: pacing.fadeSec + 0.2 }}
              >
                Happy Birthday
              </motion.p>
              <motion.h2
                className="font-display mt-4 text-4xl sm:text-6xl"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: pacing.fadeSec + 0.2 }}
              >
                {herName}
              </motion.h2>
              <motion.p
                className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-[var(--cream-muted)] sm:text-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: pacing.fadeSec + 0.2 }}
              >
                {config.message.trim() ||
                  'May this year hold as much softness and joy as you bring into every room.'}
              </motion.p>
              <motion.p
                className="mt-8 text-sm tracking-[0.24em] text-[var(--champagne)] uppercase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: pacing.fadeSec + 0.2 }}
              >
                forever yours — {fromName}
              </motion.p>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-2 text-sm text-[var(--cream)] backdrop-blur-md transition hover:bg-black/50"
        >
          <X className="h-4 w-4" />
          Close
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-2 text-sm text-[var(--cream)] backdrop-blur-md transition hover:bg-black/50"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-2 text-sm text-[var(--cream)] backdrop-blur-md transition hover:bg-black/50"
          >
            <RotateCcw className="h-4 w-4" />
            Replay
          </button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-5 sm:px-8 sm:pb-7">
        <div className="h-1 overflow-hidden rounded-full bg-white/15">
          <div
            className="progress-glow h-full rounded-full bg-[linear-gradient(90deg,var(--blush),var(--champagne))] transition-[width] duration-100 ease-linear"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
