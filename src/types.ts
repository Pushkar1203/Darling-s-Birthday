export type MediaKind = 'image' | 'video'

export type MediaItem = {
  id: string
  kind: MediaKind
  url: string
  name: string
  /** For videos: keep original audio, or mute it (background sound removed). */
  keepAudio?: boolean
  /** Video length in ms, when known. */
  durationMs?: number
  /** Optional still for thumbnails / kiss scene. */
  posterUrl?: string
}

export type MusicTrack = {
  url: string
  name: string
}

export type Platform = 'mobile' | 'desktop'

export type FilmConfig = {
  herName: string
  fromName: string
  message: string
  media: MediaItem[]
  music: MusicTrack | null
  /** Controls framing/scaling so the film looks right on different screens. */
  platform: Platform
}

/** @deprecated kept for localStorage migration */
export type Photo = MediaItem
