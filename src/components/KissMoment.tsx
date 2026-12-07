import { motion } from 'framer-motion'

type KissMomentProps = {
  leftPhotoUrl?: string
  rightPhotoUrl?: string
  herName: string
  fromName: string
  fadeSec: number
}

export function KissMoment({
  leftPhotoUrl,
  rightPhotoUrl,
  herName,
  fromName,
  fadeSec,
}: KissMomentProps) {
  return (
    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6">
      <div className="relative h-[min(56vh,400px)] w-full max-w-xl overflow-visible">
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[44%] h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, color-mix(in oklab, var(--blush) 65%, transparent), transparent 72%)',
          }}
          initial={{ opacity: 0, scale: 0.35 }}
          animate={{ opacity: [0, 0.95, 0.6], scale: [0.35, 1.25, 1] }}
          transition={{ delay: 1.85, duration: 2.4, ease: 'easeOut' }}
        />

        {/* Anchored at center; negative x pulls each figure into the kiss */}
        <motion.div
          className="absolute bottom-0 left-1/2 will-change-transform"
          initial={{ x: -260, opacity: 0 }}
          animate={{ x: [-260, -168, -152], opacity: 1 }}
          transition={{ duration: 2.55, times: [0, 0.58, 1], ease: [0.22, 1, 0.36, 1] }}
        >
          <ProfileSilhouette side="left" photoUrl={leftPhotoUrl} />
        </motion.div>

        <motion.div
          className="absolute bottom-0 left-1/2 will-change-transform"
          initial={{ x: 70, opacity: 0 }}
          animate={{ x: [70, -12, -28], opacity: 1 }}
          transition={{ duration: 2.55, times: [0, 0.58, 1], ease: [0.22, 1, 0.36, 1] }}
        >
          <ProfileSilhouette side="right" photoUrl={rightPhotoUrl} />
        </motion.div>

        <motion.div
          className="pointer-events-none absolute left-1/2 top-[18%] z-20 -translate-x-1/2"
          initial={{ opacity: 0, scale: 0.35, y: 10 }}
          animate={{ opacity: [0, 1, 0.9], scale: [0.35, 1.3, 1], y: [10, -6, 0] }}
          transition={{ delay: 2.3, duration: 1.45, ease: 'easeOut' }}
        >
          <svg width="58" height="52" viewBox="0 0 54 48" fill="none" aria-hidden>
            <path
              d="M27 43C27 43 6 29.5 6 16.8 6 10.2 11.2 6 17.2 6c3.5 0 6.5 1.7 9.8 5.2C30.3 7.7 33.3 6 36.8 6 42.8 6 48 10.2 48 16.8 48 29.5 27 43 27 43Z"
              fill="url(#kissHeart)"
            />
            <defs>
              <linearGradient id="kissHeart" x1="6" y1="6" x2="48" y2="43" gradientUnits="userSpaceOnUse">
                <stop stopColor="#e8b4b8" />
                <stop offset="1" stopColor="#d4a574" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>
      </div>

      <motion.p
        className="font-script mt-6 text-center text-4xl text-[var(--blush)] sm:text-5xl"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.7, duration: Math.max(0.7, fadeSec) }}
      >
        a kiss, just for us
      </motion.p>
      <motion.p
        className="mt-3 text-center text-xs tracking-[0.28em] text-[var(--cream-muted)] uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.2, duration: Math.max(0.6, fadeSec) }}
      >
        {fromName} & {herName}
      </motion.p>
    </div>
  )
}

type ProfileSilhouetteProps = {
  side: 'left' | 'right'
  photoUrl?: string
}

function ProfileSilhouette({ side, photoUrl }: ProfileSilhouetteProps) {
  const isLeft = side === 'left'

  return (
    <div className="relative w-[168px] sm:w-[190px]">
      {photoUrl ? (
        <motion.div
          className={`absolute z-10 h-[76px] w-[76px] overflow-hidden rounded-full border-[2.5px] border-[color-mix(in_oklab,var(--cream)_65%,transparent)] bg-[var(--ink-soft)] shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:h-[90px] sm:w-[90px] ${
            isLeft ? 'right-[18px] top-[-10px]' : 'left-[18px] top-[-10px]'
          }`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.85 }}
        >
          <img src={photoUrl} alt="" className="h-full w-full object-cover" decoding="sync" />
        </motion.div>
      ) : null}

      <svg
        viewBox="0 0 200 300"
        className={`h-[250px] w-full sm:h-[290px] ${isLeft ? '' : '-scale-x-100'}`}
        aria-hidden
      >
        <defs>
          <linearGradient id={`kiss-body-${side}`} x1="40" y1="20" x2="160" y2="280" gradientUnits="userSpaceOnUse">
            <stop stopColor={isLeft ? '#e8c9a8' : '#f0c6c9'} />
            <stop offset="1" stopColor={isLeft ? '#8a7360' : '#c98b91'} />
          </linearGradient>
        </defs>

        <path
          d="M118 42
             C132 42, 144 54, 144 70
             C144 84, 136 94, 126 98
             C138 102, 146 112, 148 126
             C150 140, 146 152, 138 160
             C152 168, 164 186, 168 210
             C172 236, 168 262, 160 286
             L92 286
             C84 250, 78 220, 82 190
             C86 168, 96 154, 108 146
             C96 138, 88 124, 88 108
             C88 94, 96 84, 108 80
             C102 74, 98 64, 98 56
             C98 46, 106 42, 118 42 Z"
          fill={`url(#kiss-body-${side})`}
          opacity="0.95"
        />
        <path
          d="M144 78 C154 81, 158 88, 156 94 C151 91, 147 88, 142 86 Z"
          fill={`url(#kiss-body-${side})`}
          opacity="0.92"
        />
      </svg>
    </div>
  )
}
