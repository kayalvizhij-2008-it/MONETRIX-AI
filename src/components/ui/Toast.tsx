import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'

import { cx } from '../../lib/cx'

type Tone = 'success' | 'error' | 'info'

export type ToastInput = { title: string; description?: string; tone?: Tone }

type ToastItem = ToastInput & { id: number }

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null)

const icons = {
  success: <CheckCircle2 aria-hidden className="size-4 text-emerald-bright" />,
  error: <XCircle aria-hidden className="size-4 text-alert-soft" />,
  info: <Info aria-hidden className="size-4 text-gold" />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    (toast: ToastInput) => {
      counter.current += 1
      const id = counter.current
      setItems((current) => [...current.slice(-3), { ...toast, id }])
      window.setTimeout(() => dismiss(id), 5200)
    },
    [dismiss],
  )

  const value = useMemo(() => push, [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end sm:px-0"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={cx(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[12px] border bg-surface/95 px-4 py-3 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.8)] backdrop-blur-xl',
                item.tone === 'error' ? 'border-alert/35' : 'border-line-strong',
              )}
              role="status"
            >
              <span className="mt-0.5 shrink-0">{icons[item.tone ?? 'info']}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-paper">{item.title}</p>
                {item.description ? <p className="mt-0.5 text-[12px] leading-5 text-mute">{item.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="shrink-0 rounded p-1 text-faint transition-colors hover:text-paper"
                aria-label="Dismiss notification"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
