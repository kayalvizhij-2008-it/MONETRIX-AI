import {
  ArrowLeftRight,
  BarChart3,
  Folder,
  Inbox,
  LayoutDashboard,
  Radar,
  ScrollText,
  Settings,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { proposedActions, investigations } from '../data/demo'

export type NavItem = {
  href: string
  label: string
  short: string
  icon: LucideIcon
  description: string
  badge?: number
}

export type NavGroup = { id: string; label: string; items: NavItem[] }

const awaitingApproval = proposedActions.filter((action) => action.status === 'Awaiting approval').length
const openCases = investigations.filter((item) => item.status !== 'Closed').length

export const navGroups: NavGroup[] = [
  {
    id: 'command',
    label: 'Command',
    items: [
      {
        href: '/app',
        label: 'Command Centre',
        short: 'Command',
        icon: LayoutDashboard,
        description: 'Monitored volume, fraud signals and live case load',
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {
        href: '/app/transactions',
        label: 'Transaction Intelligence',
        short: 'Transactions',
        icon: ArrowLeftRight,
        description: 'Trace flows, inspect indicators and follow money movement',
      },
      {
        href: '/app/mule-radar',
        label: 'Mule Account Radar',
        short: 'Radar',
        icon: Radar,
        description: 'Behavioural risk scoring for accounts in the radar cohort',
      },
      {
        href: '/app/complaints',
        label: 'Complaint Management',
        short: 'Complaints',
        icon: Inbox,
        description: 'Victim intake, payment details and complaint status',
      },
    ],
  },
  {
    id: 'casework',
    label: 'Casework',
    items: [
      {
        href: '/app/investigations',
        label: 'Investigation Workspace',
        short: 'Cases',
        icon: Folder,
        description: 'Case timelines, evidence and investigator notes',
        badge: openCases,
      },
      {
        href: '/app/actions',
        label: 'Action Centre',
        short: 'Actions',
        icon: ShieldCheck,
        description: 'Preventive actions awaiting officer approval',
        badge: awaitingApproval,
      },
    ],
  },
  {
    id: 'governance',
    label: 'Governance',
    items: [
      {
        href: '/app/audit',
        label: 'Audit Explorer',
        short: 'Audit',
        icon: ScrollText,
        description: 'Tamper-evident history with hash verification',
      },
      {
        href: '/app/analytics',
        label: 'Analytics & Reports',
        short: 'Analytics',
        icon: BarChart3,
        description: 'Pattern analytics, risk distribution and exports',
      },
      {
        href: '/app/settings',
        label: 'Settings',
        short: 'Settings',
        icon: Settings,
        description: 'Profile, roles, bank configuration and connections',
      },
    ],
  },
]

export const flatNav = navGroups.flatMap((group) => group.items)

export function navItemFor(path: string) {
  return flatNav.find((item) => item.href === path) ?? (path.startsWith('/app') ? flatNav[0] : undefined)
}
