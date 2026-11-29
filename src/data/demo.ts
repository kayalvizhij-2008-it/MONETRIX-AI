/**
 * DEMONSTRATION DATASET — not production data.
 *
 * Every screen labels these records as demonstration data. No value here is
 * presented as live bank information, and no endpoint is implied. When
 * `VITE_API_BASE_URL` is configured, the API layer (`src/lib/api.ts`) is the
 * intended source and this file becomes the empty/fallback state.
 */

export const DEMO_AS_OF = '2026-11-29T10:42:00Z'
const NOW = new Date(DEMO_AS_OF).getTime()

export const demoMeta = {
  label: 'Demonstration dataset',
  asOf: DEMO_AS_OF,
  note: 'Illustrative records for design review. Not connected to a bank or the detection backend.',
} as const

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low'

export function riskLevelOf(score: number): RiskLevel {
  if (score >= 85) return 'critical'
  if (score >= 70) return 'high'
  if (score >= 45) return 'medium'
  return 'low'
}

/* ------------------------------------------------------------------ transactions */

export type Party = {
  name: string
  account: string
  institution: string
  country: string
  countryCode: string
  segment?: string
}

export type Transaction = {
  id: string
  timestamp: string
  amount: number
  currency: 'USD'
  channel: 'Wire' | 'ACH' | 'Card' | 'UPI' | 'RTGS' | 'Crypto on-ramp'
  sender: Party
  receiver: Party
  riskScore: number
  status: 'Flagged' | 'Under review' | 'Cleared' | 'Escalated' | 'Hold proposed'
  indicators: string[]
  caseId?: string
  narration: string
}

const party = (
  name: string,
  account: string,
  institution: string,
  country: string,
  countryCode: string,
  segment?: string,
): Party => ({ name, account, institution, country, countryCode, segment })

export const transactions: Transaction[] = [
  {
    id: 'txn_9f21c4',
    timestamp: '2026-11-29T10:31:00Z',
    amount: 48_500,
    currency: 'USD',
    channel: 'Wire',
    sender: party('Northwind Logistics Pte Ltd', 'SGP-4401982301', 'Harbour Trust Bank', 'Singapore', 'SG', 'Corporate'),
    receiver: party('Cedarline Ventures LLC', 'US-8820317745', 'Meridian Federal', 'United States', 'US', 'Shell company'),
    riskScore: 94,
    status: 'Hold proposed',
    indicators: ['Round-value structuring', 'Beneficiary age < 30 days', 'Narrative mismatch', 'Layering pattern'],
    caseId: 'CASE-2291',
    narration: 'Equipment refurbishment — invoice 88341',
  },
  {
    id: 'txn_7a02be',
    timestamp: '2026-11-29T10:07:00Z',
    amount: 12_400,
    currency: 'USD',
    channel: 'ACH',
    sender: party('Rakesh Menon', 'US-9011447820', 'Meridian Federal', 'United States', 'US', 'Retail'),
    receiver: party('Bluefin Trade Co', 'US-3312990014', 'Atlas Community Bank', 'United States', 'US', 'Merchant'),
    riskScore: 81,
    status: 'Flagged',
    indicators: ['New device fingerprint', 'Velocity spike', 'Beneficiary linked to 3 closed complaints'],
    caseId: 'CASE-2287',
    narration: 'Invoice settlement',
  },
  {
    id: 'txn_31cc90',
    timestamp: '2026-11-29T09:52:00Z',
    amount: 2_150,
    currency: 'USD',
    channel: 'Card',
    sender: party('Amara Okafor', 'US-7744000912', 'Northgate Savings', 'United States', 'US', 'Retail'),
    receiver: party('Lumen Digital Goods', 'US-6612098433', 'Atlas Community Bank', 'United States', 'US', 'Merchant'),
    riskScore: 38,
    status: 'Cleared',
    indicators: ['Card-not-present', 'Known device'],
    narration: 'Software subscription',
  },
  {
    id: 'txn_5d18f7',
    timestamp: '2026-11-29T09:20:00Z',
    amount: 96_000,
    currency: 'USD',
    channel: 'RTGS',
    sender: party('Helios Commodities DMCC', 'AE-3390021187', 'Gulf Union Bank', 'United Arab Emirates', 'AE', 'Corporate'),
    receiver: party('Orion Metals Trading FZE', 'AE-3391177720', 'Gulf Union Bank', 'United Arab Emirates', 'AE', 'Corporate'),
    riskScore: 88,
    status: 'Escalated',
    indicators: ['Related-party transfer', 'High-risk jurisdiction', 'No economic rationale'],
    caseId: 'CASE-2291',
    narration: 'Commodity settlement — contract 44/19',
  },
  {
    id: 'txn_b6e441',
    timestamp: '2026-11-29T08:44:00Z',
    amount: 780,
    currency: 'USD',
    channel: 'UPI',
    sender: party('Priya Nair', 'IN-5501982231', 'Deccan Cooperative Bank', 'India', 'IN', 'Retail'),
    receiver: party('QuickCash Collections', 'IN-5501987740', 'Deccan Cooperative Bank', 'India', 'IN', 'Aggregator'),
    riskScore: 72,
    status: 'Under review',
    indicators: ['Collect-request pattern', 'Beneficiary reports spike', 'First-time payee'],
    narration: 'Collect request — order 2291',
  },
  {
    id: 'txn_2c99ab',
    timestamp: '2026-11-28T22:15:00Z',
    amount: 24_900,
    currency: 'USD',
    channel: 'Wire',
    sender: party('Cedarline Ventures LLC', 'US-8820317745', 'Meridian Federal', 'United States', 'US', 'Shell company'),
    receiver: party('Palm Grove Holdings Ltd', 'HK-7781290034', 'Victoria Harbour Bank', 'Hong Kong', 'HK', 'Shell company'),
    riskScore: 91,
    status: 'Flagged',
    indicators: ['Pass-through account', 'Same-day in-and-out', 'Layering pattern'],
    caseId: 'CASE-2291',
    narration: 'Consulting retainer',
  },
  {
    id: 'txn_88aa13',
    timestamp: '2026-11-28T19:38:00Z',
    amount: 3_600,
    currency: 'USD',
    channel: 'ACH',
    sender: party('Daniel Whitfield', 'US-6603120451', 'Atlas Community Bank', 'United States', 'US', 'Retail'),
    receiver: party('Sunrise Property Mgmt', 'US-6603129987', 'Atlas Community Bank', 'United States', 'US', 'Merchant'),
    riskScore: 12,
    status: 'Cleared',
    indicators: ['Recurring payee'],
    narration: 'Rent — November',
  },
  {
    id: 'txn_0b74de',
    timestamp: '2026-11-28T17:02:00Z',
    amount: 65_000,
    currency: 'USD',
    channel: 'Crypto on-ramp',
    sender: party('Marisol Duarte', 'BR-2211903412', 'Banco Atlântico', 'Brazil', 'BR', 'Retail'),
    receiver: party('Nexa Exchange Services', 'MT-9912004410', 'Nexa Digital Assets', 'Malta', 'MT', 'VASP'),
    riskScore: 86,
    status: 'Under review',
    indicators: ['Smurfing deposits', 'Rapid conversion', 'Sanctions screening near-match'],
    caseId: 'CASE-2289',
    narration: 'Digital asset purchase',
  },
  {
    id: 'txn_c4021f',
    timestamp: '2026-11-28T15:26:00Z',
    amount: 1_250,
    currency: 'USD',
    channel: 'Card',
    sender: party('Lena Hoffmann', 'DE-4470123899', 'Rhein Privatbank', 'Germany', 'DE', 'Retail'),
    receiver: party('Nordic Travel GmbH', 'DE-4470199221', 'Rhein Privatbank', 'Germany', 'DE', 'Merchant'),
    riskScore: 22,
    status: 'Cleared',
    indicators: ['Travel corridor', 'Known device'],
    narration: 'Airline ticket',
  },
  {
    id: 'txn_6ef307',
    timestamp: '2026-11-28T13:11:00Z',
    amount: 18_750,
    currency: 'USD',
    channel: 'Wire',
    sender: party('Palm Grove Holdings Ltd', 'HK-7781290034', 'Victoria Harbour Bank', 'Hong Kong', 'HK', 'Shell company'),
    receiver: party('Vera Cruz Importadora SA', 'MX-4418820031', 'Banco del Norte', 'Mexico', 'MX', 'Corporate'),
    riskScore: 79,
    status: 'Flagged',
    indicators: ['Beneficiary mismatch', 'Trade documentation absent', 'Rapid layering'],
    caseId: 'CASE-2291',
    narration: 'Goods — reference missing',
  },
  {
    id: 'txn_1d55c8',
    timestamp: '2026-11-28T11:47:00Z',
    amount: 540,
    currency: 'USD',
    channel: 'UPI',
    sender: party('Arjun Patel', 'IN-5501987766', 'Deccan Cooperative Bank', 'India', 'IN', 'Retail'),
    receiver: party('Metro Recharge Hub', 'IN-5501981190', 'Deccan Cooperative Bank', 'India', 'IN', 'Merchant'),
    riskScore: 31,
    status: 'Cleared',
    indicators: ['Low-value repeat'],
    narration: 'Utility recharge',
  },
  {
    id: 'txn_a8f192',
    timestamp: '2026-11-27T23:58:00Z',
    amount: 7_300,
    currency: 'USD',
    channel: 'ACH',
    sender: party('Bluefin Trade Co', 'US-3312990014', 'Atlas Community Bank', 'United States', 'US', 'Merchant'),
    receiver: party('Cedarline Ventures LLC', 'US-8820317745', 'Meridian Federal', 'United States', 'US', 'Shell company'),
    riskScore: 83,
    status: 'Escalated',
    indicators: ['Mule account link', 'Returned transfer', 'Shared device with 4 accounts'],
    caseId: 'CASE-2287',
    narration: 'Vendor refund',
  },
  {
    id: 'txn_f17c03',
    timestamp: '2026-11-27T20:12:00Z',
    amount: 4_980,
    currency: 'USD',
    channel: 'Card',
    sender: party('Noah Bergström', 'SE-2201994410', 'Nordkap Bank', 'Sweden', 'SE', 'Retail'),
    receiver: party('Aurora Electronics AB', 'SE-2201998871', 'Nordkap Bank', 'Sweden', 'SE', 'Merchant'),
    riskScore: 18,
    status: 'Cleared',
    indicators: ['Merchant category: electronics'],
    narration: 'Laptop purchase',
  },
  {
    id: 'txn_43be9d',
    timestamp: '2026-11-27T16:35:00Z',
    amount: 33_200,
    currency: 'USD',
    channel: 'Wire',
    sender: party('Vera Cruz Importadora SA', 'MX-4418820031', 'Banco del Norte', 'Mexico', 'MX', 'Corporate'),
    receiver: party('Silverline Consulting Ltd', 'GB-2201773344', 'Thames Commercial Bank', 'United Kingdom', 'GB', 'Shell company'),
    riskScore: 76,
    status: 'Under review',
    indicators: ['Newly formed beneficiary', 'Advisory fee without contract', 'Cross-border layering'],
    caseId: 'CASE-2288',
    narration: 'Advisory services Q4',
  },
]

