# MONETRIX

**Every Transaction. Every Signal. Every Risk.**

MONETRIX is an AI-powered financial intelligence platform that detects fraudulent
transactions, identifies suspicious accounts, traces money flows, and supports faster
investigations through explainable risk scoring, interactive transaction networks and
real-time fraud monitoring. This repository delivers the **premium product frontend**
for that platform: a public landing page and a full financial-crime command centre
built for banks, payment providers, fraud investigators and compliance teams.

> **Status.** This repository is the frontend application plus its static hosting
> Worker and API connection layer. The authorised fraud-detection backend — models,
> tracing engine, orchestrator, database schema, authentication — is a separate system
> of record and is not rebuilt here. Every screen is labelled as demonstration data
> until `VITE_API_BASE_URL` points at that backend. See
> [Backend integration](#backend-integration) and [Limitations](#limitations-and-responsible-use).

**Live application:** <https://monetrix-0zb0d7.freebuff.site>
**Preview environment:** <https://monetrix-0zb0d7-preview.freebuff.site>

![MONETRIX landing page](docs/screenshots/landing.png)

## Problem statement

Fraud teams do not lack alerts; they lack a coherent picture. Transaction monitoring,
complaint intake, mule-account intelligence and case evidence usually live in separate
tools, so an investigator spends the first hours of a case reconstructing context by
hand. Meanwhile account holders expect a fast, honest answer and regulators expect every
decision to be reconstructable.

MONETRIX is designed around one loop: **signal → trace → evidence → human decision**.
It presents monitored volume, fused fraud signals, account networks, complaint context
and case work in one surface, and makes the boundary between an anomaly score and a
confirmed finding explicit.

## Screens

![Command centre](docs/screenshots/command-centre.png)

| Route | Screen |
|---|---|
| `/` | Landing page — interactive 3D signal graph hero, capabilities, workflow, investigation preview, security model |
| `/app` | Command centre — KPIs, transaction activity, fraud trends, risk distribution, geographic risk, alerts, case activity |
| `/app/transactions` | Transaction Intelligence — search, advanced filters, sorting, detail drawer, trace graph, money-flow timeline |
| `/app/mule-radar` | Mule Account Radar — behavioural scores, evidence-weighted drivers, relationship network |
| `/app/complaints` | Complaint Management — three-step intake, victim and payment detail, investigation history |
| `/app/investigations` | Investigation Workspace — case queue, timeline, linked accounts, evidence, notes, status |
| `/app/actions` | Action Centre — proposed holds and restrictions, officer approval/rejection, hold windows, action history |
| `/app/audit` | Audit Explorer — chained events, hash presentation, verification and tamper simulation |
| `/app/analytics` | Analytics & Reports — fraud typologies, corridors, account statistics, real browser-generated exports |
| `/app/settings` | Settings — profile, role matrix, institution configuration, system toggles, API connection status |

**Global features:** Ctrl/⌘ + K command palette and global search, notification centre,
breadcrumbs, responsive sidebar with mobile sheet, toasts, modals, drawers, skeleton
loading, empty states, error boundary, keyboard-accessible controls and reduced-motion
support.

## Design system

A cohesive dark identity is defined once in `src/styles.css` as Tailwind v4 theme tokens:

| Token | Value | Use |
|---|---|---|
| Obsidian violet | `#07070D` | Canvas |
| Ink panel | `#0B0B14` | Panels |
| Deep indigo | `#1A1440` | Structure and depth |
| Electric violet | `#7C5CFF` | Active states, positive metrics, signals |
| Acid lime | `#D7FF5F` | Premium highlights, sparingly |
| Cyan | `#3DDCFF` | Depth, secondary data |
| Soft white | `#F5F4FF` | Primary text |
| Muted lavender-grey | `#A0A0B8` | Secondary text |
| Rose | `#FF5C7A` | Critical risk and destructive intent |

Typography: **Sora** for display, **Inter** for body, **JetBrains Mono** for financial
figures and identifiers. Motion is layered: a CSS-3D orbital signal core (three rings
turning on separate axes, a glowing sphere and depth-offset chips) plus pointer-driven
3D tilt with a glare highlight on the hero panel and capability cards. Every 3D effect
decays to a static frame under `prefers-reduced-motion`. All monetary values pass through
`src/lib/format.ts` so currency, counts and percentages stay consistent.

## Technology stack

- **React 19 + TypeScript**, **Vite 8**
- **Tailwind CSS v4** with a token-only design system
- **Motion** (Framer Motion) for transitions and micro-interactions
- **Recharts** for accessible, themed data visualisation
- **Lucide** icons
- **Canvas 2D** projected 3D network for the hero and transaction graphs — no WebGL
  bundle cost, reduced-motion aware
- **Hono** Worker for static hosting, SPA fallback and a health endpoint
- **Freebuff Sites** (Cloudflare Workers) for hosting

The interface is modular: `components/ui` holds reusable primitives, `components/charts`
holds themed chart wrappers, `pages` compose screens and `lib/api.ts` is the single
outbound integration seam.

## How MONETRIX works (product workflow)

1. **Ingest** — transaction records and complaints enter the platform (backend-owned).
2. **Score** — rule-based indicators, behavioural deviation and anomaly models produce a
   risk score with per-signal contributions.
3. **Trace** — the relationship graph follows value across accounts and hops, surfacing
   pass-through behaviour and clusters.
4. **Investigate** — an analyst opens or joins a case, attaches transactions, evidence and
   notes; every action is timestamped.
5. **Decide** — proposed preventive actions require an officer's approval. The system
   never freezes an account or guarantees recovery on its own.
6. **Verify** — audit entries are hash-chained so history can be checked for tampering.

Each step is represented in the UI; the backend steps are pending integration.

## Reference project analysis

MONETRIX was architected after studying
[Dynamic30/Bank-Fraud-Detection](https://github.com/Dynamic30/Bank-Fraud-Detection)
(live reference: <https://bank-fraud-detection-m8ok.onrender.com/>), a hackathon project
that implements a complaint-driven investigation loop.

**What the reference does well, and what informed this design:**

- Complaint → pull → trace → new accounts, repeated until the trail ends, with explicit
  stop rules (cash-out, mixer, minimum trace amount, maximum hops).
- A mule detector that scores accounts from behaviour only and never reads ground-truth
  labels; scores are accompanied by rule IDs and evidence.
- Value tracing with FIFO/LIFO/pro-rata allocation and a victim-mapping table, so evidence
  remains linked to the originating complaint.
- An audit log chained with `sha256(prev_hash|seq|ts|kind|actor|text)` — the same model
  presented in the Audit Explorer.
- A hard separation between proposed actions and officer-approved holds. This constraint
  is deliberately preserved in MONETRIX's Action Centre.

**Licence and reuse.** At the time of writing the reference repository has **no licence
file**, so its code is treated as unavailable for redistribution. No source code, schema
or assets were copied. It was used for architectural study only. MONETRIX's UI,
components, design system, router, data model for the demo surface and copy are
independently implemented. Attribution to the reference project is retained here; the
name "Peecha" appears in the reference's internal brief and is not used in this product.

**Reusable vs. independently implemented**

| Area | Decision |
|---|---|
| Backend, connectors, tracer, orchestrator, ML models | Not copied — remain in the authorised backend |
| Database schema | Not copied or modified — backend owns it |
| Audit hash-chain concept | Independently implemented as a UI presentation of the backend's model |
| Officer-approval boundary | Product requirement carried over, independently designed |
| All frontend code, visual language, components, demo data | Independently implemented for MONETRIX |

## Backend integration

`src/lib/api.ts` is the connection scaffold:

- `VITE_API_BASE_URL` configures the existing backend (see `.env.example`).
- With no base URL the app runs on its demonstration dataset and never fetches.
- `request()` handles JSON, timeouts, abort signals, credentials and consistent `ApiError`s.
- `endpoints` is a **provisional path map** to reconcile with the backend's OpenAPI
  schema. It does not describe new backend behaviour.
- Settings → API connections shows live connection state, the endpoint map and a health
  check. `GET /api/health` is served by this repository's Worker only as a hosting health
  check; it reports `dataSource: "demo"`.

Authentication, authorisation and role enforcement belong to the backend. The role matrix
in Settings is a presentation of policy, not an enforcement mechanism.

## Run locally

```sh
npm install
npm run dev        # http://127.0.0.1:5184 — Vite + Worker in workerd
npm run build      # dist/client (assets) + dist/monetrix/index.js (Worker)
npm run typecheck  # tsc --noEmit
npm test           # node:test — Worker route tests
```

The build sets a 4 GB Node heap because the Rolldown client bundle exceeds V8's default
limit on this project.

## Environment configuration

| Variable | Scope | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | build-time, public | Base URL of the authorised backend. Unset = demo mode. |

Never place secrets or session tokens in a `VITE_*` variable: they are bundled into the
client. Backend credentials belong to the backend's own secret store.

## Testing

Executed in this workspace:

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | Pass (0 errors) |
| Production build | `npm run build` | Pass — Worker + client assets emitted |
| Worker route tests | `npm test` | Pass — 2/2 (health endpoint, JSON 404 for unknown API routes) |
| Live HTML / deep link | `GET /`, `GET /app/transactions` | 200 `text/html` (SPA fallback works) |
| Live static assets | CSS and JS from `/assets` | 200 with correct content types |
| Browser console | Landing and Command Centre | No errors; fonts and assets load |

**Not tested / not available:** there is no backend in this repository, so authentication,
CSV ingestion, model inference, graph tracing, case persistence, evidence hashing and PDF
report generation could not be exercised end to end. They are marked as pending
integration throughout the UI rather than faked. No model metrics are claimed anywhere.

## Deployment

- **Frontend + Worker:** Freebuff Sites, built from `deploy.json`
  (`dist/monetrix/index.js` + `dist/client`, SPA fallback).
- **Backend / database / API docs:** not deployed from this repository. They belong to the
  authorised backend and require its source, licence clearance, PostgreSQL instance and
  service credentials. No placeholder or fake deployment URLs are listed.

Verified URLs:

- Production: <https://monetrix-0zb0d7.freebuff.site>
- Preview: <https://monetrix-0zb0d7-preview.freebuff.site>
- Frontend health endpoint: <https://monetrix-0zb0d7.freebuff.site/api/health>

## Data provenance

All records in `src/data/demo.ts` are synthetic and generated for design review. Names,
institutions, account numbers, amounts and risk scores are fictional. No customer data,
bank feed or model output is included. The dataset is deterministic, dated
`2026-11-29T10:42:00Z`, and every screen labels it.

## Limitations and responsible use

- MONETRIX is **decision support**, not an autonomous enforcement system. It cannot freeze
  an account, block a payment or guarantee recovery of funds. Action Centre records
  proposals that a human officer must approve through the institution's own process.
- A risk score is an indicator, not a finding of fraud. Scores must be corroborated with
  evidence and reviewed by a qualified investigator.
- Audit hashes shown in the prototype illustrate the shape of a tamper-evident chain; they
  are not verification of any real record.
- The prototype persists nothing: notes, complaint intake and decisions live in component
  state and are lost on reload until the backend is connected.
- Geography, corridors and account statistics are illustrative.
- Any future deployment must comply with applicable financial-crime regulation, data
  protection law, sanctions screening obligations and the institution's model-risk
  governance.

## Repository

<https://github.com/kayalvizhij-2008-it/MONETRIX-AI>

## Structure

```
src/
  App.tsx                  route table + lazy app screens
  styles.css               Tailwind v4 tokens and utilities
  data/demo.ts             typed demonstration dataset
  lib/                     router, API layer, formatting
  layout/                  shell, sidebar, topbar, command palette, footer
  components/ui/           button, badge, panel, field, modal, drawer, tabs,
                           toggle, toasts, skeletons, risk indicators
  components/charts/       themed Recharts wrappers
  components/              brand, transaction graph, geo globe, 3D hero canvas
  sections/landing/        landing page sections
  pages/                   application screens
  worker/index.ts          SPA host + health endpoint
```
