import { motion } from 'framer-motion'
import type { Photo } from '../types'

type KissMomentProps = {
  leftPhoto?: Photo
  rightPhoto?: Photo
  herName: string
  fromName: string
  fadeSec: number
}

export function KissMoment({ leftPhoto, rightPhoto, herName, fromName, fadeSec }: KissMomentProps) {
  return (
    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6">
      <div className="relative h-[min(56vh,400px)] w-full max-w-2xl">
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[46%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, color-mix(in oklab, var(--blush) 60%, transparent), transparent 72%)',
          }}
          initial={{ opacity: 0, scale: 0.35 }}
          animate={{ opacity: [0, 0.9, 0.55], scale: [0.35, 1.2, 1] }}
          transition={{ delay: 1.9, duration: 2.4, ease: 'easeOut' }}
        />

        {/* Left figure walks in, then leans for the kiss */}
        <motion.div
          className="absolute bottom-0 left-0"
          initial={{ x: -160, opacity: 0 }}
          animate={{ x: [ -160, 18, 42 ], opacity: 1 }}
          transition={{ duration: 2.4, times: [0, 0.55, 1], ease: [0.22, 1, 0.36, 1] }}
        >
          <ProfileSilhouette side="left" photo={leftPhoto} />
        </motion.div>

        {/* Right figure walks in, then leans for the kiss */}
        <motion.div
          className="absolute bottom-0 right-0"
          initial={{ x: 160, opacity: 0 }}
          animate={{ x: [ 160, -18, -42 ], opacity: 1 }}
          transition={{ duration: 2.4, times: [0, 0.55, 1], ease: [0.22, 1, 0.36, 1] }}
        >
          <ProfileSilhouette side="right" photo={rightPhoto} />
        </motion.div>

        <motion.div
          className="pointer-events-none absolute left-1/2 top-[40%] -translate-x-1/2"
          initial={{ opacity: 0, scale: 0.4, y: 8 }}
          animate={{ opacity: [0, 1, 0.85], scale: [0.4, 1.25, 1], y: [8, -4, 0] }}
          transition={{ delay: 2.35, duration: 1.5, ease: 'easeOut' }}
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
  photo?: Photo
}

function ProfileSilhouette({ side, photo }: ProfileSilhouetteProps) {
  const isLeft = side === 'left'

  return (
    <div className="relative">
      {photo ? (
        <motion.div
          className={`absolute z-10 h-[70px] w-[70px] overflow-hidden rounded-full border-2 border-[color-mix(in_oklab,var(--cream)_50%,transparent)] shadow-[0_12px_28px_rgba(0,0,0,0.4)] sm:h-[84px] sm:w-[84px] ${
            isLeft ? 'left-[54px] top-[-6px] sm:left-[62px]' : 'right-[54px] top-[-6px] sm:right-[62px]'
          }`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.9 }}
        >
          <img src={photo.url} alt="" className="h-full w-full object-cover" decoding="sync" />
        </motion.div>
      ) : null}

      <svg
        width="200"
        height="300"
        viewBox="0 0 200 300"
        className={`h-[250px] w-[168px] sm:h-[300px] sm:w-[200px] ${isLeft ? '' : '-scale-x-100'}`}
        aria-hidden
      >
        <defs>
          <linearGradient id={`kiss-body-${side}`} x1="40" y1="20" x2="160" y2="280" gradientUnits="userSpaceOnUse">
            <stop stopColor={isLeft ? '#e8c9a8' : '#f0c6c9'} />
            <stop offset="1" stopColor={isLeft ? '#8a7360' : '#c98b91'} />
          </linearGradient>
        </defs>

        {/* Facing-right profile (right figure is mirrored with CSS) */}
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
          opacity="0.94"
        />
        {/* Soft nose / lips hint for the kiss contact */}
        <path
          d="M144 78 C152 80, 156 86, 154 92 C150 90, 146 88, 142 86 Z"
          fill={`url(#kiss-body-${side})`}
          opacity="0.9"
        />
      </svg>
    </div>
  )
}