/* ------------------------------------------------------------------ mule accounts */

export type BehaviourSignal = { label: string; weight: number; detail: string }

export type MuleAccount = {
  id: string
  holder: string
  account: string
  institution: string
  region: string
  riskScore: number
  status: 'Monitoring' | 'Escalated' | 'Cleared'
  openedDaysAgo: number
  inbound90d: number
  outbound90d: number
  velocity: string
  lastActivity: string
  signals: BehaviourSignal[]
  linkedAccounts: string[]
  cases: string[]
}

export const muleAccounts: MuleAccount[] = [
  {
    id: 'acct_m01',
    holder: 'Cedarline Ventures LLC',
    account: 'US-8820317745',
    institution: 'Meridian Federal',
    region: 'North America',
    riskScore: 94,
    status: 'Escalated',
    openedDaysAgo: 26,
    inbound90d: 412_800,
    outbound90d: 408_100,
    velocity: '11 transfers in 46 min',
    lastActivity: '2026-11-29T10:31:00Z',
    signals: [
      { label: 'Pass-through behaviour', weight: 32, detail: '96% of inbound value leaves within 24 hours across 14 transfers.' },
      { label: 'Account age', weight: 18, detail: 'Opened 26 days ago; volume exceeds peer cohort by 34×.' },
      { label: 'Shared device fingerprint', weight: 22, detail: 'Same device used to access 4 unrelated accounts.' },
      { label: 'Beneficiary concentration', weight: 14, detail: '78% of outbound value routed to one Hong Kong entity.' },
      { label: 'Narrative mismatch', weight: 8, detail: 'Invoice references repeat across unrelated counterparties.' },
    ],
    linkedAccounts: ['acct_m02', 'acct_m03', 'acct_m05'],
    cases: ['CASE-2291', 'CASE-2287'],
  },
  {
    id: 'acct_m02',
    holder: 'Palm Grove Holdings Ltd',
    account: 'HK-7781290034',
    institution: 'Victoria Harbour Bank',
    region: 'East Asia',
    riskScore: 89,
    status: 'Escalated',
    openedDaysAgo: 61,
    inbound90d: 268_400,
    outbound90d: 261_900,
    velocity: '7 transfers in 3 h',
    lastActivity: '2026-11-28T22:15:00Z',
    signals: [
      { label: 'Layering chain', weight: 30, detail: 'Sits at hop 2 of a four-hop chain ending in a VASP deposit.' },
      { label: 'Jurisdiction risk', weight: 21, detail: 'Registered in a jurisdiction with limited beneficial-ownership disclosure.' },
      { label: 'Round-value transfers', weight: 17, detail: '82% of credits are exact multiples of 5,000.' },
      { label: 'Counterparty overlap', weight: 12, detail: 'Shares counterparties with two confirmed mule cases.' },
    ],
    linkedAccounts: ['acct_m01', 'acct_m03', 'acct_m04'],
    cases: ['CASE-2291'],
  },
  {
    id: 'acct_m03',
    holder: 'Silverline Consulting Ltd',
    account: 'GB-2201773344',
    institution: 'Thames Commercial Bank',
    region: 'Europe',
    riskScore: 78,
    status: 'Monitoring',
    openedDaysAgo: 113,
    inbound90d: 96_500,
    outbound90d: 94_200,
    velocity: '3 transfers in 12 h',
    lastActivity: '2026-11-27T16:35:00Z',
    signals: [
      { label: 'Dormant-then-active', weight: 24, detail: 'No activity for 74 days, then 6 transfers within 48 hours.' },
      { label: 'Service-fee pattern', weight: 19, detail: 'Repeated advisory fees with no supporting contract uploaded.' },
      { label: 'Beneficiary novelty', weight: 15, detail: 'Every counterparty is new within the last 30 days.' },
    ],
    linkedAccounts: ['acct_m02', 'acct_m05'],
    cases: ['CASE-2288'],
  },
  {
    id: 'acct_m04',
    holder: 'Nexa Exchange Services',
    account: 'MT-9912004410',
    institution: 'Nexa Digital Assets',
    region: 'Europe',
    riskScore: 71,
    status: 'Monitoring',
    openedDaysAgo: 402,
    inbound90d: 1_204_000,
    outbound90d: 1_188_000,
    velocity: '212 deposits / day',
    lastActivity: '2026-11-28T17:02:00Z',
    signals: [
      { label: 'Smurfing deposits', weight: 26, detail: '38 deposits just below the reporting threshold in 6 hours.' },
      { label: 'Sanctions near-match', weight: 20, detail: 'Beneficiary name is a 91% match to a screened entity (unconfirmed).' },
      { label: 'High-velocity cash-out', weight: 16, detail: 'Median hold time between deposit and withdrawal is 4 minutes.' },
    ],
    linkedAccounts: ['acct_m02'],
    cases: ['CASE-2289'],
  },
  {
    id: 'acct_m05',
    holder: 'QuickCash Collections',
    account: 'IN-5501987740',
    institution: 'Deccan Cooperative Bank',
    region: 'South Asia',
    riskScore: 66,
    status: 'Monitoring',
    openedDaysAgo: 208,
    inbound90d: 58_900,
    outbound90d: 57_400,
    velocity: '46 collect requests / h',
    lastActivity: '2026-11-29T08:44:00Z',
    signals: [
      { label: 'Complaint correlation', weight: 28, detail: 'Linked to 5 victim complaints in the last 14 days.' },
      { label: 'Collect-request abuse', weight: 21, detail: 'High volume of low-value collect requests with rapid retries.' },
      { label: 'Merchant descriptor mismatch', weight: 11, detail: 'Descriptor differs from registered business name.' },
    ],
    linkedAccounts: ['acct_m01', 'acct_m03'],
    cases: ['CASE-2286'],
  },
  {
    id: 'acct_m06',
    holder: 'Bluefin Trade Co',
    account: 'US-3312990014',
    institution: 'Atlas Community Bank',
    region: 'North America',
    riskScore: 58,
    status: 'Monitoring',
    openedDaysAgo: 340,
    inbound90d: 142_300,
    outbound90d: 139_800,
    velocity: '5 transfers in 2 h',
    lastActivity: '2026-11-29T10:07:00Z',
    signals: [
      { label: 'Refund-and-return loop', weight: 22, detail: 'Three transfers returned within 20 minutes over seven days.' },
      { label: 'Device sharing', weight: 18, detail: 'Login fingerprint shared with one escalated account.' },
    ],
    linkedAccounts: ['acct_m01'],
    cases: ['CASE-2287'],
  },
  {
    id: 'acct_m07',
    holder: 'Orion Metals Trading FZE',
    account: 'AE-3391177720',
    institution: 'Gulf Union Bank',
    region: 'Middle East',
    riskScore: 52,
    status: 'Monitoring',
    openedDaysAgo: 511,
    inbound90d: 880_000,
    outbound90d: 872_400,
    velocity: '2 large transfers / week',
    lastActivity: '2026-11-29T09:20:00Z',
    signals: [
      { label: 'Round-value trade settlement', weight: 20, detail: 'Settlements cluster at 96,000 with no freight or duty evidence.' },
      { label: 'Related-party transfer', weight: 17, detail: 'Counterparty shares two directors with the sender.' },
      { label: 'High-risk corridor', weight: 15, detail: '80% of flow moves through a corridor under enhanced monitoring.' },
    ],
    linkedAccounts: ['acct_m04'],
    cases: ['CASE-2291'],
  },
  {
    id: 'acct_m08',
    holder: 'Vera Cruz Importadora SA',
    account: 'MX-4418820031',
    institution: 'Banco del Norte',
    region: 'Latin America',
    riskScore: 47,
    status: 'Cleared',
    openedDaysAgo: 902,
    inbound90d: 322_700,
    outbound90d: 318_200,
    velocity: '9 transfers / month',
    lastActivity: '2026-11-27T16:35:00Z',
    signals: [
      { label: 'Trade documentation gap', weight: 18, detail: 'Two of nine shipments lack customs evidence.' },
      { label: 'Counterparty concentration', weight: 12, detail: 'One supplier accounts for 61% of outbound value.' },
    ],
    linkedAccounts: [],
    cases: [],
  },
]

