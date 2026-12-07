type PetalsProps = {
  density?: 'full' | 'soft' | 'none'
}

const PETALS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${6 + ((i * 7) % 88)}%`,
  delay: `${(i * 0.7) % 8}s`,
  duration: `${10 + (i % 5)}s`,
  scale: 0.55 + (i % 4) * 0.18,
}))

export function Petals({ density = 'full' }: PetalsProps) {
  if (density === 'none') return null

  const visible = density === 'soft' ? PETALS.slice(0, 6) : PETALS

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {visible.map((petal) => (
        <span
          key={petal.id}
          className="petal"
          style={{
            left: petal.left,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
            transform: `scale(${petal.scale})`,
          }}
        />
      ))}
    </div>
  )
}
