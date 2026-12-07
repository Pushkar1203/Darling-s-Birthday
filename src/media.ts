import type { MediaItem } from './types'

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`))
    reader.readAsDataURL(file)
  })
}

function loadVideoMeta(url: string) {
  return new Promise<{ durationMs: number; posterUrl?: string }>((resolve) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.muted = true
    video.playsInline = true
    video.src = url

    const finish = (durationMs: number, posterUrl?: string) => {
      video.removeAttribute('src')
      video.load()
      resolve({ durationMs, posterUrl })
    }

    video.onloadedmetadata = () => {
      const seconds = Number.isFinite(video.duration) ? video.duration : 5
      const durationMs = Math.round(Math.min(Math.max(seconds * 1000, 3000), 15000))

      const capture = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = video.videoWidth || 640
          canvas.height = video.videoHeight || 800
          const ctx = canvas.getContext('2d')
          if (!ctx || !canvas.width || !canvas.height) {
            finish(durationMs)
            return
          }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
          finish(durationMs, canvas.toDataURL('image/jpeg', 0.72))
        } catch {
          finish(durationMs)
        }
      }

      // Seek a little in for a better poster when possible.
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked)
        capture()
      }

      if (seconds > 0.4) {
        video.addEventListener('seeked', onSeeked)
        try {
          video.currentTime = Math.min(0.35, seconds / 4)
        } catch {
          capture()
        }
      } else {
        capture()
      }
    }

    video.onerror = () => finish(5000)
  })
}

export async function fileToMediaItem(file: File): Promise<MediaItem> {
  if (file.type.startsWith('video/')) {
    const url = URL.createObjectURL(file)
    const meta = await loadVideoMeta(url)
    return {
      id: createId(),
      kind: 'video',
      url,
      name: file.name,
      keepAudio: false,
      durationMs: meta.durationMs,
      posterUrl: meta.posterUrl,
    }
  }

  if (file.type.startsWith('image/')) {
    const url = await readAsDataUrl(file)
    return {
      id: createId(),
      kind: 'image',
      url,
      name: file.name,
    }
  }

  throw new Error(`Unsupported file: ${file.name}`)
}

export function stillUrl(item: MediaItem | undefined) {
  if (!item) return undefined
  if (item.kind === 'image') return item.url
  return item.posterUrl
}

export function revokeMediaUrl(item: MediaItem) {
  if (item.kind === 'video' && item.url.startsWith('blob:')) {
    URL.revokeObjectURL(item.url)
  }
}