/* ------------------------------------------------------------------ alerts */

export type Alert = {
  id: string
  severity: RiskLevel
  title: string
  detail: string
  timestamp: string
  entity: string
  transactionId?: string
  acknowledged: boolean
}

export const alerts: Alert[] = [
  {
    id: 'alr_7712',
    severity: 'critical',
    title: 'Layering chain detected',
    detail: 'Four-hop flow from Singapore to a Maltese VASP exceeded the 24-hour pass-through threshold.',
    timestamp: '2026-11-29T10:32:00Z',
    entity: 'Cedarline Ventures LLC',
    transactionId: 'txn_9f21c4',
    acknowledged: false,
  },
  {
    id: 'alr_7709',
    severity: 'high',
    title: 'Structuring pattern · 38 deposits',
    detail: 'Deposits between 9,400 and 9,900 in a six-hour window, all from the same device.',
    timestamp: '2026-11-29T09:58:00Z',
    entity: 'Marisol Duarte',
    transactionId: 'txn_0b74de',
    acknowledged: false,
  },
  {
    id: 'alr_7704',
    severity: 'high',
    title: 'Beneficiary shared by 3 closed complaints',
    detail: 'Bluefin Trade Co appears as beneficiary in three complaints closed in the last 30 days.',
    timestamp: '2026-11-29T09:26:00Z',
    entity: 'Bluefin Trade Co',
    transactionId: 'txn_7a02be',
    acknowledged: false,
  },
  {
    id: 'alr_7698',
    severity: 'medium',
    title: 'Account woke after 74 dormant days',
    detail: 'Six transfers above 15,000 posted within 48 hours of a 74-day dormancy period.',
    timestamp: '2026-11-29T08:14:00Z',
    entity: 'Silverline Consulting Ltd',
    transactionId: 'txn_43be9d',
    acknowledged: true,
  },
  {
    id: 'alr_7690',
    severity: 'medium',
    title: 'Sanctions screening near-match',
    detail: '91% name similarity against a screened entity. Manual adjudication required.',
    timestamp: '2026-11-28T17:10:00Z',
    entity: 'Nexa Exchange Services',
    acknowledged: true,
  },
  {
    id: 'alr_7681',
    severity: 'low',
    title: 'Unusual travel corridor',
    detail: 'Card spend in a new country consistent with a previously declared travel plan.',
    timestamp: '2026-11-28T15:31:00Z',
    entity: 'Lena Hoffmann',
    acknowledged: true,
  },
]

/* ------------------------------------------------------------------ investigations */

export type TimelineEvent = {
  id: string
  at: string
  actor: string
  kind: 'system' | 'analyst' | 'approval' | 'evidence' | 'status'
  title: string
  detail: string
}

