import { useEffect, useState } from 'react'
import { DEFAULT_MESSAGE } from './captions'
import { FilmPlayer } from './components/FilmPlayer'
import { Studio } from './components/Studio'
import type { FilmConfig } from './types'

const STORAGE_KEY = 'birthday-film-config-v1'

const initialConfig: FilmConfig = {
  herName: '',
  fromName: 'Pushkar',
  message: DEFAULT_MESSAGE,
  photos: [],
}

function loadConfig(): FilmConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialConfig
    const parsed = JSON.parse(raw) as Partial<FilmConfig>
    return {
      herName: typeof parsed.herName === 'string' ? parsed.herName : '',
      fromName: typeof parsed.fromName === 'string' ? parsed.fromName : 'Pushkar',
      message: typeof parsed.message === 'string' ? parsed.message : DEFAULT_MESSAGE,
      photos: Array.isArray(parsed.photos)
        ? parsed.photos.filter(
            (photo): photo is FilmConfig['photos'][number] =>
              !!photo &&
              typeof photo.id === 'string' &&
              typeof photo.url === 'string' &&
              typeof photo.name === 'string',
          )
        : [],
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    } catch {
      // Photos as data URLs can exceed quota; text fields still work in-session.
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
