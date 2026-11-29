import { useState } from 'react'
import {
  Building2,
  Check,
  Copy,
  KeyRound,
  Laptop,
  Minus,
  Plug,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  XCircle,
} from 'lucide-react'

import { PageHeader } from '../components/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Field, Input, Select } from '../components/ui/Field'
import { DetailRow, Panel, PanelHeader } from '../components/ui/Panel'
import { Toggle } from '../components/ui/Toggle'
import { useToast } from '../components/ui/Toast'
import { API_BASE_URL, ApiError, DATA_SOURCE, endpoints, request } from '../lib/api'
import { currentUser } from '../data/demo'
import { dateTime } from '../lib/format'

type Tab = 'profile' | 'access' | 'institution' | 'system' | 'connections'

const roles = ['Analyst', 'Senior analyst', 'Compliance officer', 'Auditor', 'Administrator'] as const

const permissions: Array<{ capability: string; allowed: Record<(typeof roles)[number], boolean> }> = [
  { capability: 'View transactions & risk scores', allowed: { Analyst: true, 'Senior analyst': true, 'Compliance officer': true, Auditor: true, Administrator: true } },
  { capability: 'Create investigations', allowed: { Analyst: true, 'Senior analyst': true, 'Compliance officer': true, Auditor: false, Administrator: true } },
  { capability: 'Propose preventive actions', allowed: { Analyst: false, 'Senior analyst': true, 'Compliance officer': true, Auditor: false, Administrator: true } },
  { capability: 'Approve or reject actions', allowed: { Analyst: false, 'Senior analyst': false, 'Compliance officer': true, Auditor: false, Administrator: false } },
  { capability: 'Verify audit chain', allowed: { Analyst: false, 'Senior analyst': true, 'Compliance officer': true, Auditor: true, Administrator: true } },
  { capability: 'Manage institution configuration', allowed: { Analyst: false, 'Senior analyst': false, 'Compliance officer': false, Auditor: false, Administrator: true } },
  { capability: 'Export reports', allowed: { Analyst: true, 'Senior analyst': true, 'Compliance officer': true, Auditor: true, Administrator: true } },
]

const tabs: Array<{ value: Tab; label: string; icon: typeof UserRound }> = [
  { value: 'profile', label: 'User profile', icon: UserRound },
  { value: 'access', label: 'Roles & access', icon: ShieldCheck },
  { value: 'institution', label: 'Institution', icon: Building2 },
  { value: 'system', label: 'System', icon: SlidersHorizontal },
  { value: 'connections', label: 'API connections', icon: Plug },
]

const endpointList: Array<[string, string]> = Object.entries(endpoints)
  .filter(([, value]) => typeof value === 'string')
  .map(([name, value]) => [name, value as string])