export type EvidenceItem = {
  id: string
  ref: string
  kind: 'Transaction' | 'Account' | 'Graph snapshot' | 'Document' | 'Complaint'
  detail: string
  addedAt: string
}

export type CaseNote = { id: string; author: string; at: string; text: string }

export type Investigation = {
  id: string
  title: string
  status: 'New' | 'In review' | 'Awaiting approval' | 'Closed'
  priority: 'P1' | 'P2' | 'P3'
  openedAt: string
  lead: string
  riskScore: number
  amountAtRisk: number
  summary: string
  linkedAccounts: string[]
  transactions: string[]
  timeline: TimelineEvent[]
  evidence: EvidenceItem[]
  notes: CaseNote[]
}

export const investigations: Investigation[] = [
  {
    id: 'CASE-2291',
    title: 'Cross-border layering network · Cedarline cluster',
    status: 'Awaiting approval',
    priority: 'P1',
    openedAt: '2026-11-24T08:12:00Z',
    lead: 'A. Raman',
    riskScore: 94,
    amountAtRisk: 412_800,
    summary:
      'Funds enter through a Singapore logistics entity, pass through a 26-day-old US shell company and exit to a Hong Kong holdco and a Maltese VASP. Pass-through ratio is 96% with median hold time under 40 minutes.',
    linkedAccounts: ['acct_m01', 'acct_m02', 'acct_m04', 'acct_m07'],
    transactions: ['txn_9f21c4', 'txn_5d18f7', 'txn_2c99ab', 'txn_6ef307'],
    timeline: [
      { id: 'ev_1', at: '2026-11-24T08:12:00Z', actor: 'Detection orchestrator', kind: 'system', title: 'Case opened from layering alert', detail: 'Four-hop chain crossed the 0.82 confidence threshold.' },
      { id: 'ev_2', at: '2026-11-24T09:40:00Z', actor: 'A. Raman', kind: 'analyst', title: 'Assigned as lead investigator', detail: 'Priority raised to P1 after beneficiary review.' },
      { id: 'ev_3', at: '2026-11-25T11:05:00Z', actor: 'A. Raman', kind: 'evidence', title: 'Graph snapshot attached', detail: '32-node trace captured at hop depth 4.' },
      { id: 'ev_4', at: '2026-11-27T15:22:00Z', actor: 'A. Raman', kind: 'analyst', title: 'Linked account added', detail: 'Orion Metals identified as a related-party node.' },
      { id: 'ev_5', at: '2026-11-28T10:18:00Z', actor: 'Compliance queue', kind: 'approval', title: 'Temporary hold proposed', detail: 'Action routed to the duty compliance officer.' },
      { id: 'ev_6', at: '2026-11-29T10:31:00Z', actor: 'Detection orchestrator', kind: 'system', title: 'New transfer matched the pattern', detail: '48,500 wire from Northwind Logistics flagged on arrival.' },
    ],
    evidence: [
      { id: 'evd_1', ref: 'txn_9f21c4', kind: 'Transaction', detail: '48,500 wire · risk 94 · hold proposed', addedAt: '2026-11-29T10:32:00Z' },
      { id: 'evd_2', ref: 'GRAPH-8841', kind: 'Graph snapshot', detail: 'Trace depth 4 · 32 nodes · 41 edges', addedAt: '2026-11-25T11:05:00Z' },
      { id: 'evd_3', ref: 'acct_m01', kind: 'Account', detail: 'Cedarline Ventures · pass-through 96%', addedAt: '2026-11-24T10:02:00Z' },
      { id: 'evd_4', ref: 'DOC-2291-3', kind: 'Document', detail: 'Beneficial ownership declaration (unsigned)', addedAt: '2026-11-26T16:44:00Z' },
    ],
    notes: [
      { id: 'nt_1', author: 'A. Raman', at: '2026-11-25T11:12:00Z', text: 'Ownership declaration is unsigned and the registered address matches three other entities. Recommending a temporary hold while we corroborate.' },
      { id: 'nt_2', author: 'M. Osei', at: '2026-11-28T12:30:00Z', text: 'VASP counterparty has a pending sanctions near-match from yesterday. Keep the case at P1.' },
    ],
  },
  {
    id: 'CASE-2290',
    title: 'APP fraud proceeds · multi-victim collection account',
    status: 'In review',
    priority: 'P1',
    openedAt: '2026-11-26T14:05:00Z',
    lead: 'M. Osei',
    riskScore: 87,
    amountAtRisk: 96_400,
    summary:
      'Five complaints filed within 14 days name the same beneficiary. Collect requests are issued in small amounts and swept to a second account within minutes.',
    linkedAccounts: ['acct_m05', 'acct_m06'],
    transactions: ['txn_b6e441', 'txn_a8f192'],
    timeline: [
      { id: 'ev_1', at: '2026-11-26T14:05:00Z', actor: 'Complaint intake', kind: 'system', title: 'Complaint cluster linked', detail: 'Five complaints matched on beneficiary account.' },
      { id: 'ev_2', at: '2026-11-27T08:30:00Z', actor: 'M. Osei', kind: 'analyst', title: 'Victim statements collected', detail: 'Three of five statements corroborate the same payment page.' },
      { id: 'ev_3', at: '2026-11-28T09:15:00Z', actor: 'M. Osei', kind: 'evidence', title: 'Sweep pattern attached', detail: 'Median sweep delay 4 minutes across 11 transfers.' },
    ],
    evidence: [
      { id: 'evd_1', ref: 'CMP-1042', kind: 'Complaint', detail: 'Victim report · 12,400 · approved', addedAt: '2026-11-26T14:05:00Z' },
      { id: 'evd_2', ref: 'acct_m05', kind: 'Account', detail: 'QuickCash Collections · 46 requests/hour', addedAt: '2026-11-27T08:35:00Z' },
    ],
    notes: [
      { id: 'nt_1', author: 'M. Osei', at: '2026-11-28T09:20:00Z', text: 'Evidence supports a restriction request, but recovery is not guaranteed. Flagging this in the victim communication.' },
    ],
  },
  {
    id: 'CASE-2289',
    title: 'Structured cash-in to digital asset exchange',
    status: 'New',
    priority: 'P2',
    openedAt: '2026-11-29T09:58:00Z',
    lead: 'Unassigned',
    riskScore: 86,
    amountAtRisk: 65_000,
    summary:
      '38 deposits below the reporting threshold converted to digital assets within minutes. Sanctions screening returned a 91% name near-match.',
    linkedAccounts: ['acct_m04'],
    transactions: ['txn_0b74de'],
    timeline: [
      { id: 'ev_1', at: '2026-11-29T09:58:00Z', actor: 'Detection orchestrator', kind: 'system', title: 'Structuring alert escalated', detail: 'Velocity and threshold-avoidance signals co-occurred.' },
    ],
    evidence: [
      { id: 'evd_1', ref: 'txn_0b74de', kind: 'Transaction', detail: '65,000 to VASP · risk 86', addedAt: '2026-11-29T09:58:00Z' },
    ],
    notes: [],
  },
  {
    id: 'CASE-2288',
    title: 'Dormant company reactivated for advisory flows',
    status: 'In review',
    priority: 'P2',
    openedAt: '2026-11-22T10:20:00Z',
    lead: 'J. Halvorsen',
    riskScore: 76,
    amountAtRisk: 33_200,
    summary:
      'A UK consultancy with no activity for 74 days began receiving advisory fees from a Mexican importer, then forwarded 92% to a newly opened beneficiary.',
    linkedAccounts: ['acct_m03', 'acct_m08'],
    transactions: ['txn_43be9d'],
    timeline: [
      { id: 'ev_1', at: '2026-11-22T10:20:00Z', actor: 'Detection orchestrator', kind: 'system', title: 'Dormancy change detected', detail: 'Six transfers within 48 hours after 74 quiet days.' },
      { id: 'ev_2', at: '2026-11-23T13:02:00Z', actor: 'J. Halvorsen', kind: 'analyst', title: 'Documentation requested', detail: 'Advisory contract and invoices requested from relationship manager.' },
    ],
    evidence: [
      { id: 'evd_1', ref: 'txn_43be9d', kind: 'Transaction', detail: '33,200 advisory fee · risk 76', addedAt: '2026-11-22T10:22:00Z' },
    ],
    notes: [],
  },
  {
    id: 'CASE-2286',
    title: 'Collect-request abuse · QuickCash retry pattern',
    status: 'Closed',
    priority: 'P3',
    openedAt: '2026-11-12T07:44:00Z',
    lead: 'M. Osei',
    riskScore: 44,
    amountAtRisk: 8_200,
    summary:
      'Repeated collect requests to a small victim set were traced to a merchant integration issue. No fraud confirmed; monitoring retained.',
    linkedAccounts: ['acct_m05'],
    transactions: ['txn_b6e441'],
    timeline: [
      { id: 'ev_1', at: '2026-11-12T07:44:00Z', actor: 'Detection orchestrator', kind: 'system', title: 'Case opened', detail: 'Collect-request retry rate 31× peer median.' },
      { id: 'ev_2', at: '2026-11-18T16:10:00Z', actor: 'M. Osei', kind: 'analyst', title: 'Root cause identified', detail: 'Merchant retry configuration, not malicious activity.' },
      { id: 'ev_3', at: '2026-11-19T09:00:00Z', actor: 'M. Osei', kind: 'status', title: 'Case closed', detail: 'Merchant notified; monitoring retained for 90 days.' },
    ],
    evidence: [],
    notes: [
      { id: 'nt_1', author: 'M. Osei', at: '2026-11-19T09:01:00Z', text: 'Closed with no enforcement action. Account stays in the radar cohort.' },
    ],
  },
]

