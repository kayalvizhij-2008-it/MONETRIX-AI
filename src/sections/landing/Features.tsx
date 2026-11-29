import { ArrowUpRight, CircleSlash2, Fingerprint, GitBranch, Inbox, Network, Radar, Rows3 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Reveal } from '../../components/Reveal'
import { Section, SectionHeading } from './shared'

type Feature = { icon: LucideIcon; title: string; copy: string; tag: string }

const features: Feature[] = [
  {
    icon: Rows3,
    title: 'Layering & pass-through',
    copy: 'Flags accounts whose inbound value leaves faster than their stated profile explains, across multiple hops and institutions.',
    tag: 'Graph model',
  },
  {
    icon: Radar,
    title: 'Structuring & threshold avoidance',
    copy: 'Clusters deposits below reporting thresholds across accounts, devices and time windows rather than looking at each payment alone.',
    tag: 'Behavioural',
  },
  {
    icon: Network,
    title: 'Mule account identification',
    copy: 'Scores accounts on pass-through ratio, dormancy shifts, device reuse and complaint correlation — every driver explained.',
    tag: 'Risk model',
  },
  {
    icon: Fingerprint,
    title: 'Device & identity linkage',
    copy: 'Resolves shared fingerprints, signatories and registration addresses so related entities surface as one network.',
    tag: 'Entity resolution',
  },
  {
    icon: GitBranch,
    title: 'Circular & related-party flows',
    copy: 'Detects funds returning to their origin, related-party settlements and trade corridors with no economic rationale.',
    tag: 'Tracing engine',
  },
  {
    icon: Inbox,
    title: 'Complaint correlation',
    copy: 'Matches victim reports to beneficiaries already in the network, before the next transfer leaves the institution.',
    tag: 'Case intelligence',
  },
]

export function Features() {
  return (
    <Section id="intelligence" className="border-y border-line bg-panel/30">
      <SectionHeading
        index="04"
        eyebrow="Fraud detection intelligence"
        title={
          <>
            Signals that hold up
            <br />
            under review
          </>
        }
        description="Each detector returns the records behind its decision. Investigators see why an event is suspicious, not merely that a model said so."
      />

      <div className="mt-10 grid gap-px overflow-hidden rounded-[18px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <Reveal key={feature.title} delay={0.04 * index}>
              <article className="group relative h-full bg-ink/95 p-5 transition-colors duration-300 hover:bg-surface/70 sm:p-6">
                <div className="flex items-start justify-between">
                  <span className="grid size-9 place-items-center rounded-[9px] border border-line bg-paper/[0.03] text-mute transition-colors group-hover:border-emerald/30 group-hover:text-emerald-bright">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">{feature.tag}</span>
                </div>
                <h3 className="mt-4 text-[14.5px] font-semibold leading-6 text-paper">{feature.title}</h3>
                <p className="mt-2 text-[12.5px] leading-5 text-mute">{feature.copy}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[10.5px] text-faint transition-colors group-hover:text-emerald-bright">
                  Evidence-linked
                  <ArrowUpRight className="size-3" aria-hidden />
                </span>
              </article>
            </Reveal>
          )
        })}
      </div>

      <Reveal delay={0.1}>
        <div className="mt-4 flex flex-col gap-3 rounded-[14px] border border-line bg-ink/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2.5 text-[11.5px] leading-5 text-mute">
            <CircleSlash2 className="mt-0.5 size-3.5 shrink-0 text-faint" aria-hidden />
            MONETRIX supports investigators. It does not replace your AML programme, freeze accounts autonomously, or
            guarantee that funds are recovered.
          </p>
          <a href="#security" className="shrink-0 text-[11px] text-emerald-bright transition-colors hover:text-paper">
            Read the control model
          </a>
        </div>
      </Reveal>
    </Section>
  )
}
