import { useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

import { cx } from '../lib/cx'

/**
 * Pointer-driven 3D tilt. Children compose on their own Z planes through
 * `preserve-3d`, so nested elements with translateZ read as real depth.
 * Skipped entirely when the visitor asks for reduced motion.
 */
export function Tilt3D({
  children,
  className,
  max = 7,
  lift = 0,
  glare = true,
}: {
  children: ReactNode
  className?: string
  /** Maximum rotation in degrees on each axis. */
  max?: number
  /** Extra Z translation of the tilted plane in pixels. */
  lift?: number
  glare?: boolean
}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const rotateX = useSpring(useMotionValue(0), { stiffness: 130, damping: 18, mass: 0.4 })
  const rotateY = useSpring(useMotionValue(0), { stiffness: 130, damping: 18, mass: 0.4 })
  const glareX = useMotionValue('50%')
  const glareY = useMotionValue('0%')

  const reset = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <div
      ref={ref}
      className={cx('tilt-scene', className)}
      onPointerMove={(event) => {
        if (reduce) return
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        const px = (event.clientX - rect.left) / rect.width
        const py = (event.clientY - rect.top) / rect.height
        rotateY.set((px - 0.5) * max * 2)
        rotateX.set((0.5 - py) * max * 2)
        glareX.set(`${px * 100}%`)
        glareY.set(`${py * 100}%`)
      }}
      onPointerLeave={reset}
      onBlur={reset}
    >
      <motion.div
        className="tilt-scene__inner relative h-full w-full"
        style={{ rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, z: lift }}
      >
        {children}
        {glare ? (
          <motion.span aria-hidden className="tilt-glare" style={{ '--glare-x': glareX, '--glare-y': glareY } as CSSProperties} />
        ) : null}
      </motion.div>
    </div>
  )
}

const chips = [
  { x: '4%', y: '15%', z: 70, delay: 0, label: 'Velocity spike', value: '4.8× baseline' },
  { x: '66%', y: '9%', z: 96, delay: 1.4, label: 'Pass-through', value: '96.2%' },
  { x: '70%', y: '72%', z: 54, delay: 2.6, label: 'Corridor', value: 'SG → HK → MT' },
]

/**
 * The MONETRIX signal core: three orbit rings turning on separate 3D axes,
 * a glowing network sphere and data chips floating at different depths.
 * Purely decorative; the hero copy carries the meaning.
 */
export function OrbitalCore({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx('scene-3d pointer-events-none relative', className)}>
      <div className="scene-3d__stage">
        <div className="orbit-ring orbit-ring--a">
          <span className="orbit-node" />
        </div>
        <div className="orbit-ring orbit-ring--b">
          <span className="orbit-node" />
        </div>
        <div className="orbit-ring orbit-ring--c">
          <span className="orbit-node" />
        </div>

        <div className="core-sphere">
          <span className="core-grid" />
          <span className="core-scan" />
        </div>

        {chips.map((chip) => (
          <div
            key={chip.label}
            className="float-chip rounded-[9px] border border-line-strong bg-ink/85 px-2.5 py-1.5 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.9)] backdrop-blur"
            style={{ '--chip-x': chip.x, '--chip-y': chip.y, '--chip-z': `${chip.z}px`, '--chip-delay': `${chip.delay}s` } as CSSProperties}
          >
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-faint">{chip.label}</p>
            <p className="mt-0.5 font-mono text-[10.5px] text-paper/90">{chip.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