/* ------------------------------------------------------------------ complaints */

export type Complaint = {
  id: string
  ref: string
  filedAt: string
  status: 'Submitted' | 'Acknowledgement sent' | 'Under review' | 'Investigation linked' | 'Action proposed' | 'Closed'
  category: 'Authorised push payment' | 'Card fraud' | 'Collect-request abuse' | 'Investment scam' | 'Account takeover'
  channel: 'Mobile app' | 'Web form' | 'Branch' | 'Phone'
  victim: {
    name: string
    contact: string
    city: string
    account: string
    institution: string
  }
  payment: {
    amount: number
    method: string
    fromAccount: string
    beneficiary: string
    beneficiaryAccount: string
    bank: string
    transactionRef: string
  }
  description: string
  linkedCase?: string
  history: Array<{ at: string; actor: string; title: string; detail: string }>
}

export const complaints: Complaint[] = [
  {
    id: 'cmp_1042',
    ref: 'CMP-1042',
    filedAt: '2026-11-29T09:12:00Z',
    status: 'Investigation linked',
    category: 'Authorised push payment',
    channel: 'Mobile app',
    victim: {
      name: 'Rakesh Menon',
      contact: 'r.menon@example.com',
      city: 'Austin, TX',
      account: 'US-9011447820',
      institution: 'Meridian Federal',
    },
    payment: {
      amount: 12_400,
      method: 'ACH transfer',
      fromAccount: 'US-9011447820',
      beneficiary: 'Bluefin Trade Co',
      beneficiaryAccount: 'US-3312990014',
      bank: 'Atlas Community Bank',
      transactionRef: 'TXN-7A02BE',
    },
    description:
      'I was told my account was compromised and instructed to move funds to a "safe account". The transfer cleared before I called the bank.',
    linkedCase: 'CASE-2287',
    history: [
      { at: '2026-11-29T09:12:00Z', actor: 'Victim', title: 'Complaint submitted', detail: 'Filed in the mobile app with payment reference.' },
      { at: '2026-11-29T09:14:00Z', actor: 'Intake automation', title: 'Acknowledgement sent', detail: 'Reference CMP-1042 issued to the victim.' },
      { at: '2026-11-29T09:31:00Z', actor: 'A. Raman', title: 'Linked to open investigation', detail: 'Beneficiary matched CASE-2287 and two prior complaints.' },
    ],
  },
  {
    id: 'cmp_1041',
    ref: 'CMP-1041',
    filedAt: '2026-11-28T18:40:00Z',
    status: 'Under review',
    category: 'Card fraud',
    channel: 'Web form',
    victim: {
      name: 'Lena Hoffmann',
      contact: 'l.hoffmann@example.com',
      city: 'Hamburg',
      account: 'DE-4470123899',
      institution: 'Rhein Privatbank',
    },
    payment: {
      amount: 1_250,
      method: 'Card-not-present',
      fromAccount: 'DE-4470123899',
      beneficiary: 'Nordic Travel GmbH',
      beneficiaryAccount: 'DE-4470199221',
      bank: 'Rhein Privatbank',
      transactionRef: 'TXN-C4021F',
    },
    description: 'Two airline tickets I did not book appeared on my statement. My card was still in my wallet.',
    history: [
      { at: '2026-11-28T18:40:00Z', actor: 'Victim', title: 'Complaint submitted', detail: 'Filed via web form.' },
      { at: '2026-11-28T18:41:00Z', actor: 'Intake automation', title: 'Acknowledgement sent', detail: 'Reference CMP-1041 issued.' },
      { at: '2026-11-29T08:02:00Z', actor: 'J. Halvorsen', title: 'Under review', detail: 'Requested device and authorisation logs from the issuer.' },
    ],
  },
  {
    id: 'cmp_1039',
    ref: 'CMP-1039',
    filedAt: '2026-11-27T11:05:00Z',
    status: 'Action proposed',
    category: 'Collect-request abuse',
    channel: 'Phone',
    victim: {
      name: 'Priya Nair',
      contact: 'p.nair@example.com',
      city: 'Bengaluru',
      account: 'IN-5501982231',
      institution: 'Deccan Cooperative Bank',
    },
    payment: {
      amount: 780,
      method: 'UPI collect request',
      fromAccount: 'IN-5501982231',
      beneficiary: 'QuickCash Collections',
      beneficiaryAccount: 'IN-5501987740',
      bank: 'Deccan Cooperative Bank',
      transactionRef: 'TXN-B6E441',
    },
    description: 'I received repeated collect requests for an order I never placed. One was approved by mistake.',
    linkedCase: 'CASE-2290',
    history: [
      { at: '2026-11-27T11:05:00Z', actor: 'Agent · K. Iyer', title: 'Complaint captured by phone', detail: 'Transcript attached.' },
      { at: '2026-11-27T14:20:00Z', actor: 'M. Osei', title: 'Linked to investigation', detail: 'Beneficiary matched four other complaints.' },
      { at: '2026-11-28T09:10:00Z', actor: 'M. Osei', title: 'Restriction request proposed', detail: 'Routed for officer approval. No account has been frozen.' },
    ],
  },
  {
    id: 'cmp_1036',
    ref: 'CMP-1036',
    filedAt: '2026-11-24T16:32:00Z',
    status: 'Closed',
    category: 'Investment scam',
    channel: 'Branch',
    victim: {
      name: 'Daniel Whitfield',
      contact: 'd.whitfield@example.com',
      city: 'Manchester',
      account: 'US-6603120451',
      institution: 'Atlas Community Bank',
    },
    payment: {
      amount: 33_200,
      method: 'Wire transfer',
      fromAccount: 'US-6603120451',
      beneficiary: 'Silverline Consulting Ltd',
      beneficiaryAccount: 'GB-2201773344',
      bank: 'Thames Commercial Bank',
      transactionRef: 'TXN-43BE9D',
    },
    description: 'I paid an advisory fee after being shown guaranteed returns. I have not received any documentation.',
    linkedCase: 'CASE-2288',
    history: [
      { at: '2026-11-24T16:32:00Z', actor: 'Branch · S. Ali', title: 'Complaint captured', detail: 'Documents scanned at branch.' },
      { at: '2026-11-25T10:00:00Z', actor: 'J. Halvorsen', title: 'Under review', detail: 'Beneficiary account reviewed in CASE-2288.' },
      { at: '2026-11-26T15:45:00Z', actor: 'J. Halvorsen', title: 'Case closed', detail: 'Outcome letter issued; no recovery guaranteed.' },
    ],
  },
  {
    id: 'cmp_1031',
    ref: 'CMP-1031',
    filedAt: '2026-11-20T08:15:00Z',
    status: 'Closed',
    category: 'Account takeover',
    channel: 'Web form',
    victim: {
      name: 'Amara Okafor',
      contact: 'a.okafor@example.com',
      city: 'Lagos',
      account: 'US-7744000912',
      institution: 'Northgate Savings',
    },
    payment: {
      amount: 2_150,
      method: 'Card payment',
      fromAccount: 'US-7744000912',
      beneficiary: 'Lumen Digital Goods',
      beneficiaryAccount: 'US-6612098433',
      bank: 'Atlas Community Bank',
      transactionRef: 'TXN-31CC90',
    },
    description: 'Someone changed my password and made a purchase. I regained access the same day.',
    history: [
      { at: '2026-11-20T08:15:00Z', actor: 'Victim', title: 'Complaint submitted', detail: 'Filed via web form.' },
      { at: '2026-11-20T12:30:00Z', actor: 'J. Halvorsen', title: 'Investigation linked', detail: 'Device matched known customer device; card present.' },
      { at: '2026-11-21T09:00:00Z', actor: 'J. Halvorsen', title: 'Closed — no fraud', detail: 'Purchase corroborated with the customer.' },
    ],
  },
]

