import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Menu, X } from 'lucide-react'

import { Brand } from '../../components/Brand'
import { Button } from '../../components/ui/Button'
import { cx } from '../../lib/cx'
import { Link } from '../../lib/router'

const links = [
  { label: 'Platform', href: '#platform' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Intelligence', href: '#intelligence' },
  { label: 'Security', href: '#security' },
]

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <>
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300',
          scrolled ? 'border-b border-line bg-ink/80 backdrop-blur-xl' : 'border-b border-transparent',
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-6">
          <Brand />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-[8px] px-3 py-2 text-[12.5px] text-mute transition-colors hover:bg-paper/[0.04] hover:text-paper"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Button href="/app" variant="ghost" size="sm" className="text-mute">
              Sign in
            </Button>
            <Button href="/app" variant="primary" size="sm" iconRight={<ArrowRight className="size-3.5" aria-hidden />}>
              Command Centre
            </Button>
          </div>

          <button
            type="button"
            className="grid size-9 place-items-center rounded-[9px] border border-line text-paper lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-ink/95 px-5 pb-8 pt-24 backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile primary" className="mx-auto flex max-w-md flex-col gap-1">
              {links.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * index }}
                  className="flex items-center justify-between border-b border-line py-4 font-display text-[20px] text-paper"
                >
                  {link.label}
                  <ArrowRight className="size-4 text-faint" aria-hidden />
                </motion.a>
              ))}
              <div className="mt-6 grid gap-2">
                <Button href="/app" variant="primary" size="lg" full>
                  Explore Command Centre
                </Button>
                <Link href="/app" onClick={() => setOpen(false)} className="py-3 text-center text-[12.5px] text-mute">
                  Sign in to a workspace
                </Link>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
