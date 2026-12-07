import { Download, Share, Smartphone, X } from 'lucide-react'
import { useEffect, useState } from 'react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function detectPlatform() {
  if (typeof navigator === 'undefined') {
    return { android: false, ios: false, standalone: false }
  }

  const ua = navigator.userAgent || ''
  const android = /Android/i.test(ua)
  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))

  return { android, ios, standalone }
}

export function DownloadButtons() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [platform, setPlatform] = useState(detectPlatform)
  const [iosGuideOpen, setIosGuideOpen] = useState(false)
  const [androidHint, setAndroidHint] = useState<string | null>(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    setPlatform(detectPlatform())
    setInstalled(detectPlatform().standalone)

    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setDeferred(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
      setAndroidHint(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function installAndroid() {
    if (deferred) {
      await deferred.prompt()
      const choice = await deferred.userChoice
      if (choice.outcome === 'accepted') {
        setInstalled(true)
      }
      setDeferred(null)
      return
    }

    if (platform.standalone || installed) {
      setAndroidHint('Already installed on this device.')
      return
    }

    setAndroidHint(
      'On Android Chrome, open the browser menu and tap “Install app” or “Add to Home screen”.',
    )
  }

  function installIos() {
    setIosGuideOpen(true)
  }

  return (
    <section className="rounded-[1.75rem] border border-[color-mix(in_oklab,var(--cream)_12%,transparent)] bg-[color-mix(in_oklab,var(--ink-soft)_88%,transparent)] p-6 sm:p-7">
      <div className="mb-2 flex items-center gap-2 text-[var(--champagne)]">
        <Smartphone className="h-4 w-4" />
        <span className="text-xs font-medium tracking-[0.22em] uppercase">Install the website app</span>
      </div>
      <h2 className="font-display text-2xl text-[var(--cream)]">Add to phone home screen</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--cream-muted)]">
        This installs Darling&apos;s Birthday like an app shortcut. It does <span className="text-[var(--cream)]">not</span>{' '}
        download your birthday video file — use <span className="text-[var(--cream)]">Download birthday video</span> above
        for that.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void installAndroid()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--cream)] px-5 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-white"
        >
          <Download className="h-4 w-4" />
          Install on Android
        </button>
        <button
          type="button"
          onClick={installIos}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--cream)_22%,transparent)] px-5 py-3 text-sm font-medium text-[var(--cream)] transition hover:border-[var(--champagne)]"
        >
          <Download className="h-4 w-4" />
          Install on iPhone
        </button>
      </div>

      {androidHint ? (
        <p className="mt-3 text-xs leading-relaxed text-[var(--champagne-soft)]">{androidHint}</p>
      ) : null}

      {installed ? (
        <p className="mt-3 text-xs leading-relaxed text-[var(--blush)]">
          Opened as an installed app on this device.
        </p>
      ) : null}

      {iosGuideOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Install on iPhone"
        >
          <div className="w-full max-w-md rounded-[1.5rem] border border-[color-mix(in_oklab,var(--cream)_14%,transparent)] bg-[var(--ink)] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl text-[var(--cream)]">Add to iPhone</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--cream-muted)]">
                  iOS doesn&apos;t allow a direct install button. In Safari:
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setIosGuideOpen(false)}
                className="rounded-full bg-white/10 p-2 text-[var(--cream)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-3 text-sm text-[var(--cream)]">
              <li className="flex gap-3">
                <span className="font-medium text-[var(--champagne)]">1.</span>
                <span className="inline-flex flex-wrap items-center gap-1">
                  Tap the Share button
                  <Share className="inline h-3.5 w-3.5 text-[var(--blush)]" />
                  in Safari
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-medium text-[var(--champagne)]">2.</span>
                <span>Scroll and choose Add to Home Screen</span>
              </li>
              <li className="flex gap-3">
                <span className="font-medium text-[var(--champagne)]">3.</span>
                <span>Tap Add — Darling&apos;s Birthday appears like an app</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="mt-5 w-full rounded-full bg-[linear-gradient(135deg,var(--blush),var(--champagne))] px-5 py-3 text-sm font-medium text-[var(--ink)]"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