/* ------------------------------------------------------------------ proposed actions */

export type ProposedAction = {
  id: string
  type:
    | 'Temporary hold'
    | 'Restriction request'
    | 'Enhanced monitoring'
    | 'Escalate to law enforcement'
    | 'Beneficiary freeze request'
  targetHolder: string
  targetAccount: string
  caseId: string
  amount: number
  proposedAt: string
  status: 'Awaiting approval' | 'Approved' | 'Rejected' | 'Evidence insufficient'
  proposedBy: string
  reviewedBy?: string
  reviewedAt?: string
  reviewNote?: string
  holdUntil?: string
  rationale: string
  slaHours: number
}

export const proposedActions: ProposedAction[] = [
  {
    id: 'act_5012',
    type: 'Temporary hold',
    targetHolder: 'Cedarline Ventures LLC',
    targetAccount: 'US-8820317745',
    caseId: 'CASE-2291',
    amount: 48_500,
    proposedAt: '2026-11-29T10:34:00Z',
    status: 'Awaiting approval',
    proposedBy: 'A. Raman',
    rationale:
      'Pass-through ratio of 96% plus an unsigned beneficial-ownership declaration. A 24-hour hold lets compliance corroborate before funds leave the corridor.',
    slaHours: 4,
  },
  {
    id: 'act_5009',
    type: 'Restriction request',
    targetHolder: 'QuickCash Collections',
    targetAccount: 'IN-5501987740',
    caseId: 'CASE-2290',
    amount: 8_200,
    proposedAt: '2026-11-28T09:10:00Z',
    status: 'Awaiting approval',
    proposedBy: 'M. Osei',
    rationale:
      'Five corroborating victim statements and a four-minute median sweep delay. Restriction request must be issued to the beneficiary bank; MONETRIX does not restrict accounts directly.',
    slaHours: 8,
  },
  {
    id: 'act_5004',
    type: 'Enhanced monitoring',
    targetHolder: 'Vera Cruz Importadora SA',
    targetAccount: 'MX-4418820031',
    caseId: 'CASE-2288',
    amount: 33_200,
    proposedAt: '2026-11-27T14:00:00Z',
    status: 'Approved',
    proposedBy: 'J. Halvorsen',
    reviewedBy: 'S. Almeida · Compliance',
    reviewedAt: '2026-11-27T16:22:00Z',
    reviewNote: 'Approved at standard review. Monitoring only, no customer impact.',
    rationale: 'Two shipments without customs evidence. Monitoring for 90 days is proportionate to risk.',
    slaHours: 24,
  },
  {
    id: 'act_4998',
    type: 'Beneficiary freeze request',
    targetHolder: 'Bluefin Trade Co',
    targetAccount: 'US-3312990014',
    caseId: 'CASE-2287',
    amount: 7_300,
    proposedAt: '2026-11-26T11:20:00Z',
    status: 'Rejected',
    proposedBy: 'A. Raman',
    reviewedBy: 'S. Almeida · Compliance',
    reviewedAt: '2026-11-26T15:05:00Z',
    reviewNote: 'Evidence of mule behaviour is suggestive but not conclusive. Escalate after obtaining the issuer’s device logs.',
    rationale: 'Three returned transfers and a shared device fingerprint with an escalated account.',
    slaHours: 8,
  },
  {
    id: 'act_4991',
    type: 'Escalate to law enforcement',
    targetHolder: 'Nexa Exchange Services',
    targetAccount: 'MT-9912004410',
    caseId: 'CASE-2289',
    amount: 65_000,
    proposedAt: '2026-11-25T09:00:00Z',
    status: 'Evidence insufficient',
    proposedBy: 'M. Osei',
    reviewedBy: 'S. Almeida · Compliance',
    reviewedAt: '2026-11-25T13:40:00Z',
    reviewNote: 'Sanctions near-match is unconfirmed; re-run adjudication before referral.',
    rationale: 'Threshold-avoidance deposits with near-instant conversion to digital assets.',
    slaHours: 12,
  },
  {
    id: 'act_4980',
    type: 'Temporary hold',
    targetHolder: 'Orion Metals Trading FZE',
    targetAccount: 'AE-3391177720',
    caseId: 'CASE-2291',
    amount: 96_000,
    proposedAt: '2026-11-24T18:30:00Z',
    status: 'Approved',
    proposedBy: 'A. Raman',
    reviewedBy: 'S. Almeida · Compliance',
    reviewedAt: '2026-11-24T20:10:00Z',
    reviewNote: 'Approved. Hold window ends 2026-11-30T20:00Z unless extended by the officer.',
    holdUntil: '2026-11-30T20:00:00Z',
    rationale: 'Related-party settlement with no freight or duty evidence, routed through an enhanced-monitoring corridor.',
    slaHours: 4,
  },
]

