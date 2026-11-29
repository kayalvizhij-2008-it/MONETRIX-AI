import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CornerDownLeft, Search } from 'lucide-react'

import { complaints, investigations, muleAccounts, transactions } from '../data/demo'
import { accountRef, money } from '../lib/format'
import { navigate } from '../lib/router'
import { flatNav } from './nav'

type Result = { id: string; label: string; hint: string; group: string; href: string }

const staticResults: Result[] = flatNav.map((item) => ({
  id: `nav-${item.href}`,
  label: item.label,
  hint: item.description,
  group: 'Pages',
  href: item.href,
}))

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setIndex(0)
    const timer = window.setTimeout(() => input.current?.focus(), 60)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = previous
    }
  }, [open])

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) {
      return [
        ...staticResults.slice(0, 5),
        {
          id: 'recent-1',
          label: 'CASE-2291 · Cross-border layering network',
          hint: 'Awaiting approval · risk 94',
          group: 'Continue where you left off',
          href: '/app/investigations?case=CASE-2291',
        },
        {
          id: 'recent-2',
          label: 'ACT-5012 · Temporary hold proposal',
          hint: 'Cedarline Ventures LLC · awaiting officer approval',
          group: 'Continue where you left off',
          href: '/app/actions',
        },
      ]
    }

    const records: Result[] = [
      ...transactions.map((tx) => ({
        id: `tx-${tx.id}`,
        label: `${tx.sender.name} → ${tx.receiver.name}`,
        hint: `${tx.id} · ${money(tx.amount)} · risk ${tx.riskScore}`,
        group: 'Transactions',
        href: `/app/transactions?txn=${tx.id}`,
      })),
      ...muleAccounts.map((account) => ({
        id: `ac-${account.id}`,
        label: account.holder,
        hint: `${accountRef(account.account)} · risk ${account.riskScore} · ${account.status}`,
        group: 'Accounts',
        href: `/app/mule-radar?account=${account.id}`,
      })),
      ...investigations.map((item) => ({
        id: `case-${item.id}`,
        label: `${item.id} · ${item.title}`,
        hint: `${item.status} · ${item.lead}`,
        group: 'Investigations',
        href: `/app/investigations?case=${item.id}`,
      })),
      ...complaints.map((item) => ({
        id: `cmp-${item.id}`,
        label: `${item.ref} · ${item.victim.name}`,
        hint: `${item.category} · ${item.status}`,
        group: 'Complaints',
        href: `/app/complaints?complaint=${item.id}`,
      })),
    ]

    return [...staticResults, ...records]
      .filter((item) => `${item.label} ${item.hint} ${item.group}`.toLowerCase().includes(needle))
      .slice(0, 14)
  }, [query])

  useEffect(() => {
    setIndex(0)
  }, [query])

  const grouped = useMemo(() => {
    const map = new Map<string, Array<Result & { position: number }>>()
    results.forEach((item, position) => {
      const bucket = map.get(item.group) ?? []
      bucket.push({ ...item, position })
      map.set(item.group, bucket)
    })
    return Array.from(map.entries())
  }, [results])

  const choose = (result: Result) => {
    onClose()
    navigate(result.href)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIndex((current) => (current + 1) % Math.max(1, results.length))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setIndex((current) => (current - 1 + results.length) % Math.max(1, results.length))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const result = results[index]
      if (result) choose(result)
    } else if (event.key === 'Escape') {
      onClose()
    }
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[85] flex justify-center px-4 pt-[10vh]">
          <motion.div
            className="absolute inset-0 bg-ink/70 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-fit w-full max-w-xl overflow-hidden rounded-[16px] border border-line-strong bg-surface shadow-[0_40px_120px_-30px_rgb(0_0_0/0.95)]"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4">
              <Search aria-hidden className="size-4 shrink-0 text-faint" />
              <input
                ref={input}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search transactions, accounts, cases, complaints…"
                aria-label="Global search"
                className="h-12 w-full bg-transparent text-[13.5px] text-paper placeholder:text-faint focus:outline-none"
              />
              <kbd className="shrink-0 rounded border border-line bg-ink/60 px-1.5 py-0.5 font-mono text-[10px] text-faint">ESC</kbd>
            </div>

            <div className="max-h-[min(56vh,430px)] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-3 py-10 text-center">
                  <p className="text-[13px] text-paper">No records match “{query}”</p>
                  <p className="mt-1 text-[11.5px] text-faint">Search covers the demonstration dataset only.</p>
                </div>
              ) : (
                grouped.map(([group, items]) => (
                  <div key={group} className="mb-1 last:mb-0">
                    <p className="px-2 pb-1 pt-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">{group}</p>
                    <ul>
                      {items.map((item) => {
                        const selected = item.position === index
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setIndex(item.position)}
                              onClick={() => choose(item)}
                              className={`flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-left transition-colors ${
                                selected ? 'bg-emerald/[0.1]' : 'hover:bg-paper/[0.04]'
                              }`}
                            >
                              <span className="min-w-0 flex-1">
                                <span className={`block truncate text-[12.5px] ${selected ? 'text-paper' : 'text-paper/85'}`}>
                                  {item.label}
                                </span>
                                <span className="mt-0.5 block truncate font-mono text-[10px] text-faint">{item.hint}</span>
                              </span>
                              {selected ? (
                                <CornerDownLeft className="size-3.5 shrink-0 text-emerald-bright" aria-hidden />
                              ) : (
                                <ArrowRight className="size-3.5 shrink-0 text-faint/60" aria-hidden />
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-ink/30 px-4 py-2.5 text-[10.5px] text-faint">
              <span className="flex items-center gap-3">
                <span>↑ ↓ to navigate</span>
                <span>↵ to open</span>
              </span>
              <span className="font-mono uppercase tracking-[0.1em]">MONETRIX</span>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
