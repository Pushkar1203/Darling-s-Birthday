import { Download, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { downloadBlob, exportBirthdayFilm } from '../exportFilm'
import type { FilmConfig } from '../types'

type ExportVideoButtonProps = {
  config: FilmConfig
  disabled?: boolean
}

export function ExportVideoButton({ config, disabled }: ExportVideoButtonProps) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [label, setLabel] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleExport() {
    if (busy || disabled) return
    setBusy(true)
    setError(null)
    setProgress(0)
    setLabel('Preparing export…')
    try {
      const { blob, filename } = await exportBirthdayFilm(config, ({ ratio, label: next }) => {
        setProgress(ratio)
        setLabel(next)
      })
      downloadBlob(blob, filename)
      setLabel('Download started')
      setProgress(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not export the birthday video.')
      setLabel('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => void handleExport()}
        className="group flex w-full items-center justify-center gap-3 rounded-full border border-[color-mix(in_oklab,var(--cream)_22%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_70%,transparent)] px-6 py-3.5 text-sm font-medium text-[var(--cream)] transition hover:border-[var(--champagne)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {busy ? 'Creating birthday video…' : 'Download birthday video'}
      </button>

      {busy || progress > 0 ? (
        <div className="space-y-1.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--blush),var(--champagne))] transition-[width] duration-200"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          {label ? <p className="text-xs text-[var(--cream-muted)]">{label}</p> : null}
        </div>
      ) : (
        <p className="text-center text-xs leading-relaxed text-[var(--cream-muted)]">
          Saves a shareable video file (WebM/MP4) to your device — not the website install popup.
        </p>
      )}

      {error ? (
        <p className="rounded-2xl bg-[color-mix(in_oklab,#ef4444_16%,transparent)] px-4 py-3 text-sm text-[#fecaca]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