/* ------------------------------------------------------------------ audit */

export type AuditEvent = {
  id: string
  at: string
  actor: string
  role: string
  action: string
  entity: string
  entityType: 'Transaction' | 'Investigation' | 'Account' | 'Complaint' | 'Action' | 'Session'
  ip: string
  hash: string
  prevHash: string
  detail: string
}

export const auditEvents: AuditEvent[] = [
  {
    id: 'aud_90211',
    at: '2026-11-29T10:34:12Z',
    actor: 'A. Raman',
    role: 'Fraud analyst',
    action: 'action.proposed',
    entity: 'ACT-5012',
    entityType: 'Action',
    ip: '10.42.18.6',
    hash: '9c41f0a7be82d31a5f0c7d4419aa82be',
    prevHash: '4d2a8b7c90fe1a62c4b8d5612f7e0a93',
    detail: 'Proposed a 24-hour temporary hold on Cedarline Ventures LLC for CASE-2291.',
  },
  {
    id: 'aud_90209',
    at: '2026-11-29T10:31:47Z',
    actor: 'Detection orchestrator',
    role: 'Service account',
    action: 'transaction.flagged',
    entity: 'TXN-9F21C4',
    entityType: 'Transaction',
    ip: '10.0.3.19',
    hash: '4d2a8b7c90fe1a62c4b8d5612f7e0a93',
    prevHash: 'e81c7b4220a9d6f3b15c8e77420aa19c',
    detail: 'Risk score 94 assigned. Rule set: layering-v4, beneficiary-age, narrative-match.',
  },
  {
    id: 'aud_90206',
    at: '2026-11-29T09:31:20Z',
    actor: 'A. Raman',
    role: 'Fraud analyst',
    action: 'complaint.linked',
    entity: 'CMP-1042',
    entityType: 'Complaint',
    ip: '10.42.18.6',
    hash: 'e81c7b4220a9d6f3b15c8e77420aa19c',
    prevHash: '77ab90c4e12d5f6083b1c4a920de7712',
    detail: 'Linked complaint CMP-1042 to CASE-2287 after beneficiary match.',
  },
  {
    id: 'aud_90198',
    at: '2026-11-28T15:05:44Z',
    actor: 'S. Almeida',
    role: 'Compliance officer',
    action: 'action.rejected',
    entity: 'ACT-4998',
    entityType: 'Action',
    ip: '10.42.9.14',
    hash: '77ab90c4e12d5f6083b1c4a920de7712',
    prevHash: '1f6cd3049ab8e72d5c0a41b6e9d28301',
    detail: 'Rejected beneficiary freeze request. Reason recorded on the action record.',
  },
  {
    id: 'aud_90190',
    at: '2026-11-27T16:22:10Z',
    actor: 'S. Almeida',
    role: 'Compliance officer',
    action: 'action.approved',
    entity: 'ACT-5004',
    entityType: 'Action',
    ip: '10.42.9.14',
    hash: '1f6cd3049ab8e72d5c0a41b6e9d28301',
    prevHash: 'c73e90ab4d1268f5a0b8e41d7c529b60',
    detail: 'Approved enhanced monitoring for Vera Cruz Importadora SA.',
  },
  {
    id: 'aud_90173',
    at: '2026-11-26T11:02:00Z',
    actor: 'M. Osei',
    role: 'Fraud analyst',
    action: 'case.note_added',
    entity: 'CASE-2290',
    entityType: 'Investigation',
    ip: '10.42.21.33',
    hash: 'c73e90ab4d1268f5a0b8e41d7c529b60',
    prevHash: 'b0e4d1a67c93f2058d1ae4c7b9062f48',
    detail: 'Added an investigator note to CASE-2290.',
  },
  {
    id: 'aud_90162',
    at: '2026-11-25T11:05:31Z',
    actor: 'A. Raman',
    role: 'Fraud analyst',
    action: 'evidence.attached',
    entity: 'GRAPH-8841',
    entityType: 'Investigation',
    ip: '10.42.18.6',
    hash: 'b0e4d1a67c93f2058d1ae4c7b9062f48',
    prevHash: '5a92c0f4d817b3e6904c2a8d15f7e3bb',
    detail: 'Attached graph snapshot to CASE-2291 at trace depth 4.',
  },
  {
    id: 'aud_90144',
    at: '2026-11-24T08:12:09Z',
    actor: 'Detection orchestrator',
    role: 'Service account',
    action: 'case.opened',
    entity: 'CASE-2291',
    entityType: 'Investigation',
    ip: '10.0.3.19',
    hash: '5a92c0f4d817b3e6904c2a8d15f7e3bb',
    prevHash: '00000000000000000000000000000000',
    detail: 'Case opened automatically from a layering alert at 0.82 confidence.',
  },
]

/* ------------------------------------------------------------------ analytics + dashboard */

export const dashboardKpis = {
  transactionsMonitored: 2_418_930,
  suspiciousTransactions: 1_284,
  highRiskAccounts: 216,
  activeInvestigations: 47,
  monitoredDelta: 8.4,
  suspiciousDelta: -3.1,
  highRiskDelta: 5.6,
  investigationsDelta: 2.0,
}

export const activitySeries = [
  { day: '27 Oct', transactions: 71_200, suspicious: 41 },
  { day: '30 Oct', transactions: 74_900, suspicious: 46 },
  { day: '02 Nov', transactions: 78_400, suspicious: 39 },
  { day: '05 Nov', transactions: 76_100, suspicious: 52 },
  { day: '08 Nov', transactions: 80_600, suspicious: 48 },
  { day: '11 Nov', transactions: 84_200, suspicious: 56 },
  { day: '14 Nov', transactions: 81_700, suspicious: 51 },
  { day: '17 Nov', transactions: 87_300, suspicious: 62 },
  { day: '20 Nov', transactions: 89_900, suspicious: 58 },
  { day: '23 Nov', transactions: 86_400, suspicious: 67 },
  { day: '26 Nov', transactions: 92_100, suspicious: 63 },
  { day: '29 Nov', transactions: 94_800, suspicious: 71 },
]

export const fraudTrend = [
  { week: 'W40', detected: 218, prevented: 164, loss: 42_000 },
  { week: 'W41', detected: 241, prevented: 188, loss: 38_500 },
  { week: 'W42', detected: 232, prevented: 181, loss: 41_200 },
  { week: 'W43', detected: 268, prevented: 214, loss: 35_800 },
  { week: 'W44', detected: 289, prevented: 238, loss: 33_100 },
  { week: 'W45', detected: 274, prevented: 226, loss: 34_900 },
  { week: 'W46', detected: 312, prevented: 267, loss: 29_400 },
  { week: 'W47', detected: 298, prevented: 258, loss: 31_700 },
  { week: 'W48', detected: 331, prevented: 291, loss: 27_800 },
]

export const riskDistribution = [
  { level: 'Critical', value: 84, color: '#FF5C7A' },
  { level: 'High', value: 312, color: '#D7FF5F' },
  { level: 'Medium', value: 688, color: '#7C5CFF' },
  { level: 'Low', value: 9_140, color: '#45455C' },
]

