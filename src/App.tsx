import { useEffect, useState } from 'react'
import { DEFAULT_MESSAGE } from './captions'
import { FilmPlayer } from './components/FilmPlayer'
import { Studio } from './components/Studio'
import type { FilmConfig, MediaItem, Platform } from './types'

const STORAGE_KEY = 'birthday-film-config-v2'

const initialConfig: FilmConfig = {
  herName: '',
  fromName: '',
  message: DEFAULT_MESSAGE,
  media: [],
  music: null,
  platform: 'mobile',
}

function isMediaItem(value: unknown): value is MediaItem {
  if (!value || typeof value !== 'object') return false
  const item = value as MediaItem
  return (
    typeof item.id === 'string' &&
    typeof item.url === 'string' &&
    typeof item.name === 'string' &&
    (item.kind === 'image' || item.kind === 'video')
  )
}

function loadConfig(): FilmConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('birthday-film-config-v1')
    if (!raw) return initialConfig
    const parsed = JSON.parse(raw) as Partial<FilmConfig> & { photos?: MediaItem[] }

    const mediaFromNew = Array.isArray(parsed.media) ? parsed.media.filter(isMediaItem) : []
    const mediaFromOld = Array.isArray(parsed.photos)
      ? parsed.photos
          .filter((photo) => photo && typeof photo.id === 'string' && typeof photo.url === 'string')
          .map((photo) => ({
            id: photo.id,
            kind: 'image' as const,
            url: photo.url,
            name: typeof photo.name === 'string' ? photo.name : 'photo',
          }))
      : []

    // Blob URLs from a previous session are dead — drop them.
    const media = (mediaFromNew.length ? mediaFromNew : mediaFromOld).filter(
      (item) => !item.url.startsWith('blob:'),
    )

    return {
      herName: typeof parsed.herName === 'string' ? parsed.herName : '',
      fromName: typeof parsed.fromName === 'string' ? parsed.fromName : '',
      message: typeof parsed.message === 'string' ? parsed.message : DEFAULT_MESSAGE,
      media,
      music: null,
      platform:
        parsed.platform === 'desktop' || parsed.platform === 'mobile' ? (parsed.platform as Platform) : 'mobile',
    }
  } catch {
    return initialConfig
  }
}

export default function App() {
  const [config, setConfig] = useState<FilmConfig>(() => loadConfig())
  const [activeFilm, setActiveFilm] = useState<FilmConfig | null>(null)

  useEffect(() => {
    try {
      const persistable = {
        herName: config.herName,
        fromName: config.fromName,
        message: config.message,
        media: config.media.filter((item) => item.kind === 'image' && !item.url.startsWith('blob:')),
        music: null,
        platform: config.platform,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable))
    } catch {
      // Media can exceed quota; text fields still work in-session.
    }
  }, [config])

  function handlePlay(next?: FilmConfig) {
    const film = next ?? config
    if (next) setConfig(next)
    setActiveFilm(film)
  }

  return (
    <>
      <Studio config={config} onChange={setConfig} onPlay={handlePlay} />
      {activeFilm ? <FilmPlayer config={activeFilm} onClose={() => setActiveFilm(null)} /> : null}
    </>
  )
}
