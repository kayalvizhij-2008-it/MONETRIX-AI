import { useMemo, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, ClipboardCheck, Download, FileText, Plus, SearchX, ShieldCheck } from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Drawer'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, Input, MoneyInput, SearchInput, Select, Textarea } from '../components/ui/Field'
import { DetailRow, Panel } from '../components/ui/Panel'
import { Tabs } from '../components/ui/Tabs'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/Toast'
import { complaints } from '../data/demo'
import type { Complaint } from '../data/demo'
import { dateTime, downloadFile, money, relative, toCsv } from '../lib/format'

const NOW = new Date('2026-11-29T10:42:00Z').getTime()

const statusTone: Record<Complaint['status'], 'emerald' | 'neutral' | 'gold' | 'alert' | 'outline'> = {
  Submitted: 'neutral',
  'Acknowledgement sent': 'neutral',
  'Under review': 'emerald',
  'Investigation linked': 'gold',
  'Action proposed': 'alert',
  Closed: 'outline',
}

const categories = [
  'Authorised push payment',
  'Card fraud',
  'Collect-request abuse',
  'Investment scam',
  'Account takeover',
] as const

type FormState = {
  name: string
  contact: string
  city: string
  account: string
  institution: string
  amount: string
  method: string
  beneficiary: string
  beneficiaryAccount: string
  bank: string
  reference: string
  category: (typeof categories)[number]
  channel: Complaint['channel']
  description: string
  acknowledgement: boolean
}

const emptyForm: FormState = {
  name: '',
  contact: '',
  city: '',
  account: '',
  institution: '',
  amount: '',
  method: 'Bank transfer',
  beneficiary: '',
  beneficiaryAccount: '',
  bank: '',
  reference: '',
  category: 'Authorised push payment',
  channel: 'Web form',
  description: '',
  acknowledgement: false,
}

