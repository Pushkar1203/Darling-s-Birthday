import { ImagePlus, Play, Sparkles, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { SAMPLE_PHOTOS } from '../samplePhotos'
import type { FilmConfig, Photo } from '../types'
import { DownloadButtons } from './DownloadButtons'

type StudioProps = {
  config: FilmConfig
  onChange: (next: FilmConfig) => void
  onPlay: (next?: FilmConfig) => void
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function Studio({ config, onChange, onPlay }: StudioProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canPlay = config.photos.length > 0

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((file) => file.type.startsWith('image/'))
    if (!list.length) {
      setError('Please drop image files — JPG, PNG, or WEBP work best.')
      return
    }

    setError(null)
    const nextPhotos: Photo[] = await Promise.all(
      list.map(
        (file) =>
          new Promise<Photo>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => {
              resolve({
                id: createId(),
                url: String(reader.result),
                name: file.name,
              })
            }
            reader.onerror = () => reject(new Error(`Could not read ${file.name}`))
            reader.readAsDataURL(file)
          }),
      ),
    )

    onChange({ ...config, photos: [...config.photos, ...nextPhotos] })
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

  function removePhoto(id: string) {
    onChange({
      ...config,
      photos: config.photos.filter((photo) => photo.id !== id),
    })
  }

  function movePhoto(id: string, direction: -1 | 1) {
    const index = config.photos.findIndex((photo) => photo.id === id)
    if (index < 0) return
    const target = index + direction
    if (target < 0 || target >= config.photos.length) return
    const photos = [...config.photos]
    const [item] = photos.splice(index, 1)
    photos.splice(target, 0, item)
    onChange({ ...config, photos })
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
            Make a cinematic birthday film for anyone you love — free, no sign-up. Drop in photos,
            add a message, and press play. The more photos you add, the crisper it gets.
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
                  <h2 className="font-display text-2xl text-[var(--cream)]">Add your photos</h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--cream-muted)]">
                    Drag and drop images here, or choose files. Order matters — the film plays them
                    in the sequence you set.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cream)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:bg-white"
                >
                  <ImagePlus className="h-4 w-4" />
                  Choose photos
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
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

            {config.photos.length === 0 ? (
              <div className="rounded-[1.5rem] border border-[color-mix(in_oklab,var(--cream)_10%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_70%,transparent)] px-5 py-6 text-sm text-[var(--cream-muted)]">
                No photos yet. Once you add them, your film will open with her name, glide through
                each picture, and close on your birthday message.
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {config.photos.map((photo, index) => (
                  <li
                    key={photo.id}
                    className="group relative overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--cream)_12%,transparent)] bg-[var(--ink-soft)]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="aspect-[4/5] w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-2.5 pt-8">
                      <span className="text-xs text-[var(--cream)]">{index + 1}</span>
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                        <button
                          type="button"
                          aria-label="Move earlier"
                          onClick={() => movePhoto(photo.id, -1)}
                          className="rounded-full bg-black/40 px-2 py-1 text-xs text-[var(--cream)]"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label="Move later"
                          onClick={() => movePhoto(photo.id, 1)}
                          className="rounded-full bg-black/40 px-2 py-1 text-xs text-[var(--cream)]"
                        >
                          →
                        </button>
                        <button
                          type="button"
                          aria-label="Remove photo"
                          onClick={() => removePhoto(photo.id)}
                          className="rounded-full bg-black/40 p-1.5 text-[var(--blush)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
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
                  rows={5}
                  placeholder="Write the words you want her to feel..."
                  className="w-full resize-none rounded-2xl border border-[color-mix(in_oklab,var(--cream)_14%,transparent)] bg-[var(--ink)] px-4 py-3 text-[var(--cream)] outline-none transition placeholder:text-[color-mix(in_oklab,var(--cream)_35%,transparent)] focus:border-[var(--champagne)]"
                />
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

            {!canPlay ? (
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...config,
                    herName: config.herName || 'My Love',
                    photos: SAMPLE_PHOTOS,
                  }
                  onPlay(next)
                }}
                className="w-full rounded-full border border-[color-mix(in_oklab,var(--cream)_18%,transparent)] px-6 py-3 text-sm text-[var(--cream-muted)] transition hover:border-[var(--champagne)] hover:text-[var(--cream)]"
              >
                Preview sample film
              </button>
            ) : null}

            <p className="text-center text-xs leading-relaxed text-[var(--cream-muted)]">
              Tip: 8–16 photos feel especially crisp. Landscape and portrait both work.
            </p>

            <DownloadButtons />
          </section>
        </div>
      </div>
    </div>
  )
}
