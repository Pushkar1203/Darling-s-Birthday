import { buildCaptions } from './captions'
import { getPacing } from './pacing'
import type { FilmConfig, MediaItem } from './types'

type ExportScene =
  | { kind: 'title'; duration: number }
  | { kind: 'media'; item: MediaItem; caption: string; duration: number }
  | { kind: 'interlude'; text: string; duration: number }
  | { kind: 'kiss'; duration: number }
  | { kind: 'finale'; duration: number }

function buildExportScenes(config: FilmConfig): ExportScene[] {
  const pacing = getPacing(config.media.length)
  const captions = buildCaptions(config.herName, config.fromName, config.message)
  const scenes: ExportScene[] = [{ kind: 'title', duration: Math.min(pacing.titleMs, 3200) }]
  const mid = Math.floor(config.media.length / 2)

  config.media.forEach((item, index) => {
    if (config.media.length > 2 && index === mid && config.media.length <= 12) {
      scenes.push({
        kind: 'interlude',
        text: captions[2] ?? 'Every moment with you',
        duration: Math.min(pacing.interludeMs, 2800),
      })
    }

    const duration =
      item.kind === 'video' && item.durationMs
        ? Math.min(Math.max(item.durationMs, 2500), 8000)
        : Math.min(pacing.photoMs, 3200)

    scenes.push({
      kind: 'media',
      item,
      caption: captions[Math.min(index + 1, captions.length - 2)] ?? '',
      duration,
    })
  })

  scenes.push({
    kind: 'interlude',
    text: captions[captions.length - 2] ?? 'Happy birthday',
    duration: Math.min(pacing.interludeMs, 2800),
  })
  scenes.push({ kind: 'kiss', duration: Math.min(pacing.kissMs, 4200) })
  scenes.push({ kind: 'finale', duration: Math.min(pacing.finaleMs, 4200) })
  return scenes
}

function pickMimeType() {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ]
  for (const type of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
      return type
    }
  }
  return 'video/webm'
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load image for export'))
    img.src = url
  })
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sw: number,
  sh: number,
  dw: number,
  dh: number,
  mode: 'cover' | 'contain',
) {
  const scale =
    mode === 'cover' ? Math.max(dw / sw, dh / sh) : Math.min(dw / sw, dh / sh)
  const w = sw * scale
  const h = sh * scale
  const x = (dw - w) / 2
  const y = (dh - h) / 2
  ctx.fillStyle = '#080706'
  ctx.fillRect(0, 0, dw, dh)
  ctx.drawImage(source, x, y, w, h)
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/)
  let line = ''
  const lines: string[] = []
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  const startY = y - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((entry, index) => {
    ctx.fillText(entry, x, startY + index * lineHeight)
  })
}