export function Settings() {
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('profile')
  const [profile, setProfile] = useState({
    name: currentUser.name,
    email: currentUser.email,
    timezone: 'UTC+00:00 · London',
    digest: 'daily',
  })
  const [institution, setInstitution] = useState({
    name: 'Meridian Federal',
    unit: 'Financial Crime Unit',
    regulatorId: 'FCA-774120',
    currency: 'USD',
    threshold: '10,000',
    holdWindow: '24 hours',
  })
  const [system, setSystem] = useState({
    emailAlerts: true,
    highRiskPush: true,
    autoCase: false,
    evidenceLock: true,
    watermark: true,
  })
  const [testState, setTestState] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle')
  const [testMessage, setTestMessage] = useState('')
  const [copied, setCopied] = useState(false)

  const testConnection = async () => {
    setTestState('testing')
    setTestMessage('')
    try {
      await request(endpoints.health)
      setTestState('ok')
      setTestMessage('Backend responded. Health handshake succeeded.')
      toast({ title: 'API connection verified', description: 'Health endpoint responded.', tone: 'success' })
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Connection failed.'
      setTestState('error')
      setTestMessage(message)
      toast({ title: 'Connection not available', description: message, tone: 'error' })
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Configuration and boundaries."
        description="Profile, role model, institution configuration and backend connection status. Access enforcement remains with the existing authentication service."
        meta={
          <>
            <Badge tone="emerald" dot>
              {currentUser.role}
            </Badge>
            <Badge tone="neutral">Last sign-in {dateTime(currentUser.lastSignIn)}</Badge>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[210px_minmax(0,1fr)]">
        <Panel className="h-fit p-1.5">
          <nav aria-label="Settings sections">
            <ul className="space-y-0.5">
              {tabs.map((item) => {
                const Icon = item.icon
                const active = tab === item.value
                return (
                  <li key={item.value}>
                    <button
                      type="button"
                      onClick={() => setTab(item.value)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[12px] transition-colors ${
                        active ? 'bg-emerald/[0.09] text-paper' : 'text-mute hover:bg-paper/[0.04] hover:text-paper'
                      }`}
                    >
                      <Icon className={`size-3.5 ${active ? 'text-emerald-bright' : 'text-faint'}`} aria-hidden />
                      {item.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </Panel>

        <div className="min-w-0 space-y-3">
          {tab === 'profile' ? (
            <Panel>
              <PanelHeader title="User profile" subtitle="How you appear in case notes and the audit chain" />
              <div className="grid gap-5 p-5 sm:grid-cols-[auto_1fr]">
                <div className="flex flex-col items-center gap-2">
                  <span className="grid size-16 place-items-center rounded-full border border-emerald/30 bg-forest text-[20px] font-medium text-emerald-bright">
                    {currentUser.initials}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">Initials only</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="profile-name">
                    <Input id="profile-name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
                  </Field>
                  <Field label="Work email" htmlFor="profile-email">
                    <Input id="profile-email" type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} />
                  </Field>
                  <Field label="Role" hint="Assigned by your institution administrator">
                    <Input value={currentUser.role} readOnly className="opacity-70" />
                  </Field>
                  <Field label="Timezone">
                    <Select value={profile.timezone} onChange={(event) => setProfile({ ...profile, timezone: event.target.value })}>
                      {['UTC+00:00 · London', 'UTC+01:00 · Lagos', 'UTC+04:00 · Dubai', 'UTC+05:30 · Bengaluru', 'UTC-05:00 · New York'].map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Notification digest">
                    <Select value={profile.digest} onChange={(event) => setProfile({ ...profile, digest: event.target.value })}>
                      <option value="realtime">Real time</option>
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                    </Select>
                  </Field>
                  <Field label="Institution">
                    <Input value={currentUser.institution} readOnly className="opacity-70" />
                  </Field>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
                <p className="text-[10px] text-faint">Profile changes are local to this prototype session.</p>
                <Button
                  size="sm"
                  variant="primary"
                  iconLeft={<Save className="size-3" aria-hidden />}
                  onClick={() => toast({ title: 'Profile updated', description: 'Saved locally. Persistence requires the auth service.', tone: 'success' })}
                >
                  Save profile
                </Button>
              </div>
            </Panel>
          ) : null}

          {tab === 'access' ? (
            <>
              <Panel className="overflow-hidden">
                <PanelHeader
                  title="Role-based access model"
                  subtitle="Proposer and approver are separate roles by design"
                  action={<Badge tone="gold">Presentation only</Badge>}
                />
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left">
                    <thead>
                      <tr className="border-b border-line bg-ink/30 text-[9.5px] uppercase tracking-[0.1em] text-faint">
                        <th className="px-4 py-2.5 font-medium">Capability</th>
                        {roles.map((role) => (
                          <th key={role} className={`px-3 py-2.5 text-center font-medium ${role === 'Senior analyst' ? 'text-emerald-bright' : ''}`}>
                            {role}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {permissions.map((row) => (
                        <tr key={row.capability} className="transition-colors hover:bg-paper/[0.02]">
                          <td className="px-4 py-2.5 text-[11.5px] text-paper/85">{row.capability}</td>
                          {roles.map((role) => (
                            <td key={role} className="px-3 py-2.5 text-center">
                              {row.allowed[role] ? (
                                <Check className="mx-auto size-3.5 text-emerald-bright" aria-label="Allowed" />
                              ) : (
                                <Minus className="mx-auto size-3.5 text-faint/50" aria-label="Not allowed" />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="border-t border-line px-4 py-2.5 text-[10px] text-faint">
                  The matrix documents intended behaviour. Enforcement must remain in the backend authentication and
                  authorisation layer — the frontend never decides permissions alone.
                </p>
              </Panel>

              <Panel>
                <PanelHeader title="Active sessions" subtitle="Where this account is signed in" action={<Badge tone="neutral">2 sessions</Badge>} />
                <ul className="divide-y divide-line">
                  {[
                    { device: 'Chrome · macOS', location: 'London, UK', last: '2026-11-29T10:41:00Z', current: true },
                    { device: 'Safari · iPadOS', location: 'London, UK', last: '2026-11-28T19:12:00Z', current: false },
                  ].map((session) => (
                    <li key={session.device} className="flex flex-wrap items-center gap-3 px-4 py-3">
                      <Laptop className="size-4 shrink-0 text-faint" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] text-paper/90">{session.device}</p>
                        <p className="font-mono text-[9.5px] text-faint">
                          {session.location} · {dateTime(session.last)}
                        </p>
                      </div>
                      {session.current ? <Badge tone="emerald">This device</Badge> : null}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          toast({
                            title: 'Session revocation requires the auth service',
                            description: 'Session control is a pending backend integration.',
                            tone: 'info',
                          })
                        }
                      >
                        Revoke
                      </Button>
                    </li>
                  ))}
                </ul>
              </Panel>
            </>
          ) : null}

          {tab === 'institution' ? (
            <Panel>
              <PanelHeader title="Institution configuration" subtitle="Applied to risk thresholds and reporting" action={<Badge tone="gold">Demo</Badge>} />
              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <Field label="Institution name" htmlFor="inst-name">
                  <Input id="inst-name" value={institution.name} onChange={(event) => setInstitution({ ...institution, name: event.target.value })} />
                </Field>
                <Field label="Business unit" htmlFor="inst-unit">
                  <Input id="inst-unit" value={institution.unit} onChange={(event) => setInstitution({ ...institution, unit: event.target.value })} />
                </Field>
                <Field label="Regulator / licence ID" htmlFor="inst-reg">
                  <Input id="inst-reg" value={institution.regulatorId} onChange={(event) => setInstitution({ ...institution, regulatorId: event.target.value })} />
                </Field>
                <Field label="Reporting currency">
                  <Select value={institution.currency} onChange={(event) => setInstitution({ ...institution, currency: event.target.value })}>
                    {['USD', 'EUR', 'GBP', 'AED', 'SGD'].map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Reporting threshold" hint="Threshold used for structuring signals">
                  <Input value={institution.threshold} onChange={(event) => setInstitution({ ...institution, threshold: event.target.value })} inputMode="numeric" />
                </Field>
                <Field label="Default hold window">
                  <Select value={institution.holdWindow} onChange={(event) => setInstitution({ ...institution, holdWindow: event.target.value })}>
                    {['4 hours', '24 hours', '48 hours', '72 hours'].map((window) => (
                      <option key={window} value={window}>
                        {window}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
                <p className="text-[10px] text-faint">Bank configuration is illustrative; thresholds belong to the detection backend.</p>
                <Button
                  size="sm"
                  variant="primary"
                  iconLeft={<Save className="size-3" aria-hidden />}
                  onClick={() => toast({ title: 'Institution settings saved locally', description: 'Not applied to the detection engine.', tone: 'success' })}
                >
                  Save configuration
                </Button>
              </div>
            </Panel>
          ) : null}

          {tab === 'system' ? (
            <>
              <Panel>
                <PanelHeader title="System settings" subtitle="Notifications and evidence handling" />
                <div className="divide-y divide-line">
                  {[
                    { key: 'emailAlerts' as const, label: 'Email alerts for critical signals', description: 'Send an email when a critical risk score is assigned.' },
                    { key: 'highRiskPush' as const, label: 'Push notifications for high-risk accounts', description: 'Notify the duty analyst when an account enters escalation.' },
                    { key: 'autoCase' as const, label: 'Automatically open a case on critical signals', description: 'Creates a draft case; never takes enforcement action.' },
                    { key: 'evidenceLock' as const, label: 'Lock evidence after attachment', description: 'Prevents removal of evidence once linked to a case.' },
                    { key: 'watermark' as const, label: 'Show demonstration data watermark', description: 'Displays a persistent marker while the backend is not connected.' },
                  ].map((setting) => (
                    <div key={setting.key} className="px-5 py-3.5">
                      <Toggle
                        checked={system[setting.key]}
                        onChange={(value) => {
                          setSystem((current) => ({ ...current, [setting.key]: value }))
                          toast({ title: `${setting.label} ${value ? 'enabled' : 'disabled'}`, description: 'Prototype setting — not applied server-side.', tone: 'info' })
                        }}
                        label={setting.label}
                        description={setting.description}
                      />
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel>
                <PanelHeader title="Retention & computation" subtitle="Record lifecycle" />
                <div className="grid gap-4 p-5 sm:grid-cols-3">
                  <Field label="Audit retention">
                    <Select defaultValue="7 years">
                      {['3 years', '5 years', '7 years', '10 years'].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Case evidence retention">
                    <Select defaultValue="7 years">
                      {['3 years', '5 years', '7 years', '10 years'].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Scoring region">
                    <Select defaultValue="EU West (demo)">
                      {['EU West (demo)', 'US East (demo)', 'APAC (demo)'].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </Panel>
            </>
          ) : null}

          {tab === 'connections' ? (
            <>
              <Panel>
                <PanelHeader
                  title="Backend connection"
                  subtitle="The existing FastAPI fraud-detection service remains the system of record"
                  action={
                    <Badge tone={API_BASE_URL ? 'emerald' : 'gold'} dot>
                      {API_BASE_URL ? 'Configured' : 'Not configured'}
                    </Badge>
                  }
                />
                <div className="p-5">
                  <dl className="divide-y divide-line border-y border-line">
                    <DetailRow label="Data source" value={DATA_SOURCE === 'demo' ? 'Demonstration dataset' : 'Connected API'} mono />
                    <DetailRow label="API base URL" value={API_BASE_URL || '—'} mono />
                    <DetailRow label="Authentication" value="Existing auth service — pending integration" />
                    <DetailRow label="Endpoint contract" value="Provisional · reconcile with backend OpenAPI" />
                  </dl>

                  <div className="mt-4">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-faint">Configure at build time</p>
                    <div className="mt-2 flex items-center gap-2 rounded-[9px] border border-line bg-ink/60 px-3 py-2.5">
                      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[10.5px] text-emerald-bright">
                        VITE_API_BASE_URL=https://your-backend.example.com
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard
                            ?.writeText('VITE_API_BASE_URL=https://your-backend.example.com')
                            .then(() => setCopied(true))
                            .catch(() => setCopied(false))
                        }}
                        className="shrink-0 text-faint transition-colors hover:text-paper"
                        aria-label="Copy environment variable"
                      >
                        {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                      </button>
                    </div>
                    <p className="mt-1.5 text-[10px] leading-4 text-faint">
                      No credentials are stored in the frontend. Session tokens are handled by the existing auth service.
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={testConnection} loading={testState === 'testing'} iconLeft={<Plug className="size-3" aria-hidden />}>
                      Test connection
                    </Button>
                    <span className="text-[10px] text-faint">
                      Calls <span className="font-mono">{API_BASE_URL || '{base}'}/api/health</span>
                    </span>
                  </div>

                  {testState === 'error' ? (
                    <div className="mt-3 flex items-start gap-2 rounded-[9px] border border-alert/30 bg-alert/[0.06] px-3 py-2.5">
                      <XCircle className="mt-0.5 size-3.5 shrink-0 text-alert-soft" aria-hidden />
                      <div>
                        <p className="text-[11px] text-alert-soft">Connection unavailable</p>
                        <p className="mt-0.5 text-[10.5px] leading-4 text-mute">{testMessage}</p>
                      </div>
                    </div>
                  ) : null}
                  {testState === 'ok' ? (
                    <div className="mt-3 flex items-center gap-2 rounded-[9px] border border-emerald/30 bg-emerald/[0.06] px-3 py-2.5">
                      <Check className="size-3.5 text-emerald-bright" aria-hidden />
                      <p className="text-[10.5px] text-mute">{testMessage}</p>
                    </div>
                  ) : null}
                </div>
              </Panel>

              <Panel>
                <PanelHeader
                  title="Endpoint map"
                  subtitle="Provisional paths to reconcile with the existing backend"
                  action={<Badge tone="gold">Pending contract</Badge>}
                />
                <ul className="divide-y divide-line">
                  {endpointList.map(([name, path]) => (
                    <li key={name} className="flex items-center gap-3 px-4 py-2.5">
                      <span className="w-28 shrink-0 text-[10.5px] text-mute">{name}</span>
                      <code className="min-w-0 flex-1 truncate font-mono text-[10px] text-paper/80">{path}</code>
                      <Badge tone="outline">Not wired</Badge>
                    </li>
                  ))}
                </ul>
                <div className="flex items-start gap-2 border-t border-line px-4 py-3">
                  <KeyRound className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
                  <p className="text-[10px] leading-4 text-mute">
                    These paths are a connection scaffold, not new backend behaviour. The original detection models,
                    tracing engine, orchestrator and database schema are unchanged and remain authoritative.
                  </p>
                </div>
              </Panel>
            </>
          ) : null}
        </div>
      </div>
    </>
  )
}
