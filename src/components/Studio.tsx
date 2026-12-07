import { ImagePlus, Music2, Play, Sparkles, Trash2, Upload, Volume2, VolumeX } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { fileToMediaItem, revokeMediaUrl, stillUrl } from '../media'
import { SAMPLE_PHOTOS } from '../samplePhotos'
import type { FilmConfig, MediaItem } from '../types'
import { ExportVideoButton } from './ExportVideoButton'

type StudioProps = {
  config: FilmConfig
  onChange: (next: FilmConfig) => void
  onPlay: (next?: FilmConfig) => void
}

export function Studio({ config, onChange, onPlay }: StudioProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const musicRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const canPlay = config.media.length > 0

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files).filter(
      (file) => file.type.startsWith('image/') || file.type.startsWith('video/'),
    )
    if (!list.length) {
      setError('Please drop photos or videos — JPG, PNG, WEBP, MP4, or MOV.')
      return
    }

    setError(null)
    setBusy(true)
    try {
      const nextItems: MediaItem[] = []
      for (const file of list) {
        nextItems.push(await fileToMediaItem(file))
      }
      onChange({ ...config, media: [...config.media, ...nextItems] })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add one of those files.')
    } finally {
      setBusy(false)
    }
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      void addFiles(event.target.files)
      event.target.value = ''
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files?.length) {
      void addFiles(event.dataTransfer.files)
    }
  }

  function removeMedia(id: string) {
    const target = config.media.find((item) => item.id === id)
    if (target) revokeMediaUrl(target)
    onChange({
      ...config,
      media: config.media.filter((item) => item.id !== id),
    })
  }

  function moveMedia(id: string, direction: -1 | 1) {
    const index = config.media.findIndex((item) => item.id === id)
    if (index < 0) return
    const target = index + direction
    if (target < 0 || target >= config.media.length) return
    const media = [...config.media]
    const [item] = media.splice(index, 1)
    media.splice(target, 0, item)
    onChange({ ...config, media })
  }

  function setKeepAudio(id: string, keepAudio: boolean) {
    onChange({
      ...config,
      media: config.media.map((item) => (item.id === id ? { ...item, keepAudio } : item)),
    })
  }

  function onMusicChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|aac|ogg)$/i.test(file.name)) {
      setError('Please choose an audio file for the birthday music (MP3, M4A, WAV…).')
      return
    }
    if (config.music?.url.startsWith('blob:')) {
      URL.revokeObjectURL(config.music.url)
    }
    setError(null)
    onChange({
      ...config,
      music: {
        url: URL.createObjectURL(file),
        name: file.name,
      },
    })
  }

  function clearMusic() {
    if (config.music?.url.startsWith('blob:')) {
      URL.revokeObjectURL(config.music.url)
    }
    onChange({ ...config, music: null })
  }

  return (
    <div className="relative min-h-full overflow-hidden bg-[var(--ink)]">
      <div className="light-leak opacity-80" />
      <div className="film-grain" />

      <div className="relative mx-auto flex min-h-full max-w-5xl flex-col px-5 py-10 sm:px-8 sm:py-14">
        <header className="mb-10 max-w-2xl">
          <p className="font-script text-3xl text-[var(--blush)] sm:text-4xl">free for everyone</p>
          <h1 className="font-display mt-2 text-4xl leading-tight tracking-tight text-[var(--cream)] sm:text-6xl">
            Darling&apos;s Birthday
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--cream-muted)] sm:text-lg">
            Add photos and videos, choose whether to keep each video&apos;s sound, drop in your own
            music, then press play.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-5">
            <div
              onDragEnter={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`relative overflow-hidden rounded-[1.75rem] border border-dashed px-6 py-10 transition ${
                dragging
                  ? 'border-[var(--champagne)] bg-[color-mix(in_oklab,var(--champagne)_12%,transparent)]'
                  : 'border-[color-mix(in_oklab,var(--cream)_18%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_80%,transparent)]'
              }`}
            >
              <div className="flex flex-col items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color-mix(in_oklab,var(--blush)_18%,transparent)] text-[var(--blush)]">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-2xl text-[var(--cream)]">Add photos & videos</h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--cream-muted)]">
                    Drag and drop images or clips. For each video you can remove background sound or
                    keep it. Order matters.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cream)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:bg-white disabled:opacity-50"
                >
                  <ImagePlus className="h-4 w-4" />
                  {busy ? 'Adding…' : 'Choose photos & videos'}
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={onInputChange}
                />
              </div>
            </div>

            {error ? (
              <p className="rounded-2xl bg-[color-mix(in_oklab,#ef4444_16%,transparent)] px-4 py-3 text-sm text-[#fecaca]">
                {error}
              </p>
            ) : null}

            {config.media.length === 0 ? (
              <div className="rounded-[1.5rem] border border-[color-mix(in_oklab,var(--cream)_10%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_70%,transparent)] px-5 py-6 text-sm text-[var(--cream-muted)]">
                No media yet. Add stills and clips — then pick birthday music on the right.
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {config.media.map((item, index) => {
                  const preview = stillUrl(item) ?? item.url
                  return (
                    <li
                      key={item.id}
                      className="group relative overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--cream)_12%,transparent)] bg-[var(--ink-soft)]"
                    >
                      {item.kind === 'video' ? (
                        <video
                          src={item.url}
                          poster={item.posterUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="aspect-[4/5] w-full object-cover"
                        />
                      ) : (
                        <img src={preview} alt={item.name} className="aspect-[4/5] w-full object-cover" />
                      )}

                      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-2.5">
                        <span className="rounded-full bg-black/45 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--cream)] uppercase">
                          {item.kind === 'video' ? 'Video' : 'Photo'}
                        </span>
                        <span className="rounded-full bg-black/45 px-2 py-1 text-xs text-[var(--cream)]">
                          {index + 1}
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/85 via-black/55 to-transparent p-2.5 pt-10">
                        {item.kind === 'video' ? (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setKeepAudio(item.id, false)}
                              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] ${
                                item.keepAudio === false
                                  ? 'bg-[var(--blush)] text-[var(--ink)]'
                                  : 'bg-black/45 text-[var(--cream)]'
                              }`}
                            >
                              <VolumeX className="h-3 w-3" />
                              Sound removed
                            </button>
                            <button
                              type="button"
                              onClick={() => setKeepAudio(item.id, true)}
                              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] ${
                                item.keepAudio
                                  ? 'bg-[var(--champagne)] text-[var(--ink)]'
                                  : 'bg-black/45 text-[var(--cream)]'
                              }`}
                            >
                              <Volume2 className="h-3 w-3" />
                              Keep sound
                            </button>
                          </div>
                        ) : null}

                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            aria-label="Move earlier"
                            onClick={() => moveMedia(item.id, -1)}
                            className="rounded-full bg-black/40 px-2 py-1 text-xs text-[var(--cream)]"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            aria-label="Move later"
                            onClick={() => moveMedia(item.id, 1)}
                            className="rounded-full bg-black/40 px-2 py-1 text-xs text-[var(--cream)]"
                          >
                            →
                          </button>
                          <button
                            type="button"
                            aria-label="Remove"
                            onClick={() => removeMedia(item.id)}
                            className="rounded-full bg-black/40 p-1.5 text-[var(--blush)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="space-y-5">
            <div className="rounded-[1.75rem] border border-[color-mix(in_oklab,var(--cream)_12%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_88%,transparent)] p-6 sm:p-7">
              <div className="mb-6 flex items-center gap-2 text-[var(--champagne)]">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-medium tracking-[0.22em] uppercase">Personalize</span>
              </div>

              <label className="block space-y-2">
                <span className="text-sm text-[var(--cream-muted)]">Her name</span>
                <input
                  value={config.herName}
                  onChange={(event) => onChange({ ...config, herName: event.target.value })}
                  placeholder="e.g. Ananya"
                  className="w-full rounded-2xl border border-[color-mix(in_oklab,var(--cream)_14%,transparent)] bg-[var(--ink)] px-4 py-3 text-[var(--cream)] outline-none transition placeholder:text-[color-mix(in_oklab,var(--cream)_35%,transparent)] focus:border-[var(--champagne)]"
                />
              </label>

              <label className="mt-4 block space-y-2">
                <span className="text-sm text-[var(--cream-muted)]">From</span>
                <input
                  value={config.fromName}
                  onChange={(event) => onChange({ ...config, fromName: event.target.value })}
                  placeholder="e.g. Pushkar"
                  className="w-full rounded-2xl border border-[color-mix(in_oklab,var(--cream)_14%,transparent)] bg-[var(--ink)] px-4 py-3 text-[var(--cream)] outline-none transition placeholder:text-[color-mix(in_oklab,var(--cream)_35%,transparent)] focus:border-[var(--champagne)]"
                />
              </label>

              <label className="mt-4 block space-y-2">
                <span className="text-sm text-[var(--cream-muted)]">Birthday message</span>
                <textarea
                  value={config.message}
                  onChange={(event) => onChange({ ...config, message: event.target.value })}
                  rows={4}
                  placeholder="Write the words you want her to feel..."
                  className="w-full resize-none rounded-2xl border border-[color-mix(in_oklab,var(--cream)_14%,transparent)] bg-[var(--ink)] px-4 py-3 text-[var(--cream)] outline-none transition placeholder:text-[color-mix(in_oklab,var(--cream)_35%,transparent)] focus:border-[var(--champagne)]"
                />
              </label>
            </div>

            <div className="rounded-[1.75rem] border border-[color-mix(in_oklab,var(--cream)_12%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_88%,transparent)] p-6 sm:p-7">
              <div className="mb-4 flex items-center gap-2 text-[var(--champagne)]">
                <Music2 className="h-4 w-4" />
                <span className="text-xs font-medium tracking-[0.22em] uppercase">Birthday music</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--cream-muted)]">
                Add any song to play under the film. When a video keeps its own sound, the music softens
                automatically.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => musicRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cream)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:bg-white"
                >
                  <Music2 className="h-4 w-4" />
                  {config.music ? 'Change music' : 'Add music'}
                </button>
                {config.music ? (
                  <button
                    type="button"
                    onClick={clearMusic}
                    className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--cream)_18%,transparent)] px-4 py-2.5 text-sm text-[var(--cream-muted)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : null}
                <input
                  ref={musicRef}
                  type="file"
                  accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg"
                  className="hidden"
                  onChange={onMusicChange}
                />
              </div>
              {config.music ? (
                <p className="mt-3 truncate text-xs text-[var(--champagne-soft)]">{config.music.name}</p>
              ) : (
                <p className="mt-3 text-xs text-[var(--cream-muted)]">No music yet — optional but lovely.</p>
              )}
            </div>

            <div className="rounded-[1.75rem] border border-[color-mix(in_oklab,var(--cream)_12%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_88%,transparent)] p-6 sm:p-7">
              <div className="mb-4 flex items-center gap-2 text-[var(--champagne)]">
                <div className="h-4 w-4 rounded-full bg-[color-mix(in_oklab,var(--champagne)_35%,transparent)]" />
                <span className="text-xs font-medium tracking-[0.22em] uppercase">For this screen</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--cream-muted)]">
                If your photo looks too zoomed in, pick the right frame for your device.
              </p>
              <label className="mt-4 block space-y-2">
                <span className="text-sm text-[var(--cream-muted)]">Platform</span>
                <select
                  value={config.platform}
                  onChange={(event) => onChange({ ...config, platform: event.target.value as any })}
                  className="w-full rounded-2xl border border-[color-mix(in_oklab,var(--cream)_14%,transparent)] bg-[var(--ink)] px-4 py-3 text-[var(--cream)] outline-none transition placeholder:text-[color-mix(in_oklab,var(--cream)_35%,transparent)] focus:border-[var(--champagne)]"
                >
                  <option value="mobile">Phone / Reels (9:16)</option>
                  <option value="desktop">Desktop / TV (16:9)</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              disabled={!canPlay}
              onClick={() => onPlay()}
              className="group flex w-full items-center justify-center gap-3 rounded-full bg-[linear-gradient(135deg,var(--blush),var(--champagne))] px-6 py-4 text-base font-medium text-[var(--ink)] transition enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play className="h-5 w-5 fill-current transition group-enabled:group-hover:scale-110" />
              Play birthday film
            </button>

            <ExportVideoButton config={config} disabled={!canPlay} />

            {!canPlay ? (
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...config,
                    herName: config.herName || 'My Love',
                    media: SAMPLE_PHOTOS,
                  }
                  onPlay(next)
                }}
                className="w-full rounded-full border border-[color-mix(in_oklab,var(--cream)_18%,transparent)] px-6 py-3 text-sm text-[var(--cream-muted)] transition hover:border-[var(--champagne)] hover:text-[var(--cream)]"
              >
                Preview sample film
              </button>
            ) : null}

            <p className="text-center text-xs leading-relaxed text-[var(--cream-muted)]">
              Tip: mix stills and short clips. Use <span className="text-[var(--cream)]">Download birthday video</span> to
              save a normal video file to your device.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