async function drawScene(
  ctx: CanvasRenderingContext2D,
  scene: ExportScene,
  config: FilmConfig,
  width: number,
  height: number,
  progressInScene: number,
) {
  const herName = config.herName.trim() || 'you'
  const fromName = config.fromName.trim() || 'me'
  const fit = config.platform === 'desktop' ? 'contain' : 'cover'

  ctx.fillStyle = '#080706'
  ctx.fillRect(0, 0, width, height)

  if (scene.kind === 'title') {
    ctx.fillStyle = '#e8b4b8'
    ctx.font = `${Math.round(width * 0.07)}px "Great Vibes", cursive`
    ctx.textAlign = 'center'
    ctx.fillText("Darling's Birthday", width / 2, height * 0.42)
    ctx.fillStyle = '#f5ebe0'
    ctx.font = `${Math.round(width * 0.1)}px "Cormorant Garamond", serif`
    ctx.fillText(herName, width / 2, height * 0.55)
    return
  }

  if (scene.kind === 'interlude') {
    ctx.fillStyle = '#f5ebe0'
    ctx.font = `${Math.round(width * 0.065)}px "Cormorant Garamond", serif`
    ctx.textAlign = 'center'
    wrapText(ctx, scene.text, width / 2, height * 0.5, width * 0.78, Math.round(width * 0.08))
    return
  }

  if (scene.kind === 'kiss') {
    ctx.fillStyle = '#e8b4b8'
    ctx.font = `${Math.round(width * 0.08)}px "Great Vibes", cursive`
    ctx.textAlign = 'center'
    ctx.fillText('a kiss, just for us', width / 2, height * 0.48)
    ctx.fillStyle = '#cbbba8'
    ctx.font = `${Math.round(width * 0.035)}px Outfit, sans-serif`
    ctx.fillText(`${fromName} & ${herName}`.toUpperCase(), width / 2, height * 0.58)
    return
  }

  if (scene.kind === 'finale') {
    ctx.fillStyle = '#e8b4b8'
    ctx.font = `${Math.round(width * 0.09)}px "Great Vibes", cursive`
    ctx.textAlign = 'center'
    ctx.fillText('Happy Birthday', width / 2, height * 0.36)
    ctx.fillStyle = '#f5ebe0'
    ctx.font = `${Math.round(width * 0.09)}px "Cormorant Garamond", serif`
    ctx.fillText(herName, width / 2, height * 0.48)
    ctx.fillStyle = '#cbbba8'
    ctx.font = `${Math.round(width * 0.035)}px Outfit, sans-serif`
    wrapText(
      ctx,
      config.message.trim() ||
        'May this year hold as much softness and joy as you bring into every room.',
      width / 2,
      height * 0.62,
      width * 0.78,
      Math.round(width * 0.045),
    )
    ctx.fillStyle = '#d4a574'
    ctx.font = `${Math.round(width * 0.03)}px Outfit, sans-serif`
    ctx.fillText(`FOREVER YOURS — ${fromName}`.toUpperCase(), width / 2, height * 0.78)
    return
  }

  // media
  const item = scene.item
  try {
    if (item.kind === 'image' || item.posterUrl) {
      const img = await loadImage(item.kind === 'image' ? item.url : (item.posterUrl as string))
      drawCover(ctx, img, img.naturalWidth || 1, img.naturalHeight || 1, width, height, fit)
    } else {
      // Video without poster: solid romantic background
      const gradient = ctx.createLinearGradient(0, 0, width, height)
      gradient.addColorStop(0, '#1a1210')
      gradient.addColorStop(1, '#4a3548')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
    }
  } catch {
    ctx.fillStyle = '#1a1512'
    ctx.fillRect(0, 0, width, height)
  }

  // Soft bottom vignette + caption
  const vignette = ctx.createLinearGradient(0, height * 0.55, 0, height)
  vignette.addColorStop(0, 'rgba(8,7,6,0)')
  vignette.addColorStop(1, 'rgba(8,7,6,0.78)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = '#f5ebe0'
  ctx.font = `${Math.round(width * 0.055)}px "Cormorant Garamond", serif`
  ctx.textAlign = 'center'
  wrapText(ctx, scene.caption, width / 2, height * 0.82, width * 0.82, Math.round(width * 0.065))

  // Tiny progress hint in export (optional visual polish)
  ctx.fillStyle = `rgba(232,180,184,${0.15 + progressInScene * 0.25})`
  ctx.fillRect(width * 0.1, height * 0.94, width * 0.8 * progressInScene, 3)
}

export type ExportProgress = {
  ratio: number
  label: string
}

export async function exportBirthdayFilm(
  config: FilmConfig,
  onProgress?: (progress: ExportProgress) => void,
): Promise<{ blob: Blob; filename: string }> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video export is not supported in this browser.')
  }
  if (!config.media.length) {
    throw new Error('Add photos or videos before downloading the film.')
  }

  const isDesktop = config.platform === 'desktop'
  const width = isDesktop ? 1280 : 720
  const height = isDesktop ? 720 : 1280
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not start video export.')

  const scenes = buildExportScenes(config)
  const totalMs = scenes.reduce((sum, scene) => sum + scene.duration, 0)
  const fps = 30
  const mimeType = pickMimeType()
  const stream = canvas.captureStream(fps)
  const chunks: BlobPart[] = []

  let audio: HTMLAudioElement | null = null
  let audioCtx: AudioContext | null = null

  if (config.music?.url) {
    try {
      audio = new Audio(config.music.url)
      audio.crossOrigin = 'anonymous'
      audio.loop = true
      await audio.play().catch(() => undefined)
      audioCtx = new AudioContext()
      const source = audioCtx.createMediaElementSource(audio)
      const dest = audioCtx.createMediaStreamDestination()
      source.connect(dest)
      dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track))
    } catch {
      // Continue without music if browser blocks audio capture.
    }
  }

  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 })
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType.includes('mp4') ? 'video/mp4' : 'video/webm' }))
    }
    recorder.onerror = () => reject(new Error('Video export failed while recording.'))
  })

  recorder.start(250)

  const started = performance.now()
  let elapsed = 0

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i]
    const sceneStart = performance.now()
    while (performance.now() - sceneStart < scene.duration) {
      const local = (performance.now() - sceneStart) / scene.duration
      await drawScene(ctx, scene, config, width, height, Math.min(1, local))
      elapsed = performance.now() - started
      onProgress?.({
        ratio: Math.min(0.99, elapsed / totalMs),
        label: `Rendering scene ${i + 1} of ${scenes.length}…`,
      })
      await new Promise((resolve) => setTimeout(resolve, 1000 / fps))
    }
  }

  recorder.stop()
  stream.getTracks().forEach((track) => track.stop())
  if (audio) {
    audio.pause()
    audio.src = ''
  }
  if (audioCtx) {
    await audioCtx.close().catch(() => undefined)
  }

  const blob = await stopped
  onProgress?.({ ratio: 1, label: 'Saving video…' })
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm'
  const safeName = (config.herName.trim() || 'darling').replace(/[^\w\-]+/g, '-').toLowerCase()
  return { blob, filename: `darlings-birthday-${safeName}.${ext}` }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2500)
}
