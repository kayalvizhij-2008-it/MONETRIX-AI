import type { ReactNode } from 'react'

import { Reveal } from '../../components/Reveal'
import { Tilt3D } from '../../components/Scene3D'
import { cx } from '../../lib/cx'

export function Section({
  id,
  children,
  className,
}: {
  id?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={cx('relative scroll-mt-24 py-20 sm:py-24', className)}>
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-6">{children}</div>
    </section>
  )
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  index?: string
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <Reveal className={cx('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      <div className={cx('flex items-center gap-3', align === 'center' && 'justify-center')}>
        {index ? <span className="font-mono text-[10px] text-gold/70">{index}</span> : null}
        <span aria-hidden className="h-px w-6 bg-line-strong" />
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-bright">{eyebrow}</p>
      </div>
      <h2 className="mt-4 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.04em] text-paper sm:text-[38px]">
        {title}
      </h2>
      {description ? <p className="mt-4 text-[13.5px] leading-6 text-mute sm:text-[14px]">{description}</p> : null}
    </Reveal>
  )
}

export function BentoCard({
  children,
  className,
  interactive = true,
}: {
  children: ReactNode
  className?: string
  interactive?: boolean
}) {
  return (
    <div
      className={cx(
        'depth group relative overflow-hidden rounded-[18px] border border-line bg-surface/40 p-5 transition-colors duration-300',
        interactive && 'hover:border-emerald/35 hover:bg-surface/60',
        className,
      )}
    >
      <Tilt3D max={interactive ? 3.5 : 0} glare={interactive} radius={14} className="h-full">
        {children}
      </Tilt3D>
    </div>
  )
}