export const typologies = [
  { label: 'Mule pass-through', count: 148, share: 31, delta: 12.4 },
  { label: 'APP scam proceeds', count: 96, share: 20, delta: 6.1 },
  { label: 'Structuring / smurfing', count: 81, share: 17, delta: -2.8 },
  { label: 'Trade-based layering', count: 64, share: 13, delta: 4.5 },
  { label: 'Account takeover', count: 52, share: 11, delta: -7.2 },
  { label: 'Collect-request abuse', count: 38, share: 8, delta: 1.9 },
]

export type RiskRegion = {
  id: string
  region: string
  code: string
  signals: number
  share: number
  trend: number
  lat: number
  lng: number
  corridor: string
}

export const riskRegions: RiskRegion[] = [
  { id: 'r1', region: 'Southeast Asia', code: 'SEA', signals: 412, share: 34, trend: 11.2, lat: 1.35, lng: 103.82, corridor: 'SG → HK → MT' },
  { id: 'r2', region: 'Middle East', code: 'MEA', signals: 268, share: 22, trend: 6.4, lat: 25.2, lng: 55.27, corridor: 'AE → GB → MT' },
  { id: 'r3', region: 'Latin America', code: 'LAT', signals: 196, share: 16, trend: -3.1, lat: 19.43, lng: -99.13, corridor: 'MX → US → HK' },
  { id: 'r4', region: 'South Asia', code: 'SAS', signals: 174, share: 14, trend: 9.8, lat: 12.97, lng: 77.59, corridor: 'IN → AE → SG' },
  { id: 'r5', region: 'Europe', code: 'EUR', signals: 121, share: 10, trend: -1.6, lat: 51.51, lng: -0.13, corridor: 'GB → MT' },
  { id: 'r6', region: 'North America', code: 'NAM', signals: 49, share: 4, trend: 2.3, lat: 40.71, lng: -74.01, corridor: 'US → MX' },
]

export const accountStats = [
  { segment: 'Retail', accounts: 1_842_000, flagged: 604, avgRisk: 18 },
  { segment: 'SME', accounts: 214_500, flagged: 312, avgRisk: 34 },
  { segment: 'Corporate', accounts: 18_400, flagged: 224, avgRisk: 51 },
  { segment: 'VASP / PSP', accounts: 862, flagged: 144, avgRisk: 68 },
]

export const reportCatalogue = [
  { id: 'rpt_01', name: 'Monthly fraud intelligence summary', format: 'CSV', period: 'November 2026', rows: 12_480, updated: '2026-11-29T06:00:00Z' },
  { id: 'rpt_02', name: 'Suspicious transaction register', format: 'CSV', period: 'Last 30 days', rows: 1_284, updated: '2026-11-29T10:00:00Z' },
  { id: 'rpt_03', name: 'Mule account radar export', format: 'JSON', period: 'Current cohort', rows: 8, updated: '2026-11-29T10:00:00Z' },
  { id: 'rpt_04', name: 'Complaint handling performance', format: 'CSV', period: 'Q4 2026', rows: 342, updated: '2026-11-28T18:00:00Z' },
  { id: 'rpt_05', name: 'Audit chain verification digest', format: 'JSON', period: 'Last 7 days', rows: 9, updated: '2026-11-29T10:34:00Z' },
]

/* ------------------------------------------------------------------ graph data */

export type GraphNodeKind = 'origin' | 'mule' | 'beneficiary' | 'vasp' | 'merchant' | 'bank'

export type GraphNode = {
  id: string
  label: string
  sublabel: string
  kind: GraphNodeKind
  risk: number
}

export type GraphEdge = {
  from: string
  to: string
  amount: number
  label: string
  suspicious?: boolean
}

export const traceGraph = {
  nodes: [
    { id: 'n1', label: 'Northwind Logistics', sublabel: 'SGP-4401982301', kind: 'origin', risk: 62 },
    { id: 'n2', label: 'Cedarline Ventures', sublabel: 'US-8820317745 · mule', kind: 'mule', risk: 94 },
    { id: 'n3', label: 'Palm Grove Holdings', sublabel: 'HK-7781290034 · mule', kind: 'mule', risk: 89 },
    { id: 'n4', label: 'Vera Cruz Importadora', sublabel: 'MX-4418820031', kind: 'beneficiary', risk: 47 },
    { id: 'n5', label: 'Nexa Exchange', sublabel: 'MT-9912004410 · VASP', kind: 'vasp', risk: 71 },
    { id: 'n6', label: 'Orion Metals', sublabel: 'AE-3391177720', kind: 'beneficiary', risk: 52 },
    { id: 'n7', label: 'Silverline Consulting', sublabel: 'GB-2201773344', kind: 'mule', risk: 78 },
    { id: 'n8', label: 'QuickCash Collections', sublabel: 'IN-5501987740', kind: 'merchant', risk: 66 },
    { id: 'n9', label: 'Bluefin Trade Co', sublabel: 'US-3312990014', kind: 'merchant', risk: 58 },
    { id: 'n10', label: 'Gulf Union Bank', sublabel: 'AE institution', kind: 'bank', risk: 24 },
  ] satisfies GraphNode[],
  edges: [
    { from: 'n1', to: 'n2', amount: 48_500, label: 'Wire · hop 1', suspicious: true },
    { from: 'n2', to: 'n3', amount: 24_900, label: 'Wire · hop 2', suspicious: true },
    { from: 'n3', to: 'n4', amount: 18_750, label: 'Wire · hop 3', suspicious: true },
    { from: 'n4', to: 'n5', amount: 65_000, label: 'Crypto · hop 4', suspicious: true },
    { from: 'n2', to: 'n9', amount: 7_300, label: 'Refund loop', suspicious: true },
    { from: 'n5', to: 'n7', amount: 12_000, label: 'Layering', suspicious: true },
    { from: 'n7', to: 'n6', amount: 33_200, label: 'Advisory fee', suspicious: true },
    { from: 'n6', to: 'n10', amount: 96_000, label: 'RTGS', suspicious: true },
    { from: 'n9', to: 'n8', amount: 4_100, label: 'Shared device' },
    { from: 'n8', to: 'n2', amount: 2_800, label: 'Collect sweep' },
  ] satisfies GraphEdge[],
}

/** Deterministic radial layout used by the graph components. */
export function layoutGraph(nodes: GraphNode[], width = 720, height = 460) {
  const centreX = width / 2
  const centreY = height / 2
  return nodes.map((node, index) => {
    const inner = index % 3 !== 0
    const radius = inner ? Math.min(width, height) * 0.22 : Math.min(width, height) * 0.38
    const angle = (index / nodes.length) * Math.PI * 2 + (inner ? Math.PI / 7 : 0)
    return {
      ...node,
      x: centreX + Math.cos(angle) * radius * 1.25,
      y: centreY + Math.sin(angle) * radius,
    }
  })
}

export type LayoutNode = ReturnType<typeof layoutGraph>[number]

/* ------------------------------------------------------------------ misc */

export const dashboardAlerts = alerts

export const investigationActivity = investigations.map((item) => ({
  id: item.id,
  title: item.title,
  lead: item.lead,
  status: item.status,
  priority: item.priority,
  riskScore: item.riskScore,
  amountAtRisk: item.amountAtRisk,
  openedAt: item.openedAt,
}))

export const currentUser = {
  name: 'Aarav Raman',
  shortName: 'A. Raman',
  role: 'Senior Fraud Analyst',
  email: 'aarav.raman@monetrix.io',
  institution: 'Meridian Federal · Financial Crime Unit',
  initials: 'AR',
  lastSignIn: '2026-11-29T08:02:00Z',
}

export const demoNow = NOW