export function Complaints() {
  const toast = useToast()
  const [records, setRecords] = useState<Complaint[]>(complaints)
  const [filter, setFilter] = useState<'all' | 'open' | 'linked' | 'closed'>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Complaint | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return records.filter((record) => {
      if (filter === 'open' && record.status === 'Closed') return false
      if (filter === 'closed' && record.status !== 'Closed') return false
      if (filter === 'linked' && !record.linkedCase) return false
      return `${record.ref} ${record.victim.name} ${record.victim.contact} ${record.category} ${record.payment.beneficiary}`
        .toLowerCase()
        .includes(needle)
    })
  }, [records, filter, query])

  const validateStep = () => {
    const next: Record<string, string> = {}
    if (step === 1) {
      if (form.name.trim().length < 3) next.name = 'Enter the victim’s full name.'
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.contact)) next.contact = 'Enter a valid email address.'
      if (form.city.trim().length < 2) next.city = 'Enter a city or branch location.'
    }
    if (step === 2) {
      if (!form.amount || Number(form.amount) <= 0) next.amount = 'Enter the amount paid.'
      if (form.beneficiary.trim().length < 2) next.beneficiary = 'Enter the beneficiary name.'
      if (form.beneficiaryAccount.trim().length < 4) next.beneficiaryAccount = 'Enter the beneficiary account.'
      if (form.description.trim().length < 24) next.description = 'Add at least a short account of what happened.'
    }
    if (step === 3 && !form.acknowledgement) next.acknowledgement = 'Confirm you understand this is a prototype.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = () => {
    if (!validateStep()) return
    const nextRef = `CMP-${1043 + records.length - complaints.length}`
    const record: Complaint = {
      id: `cmp_${nextRef.toLowerCase().replace('-', '_')}`,
      ref: nextRef,
      filedAt: new Date().toISOString(),
      status: 'Submitted',
      category: form.category,
      channel: form.channel,
      victim: {
        name: form.name,
        contact: form.contact,
        city: form.city,
        account: form.account || 'Not provided',
        institution: form.institution || 'Not provided',
      },
      payment: {
        amount: Number(form.amount),
        method: form.method,
        fromAccount: form.account || 'Not provided',
        beneficiary: form.beneficiary,
        beneficiaryAccount: form.beneficiaryAccount,
        bank: form.bank || 'Not provided',
        transactionRef: form.reference || 'No reference supplied',
      },
      description: form.description,
      history: [
        {
          at: new Date().toISOString(),
          actor: 'Intake (prototype)',
          title: 'Complaint captured',
          detail: 'Draft created in the browser. Nothing was transmitted to a bank or authority.',
        },
      ],
    }
    setRecords((current) => [record, ...current])
    setFormOpen(false)
    setStep(1)
    setForm(emptyForm)
    toast({
      title: `${nextRef} captured locally`,
      description: 'Complaint intake is a frontend prototype — no report was filed.',
      tone: 'success',
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Complaint management"
        title="Every victim report, connected."
        description="Capture victim statements, payment details and complaint status, and link them to the accounts and cases already under investigation."
        meta={
          <>
            <Badge tone="gold" dot>
              2 linked to open cases
            </Badge>
            <Badge tone="neutral">SLA: acknowledge within 1 business day</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              iconLeft={<Download className="size-3.5" aria-hidden />}
              onClick={() => {
                downloadFile(
                  'monetrix-complaints-demo.csv',
                  toCsv(
                    filtered.map((record) => ({
                      reference: record.ref,
                      filed_at: record.filedAt,
                      category: record.category,
                      victim: record.victim.name,
                      amount_usd: record.payment.amount,
                      status: record.status,
                      linked_case: record.linkedCase ?? '',
                    })),
                  ),
                )
                toast({ title: 'Complaint register exported', description: `${filtered.length} demonstration records.`, tone: 'success' })
              }}
            >
              Export register
            </Button>
            <Button variant="primary" iconLeft={<Plus className="size-3.5" aria-hidden />} onClick={() => setFormOpen(true)}>
              Submit complaint
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Complaints in view', value: String(records.length), note: 'demonstration register' },
          { label: 'Under review', value: String(records.filter((record) => record.status === 'Under review').length), note: 'analyst assigned' },
          { label: 'Linked to cases', value: String(records.filter((record) => record.linkedCase).length), note: 'beneficiary matched' },
          { label: 'Closed', value: String(records.filter((record) => record.status === 'Closed').length), note: 'outcome communicated' },
        ].map((stat) => (
          <Panel key={stat.label} className="px-4 py-3">
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{stat.label}</p>
            <p className="mt-1 font-mono text-[16px] tabular text-paper">{stat.value}</p>
            <p className="text-[9.5px] text-faint">{stat.note}</p>
          </Panel>
        ))}
      </div>

      <Panel className="mt-3 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
          <Tabs
            tabs={[
              { value: 'all', label: 'All', count: records.length },
              { value: 'open', label: 'Open' },
              { value: 'linked', label: 'Linked' },
              { value: 'closed', label: 'Closed' },
            ]}
            value={filter}
            onChange={setFilter}
            size="sm"
            className="flex-1 border-b-0"
          />
          <SearchInput value={query} onChange={setQuery} placeholder="Search reference, victim, beneficiary…" className="w-full sm:w-72" aria-label="Search complaints" />
        </div>

        {filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<SearchX className="size-5" aria-hidden />}
              title="No complaints match"
              description="Clear the search or switch the status filter to see the register."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery('')
                    setFilter('all')
                  }}
                >
                  Reset view
                </Button>
              }
              compact
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2.5 font-medium">Reference</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Victim</th>
                  <th className="px-4 py-2.5 font-medium">Amount</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 text-right font-medium">Filed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((record) => (
                  <tr key={record.id}>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => setSelected(record)} className="text-left">
                        <span className="font-mono text-[10.5px] text-emerald-bright">{record.ref}</span>
                        <span className="mt-0.5 block text-[11.5px] text-paper/85">{record.linkedCase ?? 'Not linked'}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-mute">{record.category}</td>
                    <td className="px-4 py-3">
                      <p className="text-[11.5px] text-paper/90">{record.victim.name}</p>
                      <p className="text-[9.5px] text-faint">{record.victim.city}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11.5px] tabular text-paper">{money(record.payment.amount)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone[record.status]}>{record.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[9.5px] text-faint">{relative(record.filedAt, NOW)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
          <p className="text-[10px] text-faint">Demonstration register · {filtered.length} of {records.length}</p>
          <p className="font-mono text-[9.5px] text-faint">No reports are transmitted from this prototype</p>
        </div>
      </Panel>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="md"
        eyebrow="Complaint record"
        title={selected ? `${selected.ref} · ${selected.victim.name}` : 'Complaint'}
        description={selected ? `${selected.category} · filed ${dateTime(selected.filedAt)}` : undefined}
        footer={
          selected?.linkedCase ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] text-faint">Recovery is never guaranteed.</p>
              <Button size="sm" variant="primary" href={`/app/investigations?case=${selected.linkedCase}`} iconRight={<ArrowRight className="size-3" aria-hidden />}>
                Open {selected.linkedCase}
              </Button>
            </div>
          ) : (
            <p className="text-[10px] text-faint">This complaint is not linked to an investigation yet.</p>
          )
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusTone[selected.status]} dot>
                {selected.status}
              </Badge>
              <Badge tone="outline">{selected.channel}</Badge>
            </div>

            <div>
              <h3 className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Victim information</h3>
              <dl className="mt-1 divide-y divide-line border-y border-line">
                <DetailRow label="Name" value={selected.victim.name} />
                <DetailRow label="Contact" value={selected.victim.contact} mono />
                <DetailRow label="Location" value={selected.victim.city} />
                <DetailRow label="Account" value={selected.victim.account} mono />
                <DetailRow label="Institution" value={selected.victim.institution} />
              </dl>
            </div>

            <div>
              <h3 className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Payment information</h3>
              <dl className="mt-1 divide-y divide-line border-y border-line">
                <DetailRow label="Amount" value={money(selected.payment.amount)} mono />
                <DetailRow label="Method" value={selected.payment.method} />
                <DetailRow label="Beneficiary" value={selected.payment.beneficiary} />
                <DetailRow label="Beneficiary account" value={selected.payment.beneficiaryAccount} mono />
                <DetailRow label="Bank" value={selected.payment.bank} />
                <DetailRow label="Transaction ref" value={selected.payment.transactionRef} mono />
              </dl>
            </div>

            <div>
              <h3 className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Statement</h3>
              <p className="mt-1.5 rounded-[10px] border border-line bg-ink/50 p-3 text-[11.5px] leading-5 text-mute">
                {selected.description}
              </p>
            </div>

            <div>
              <h3 className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-faint">Investigation history</h3>
              <ol className="mt-2 border-l border-line pl-4">
                {selected.history.map((event) => (
                  <li key={`${event.at}-${event.title}`} className="relative pb-3 last:pb-0">
                    <span aria-hidden className="absolute -left-[21px] top-1.5 size-1.5 rounded-full bg-emerald" />
                    <p className="text-[11.5px] text-paper/90">{event.title}</p>
                    <p className="mt-0.5 text-[10px] leading-4 text-faint">{event.detail}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-faint/80">
                      {dateTime(event.at)} · {event.actor}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-start gap-2 rounded-[9px] border border-gold/25 bg-gold/[0.05] p-3">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
              <p className="text-[10.5px] leading-4 text-mute">
                Complaint status and history are demonstration records. Intake, notification and case linkage will run
                through the existing backend services.
              </p>
            </div>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setStep(1)
          setErrors({})
        }}
        size="lg"
        title="Submit a complaint"
        description="Prototype intake. Nothing is submitted to a bank, regulator or authority."
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((value) => (
                <span
                  key={value}
                  className={`h-1 w-6 rounded-full ${value <= step ? 'bg-emerald' : 'bg-paper/10'}`}
                  aria-hidden
                />
              ))}
              <span className="ml-2 font-mono text-[9.5px] text-faint">Step {step} of 3</span>
            </div>
            <div className="flex gap-2">
              {step > 1 ? (
                <Button variant="ghost" size="sm" iconLeft={<ChevronLeft className="size-3.5" aria-hidden />} onClick={() => setStep((value) => value - 1)}>
                  Back
                </Button>
              ) : null}
              {step < 3 ? (
                <Button
                  variant="primary"
                  size="sm"
                  iconRight={<ChevronRight className="size-3.5" aria-hidden />}
                  onClick={() => validateStep() && setStep((value) => value + 1)}
                >
                  Continue
                </Button>
              ) : (
                <Button variant="primary" size="sm" iconLeft={<ClipboardCheck className="size-3.5" aria-hidden />} onClick={submit}>
                  Capture complaint
                </Button>
              )}
            </div>
          </div>
        }
      >
        {step === 1 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Victim name" htmlFor="victim-name" error={errors.name}>
              <Input id="victim-name" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Full name" autoComplete="name" />
            </Field>
            <Field label="Contact email" htmlFor="victim-contact" error={errors.contact}>
              <Input id="victim-contact" type="email" value={form.contact} onChange={(event) => update('contact', event.target.value)} placeholder="name@example.com" autoComplete="email" />
            </Field>
            <Field label="City / branch" htmlFor="victim-city" error={errors.city}>
              <Input id="victim-city" value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="City or branch" />
            </Field>
            <Field label="Reported through">
              <Select value={form.channel} onChange={(event) => update('channel', event.target.value as Complaint['channel'])}>
                {['Web form', 'Mobile app', 'Branch', 'Phone'].map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Account number" htmlFor="victim-account" hint="Optional in this prototype">
              <Input id="victim-account" value={form.account} onChange={(event) => update('account', event.target.value)} placeholder="Account reference" />
            </Field>
            <Field label="Institution" htmlFor="victim-institution">
              <Input id="victim-institution" value={form.institution} onChange={(event) => update('institution', event.target.value)} placeholder="Bank or payment provider" />
            </Field>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount paid" htmlFor="payment-amount" error={errors.amount}>
              <MoneyInput id="payment-amount" value={form.amount} onChange={(value) => update('amount', value)} placeholder="0.00" />
            </Field>
            <Field label="Payment method">
              <Select value={form.method} onChange={(event) => update('method', event.target.value)}>
                {['Bank transfer', 'Card payment', 'UPI collect request', 'Digital asset transfer'].map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Beneficiary name" htmlFor="beneficiary" error={errors.beneficiary}>
              <Input id="beneficiary" value={form.beneficiary} onChange={(event) => update('beneficiary', event.target.value)} placeholder="Name on the receiving account" />
            </Field>
            <Field label="Beneficiary account" htmlFor="beneficiary-account" error={errors.beneficiaryAccount}>
              <Input id="beneficiary-account" value={form.beneficiaryAccount} onChange={(event) => update('beneficiaryAccount', event.target.value)} placeholder="Account reference" />
            </Field>
            <Field label="Beneficiary bank" htmlFor="beneficiary-bank">
              <Input id="beneficiary-bank" value={form.bank} onChange={(event) => update('bank', event.target.value)} placeholder="Institution" />
            </Field>
            <Field label="Transaction reference" htmlFor="payment-ref">
              <Input id="payment-ref" value={form.reference} onChange={(event) => update('reference', event.target.value)} placeholder="Reference on the statement" />
            </Field>
            <Field label="Complaint category">
              <Select value={form.category} onChange={(event) => update('category', event.target.value as FormState['category'])}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="What happened" htmlFor="complaint-description" error={errors.description} className="sm:col-span-2">
              <Textarea
                id="complaint-description"
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="Describe the payment, how contact was made and anything the investigator should know."
                rows={4}
              />
            </Field>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[10px] border border-line bg-surface/40 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-faint">
                  <FileText className="size-3" aria-hidden /> Victim
                </p>
                <p className="mt-1.5 text-[12px] text-paper">{form.name || '—'}</p>
                <p className="text-[10.5px] text-faint">{form.contact || '—'}</p>
                <p className="text-[10.5px] text-faint">{form.city || '—'}</p>
              </div>
              <div className="rounded-[10px] border border-line bg-surface/40 p-3.5">
                <p className="text-[10px] uppercase tracking-[0.1em] text-faint">Payment</p>
                <p className="mt-1.5 font-mono text-[13px] text-paper">{form.amount ? money(Number(form.amount)) : '—'}</p>
                <p className="text-[10.5px] text-faint">
                  {form.method} · {form.beneficiary || '—'}
                </p>
                <p className="text-[10.5px] text-faint">{form.category}</p>
              </div>
            </div>
            <div className="rounded-[10px] border border-line bg-ink/45 p-3.5">
              <p className="text-[10px] uppercase tracking-[0.1em] text-faint">Statement</p>
              <p className="mt-1.5 text-[11.5px] leading-5 text-mute">{form.description || 'No description provided.'}</p>
            </div>
            <label className="flex items-start gap-2.5 rounded-[10px] border border-gold/25 bg-gold/[0.05] p-3">
              <input
                type="checkbox"
                checked={form.acknowledgement}
                onChange={(event) => update('acknowledgement', event.target.checked)}
                className="mt-0.5 size-3.5 accent-[#16A36A]"
              />
              <span className="text-[10.5px] leading-4 text-mute">
                I understand this is a frontend prototype: the complaint is captured in local state only, no report is
                filed, and no recovery is guaranteed.
              </span>
            </label>
            {errors.acknowledgement ? <p className="text-[11px] text-alert-soft">{errors.acknowledgement}</p> : null}
          </div>
        ) : null}
      </Modal>
    </>
  )
}
