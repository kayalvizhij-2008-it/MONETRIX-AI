import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'

import { cx } from '../lib/cx'
import { layoutGraph } from '../data/demo'
import type { GraphEdge, GraphNode } from '../data/demo'
import { moneyCompact } from '../lib/format'

const VIEW_WIDTH = 760
const VIEW_HEIGHT = 470

const kindColor: Record<GraphNode['kind'], string> = {
  origin: '#A78BFA',
  mule: '#FF5C7A',
  beneficiary: '#D7FF5F',
  vasp: '#3DDCFF',
  merchant: '#A0A0B8',
  bank: '#5E5E7C',
}

const kindRadius: Record<GraphNode['kind'], number> = {
  origin: 15,
  mule: 17,
  beneficiary: 14,
  vasp: 15,
  merchant: 13,
  bank: 11,
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Transaction tracing graph. Nodes are laid out deterministically, and the
 * viewport supports wheel zoom, drag panning and keyboard selection.
 */
export function TransactionGraph({
  nodes,
  edges,
  selectedId,
  onSelect,
  className,
  height = 440,
}: {
  nodes: GraphNode[]
  edges: GraphEdge[]
  selectedId?: string
  onSelect?: (node: GraphNode) => void
  className?: string
  height?: number
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const [panning, setPanning] = useState(false)
  const panStart = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null)

  const laidOut = useMemo(() => layoutGraph(nodes, VIEW_WIDTH, VIEW_HEIGHT), [nodes])
  const byId = useMemo(() => new Map(laidOut.map((node) => [node.id, node])), [laidOut])

  const zoomBy = useCallback((factor: number) => {
    setView((current) => {
      const nextK = clamp(current.k * factor, 0.6, 2.6)
      const cx = VIEW_WIDTH / 2
      const cy = VIEW_HEIGHT / 2
      return {
        k: nextK,
        x: cx - (cx - current.x) * (nextK / current.k),
        y: cy - (cy - current.y) * (nextK / current.k),
      }
    })
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const handler = (event: WheelEvent) => {
      event.preventDefault()
      const rect = svg.getBoundingClientRect()
      const px = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH
      const py = ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT
      setView((current) => {
        const nextK = clamp(current.k * (event.deltaY < 0 ? 1.12 : 1 / 1.12), 0.6, 2.6)
        return {
          k: nextK,
          x: px - (px - current.x) * (nextK / current.k),
          y: py - (py - current.y) * (nextK / current.k),
        }
      })
    }
    svg.addEventListener('wheel', handler, { passive: false })
    return () => svg.removeEventListener('wheel', handler)
  }, [])

  const reset = () => setView({ x: 0, y: 0, k: 1 })

  return (
    <div className={cx('relative', className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        style={{ height }}
        className={cx('w-full touch-none select-none', panning ? 'cursor-grabbing' : 'cursor-grab')}
        role="img"
        aria-label="Transaction tracing graph. Use the buttons to zoom, drag to pan, and select an account to inspect it."
        onPointerDown={(event) => {
          if (event.button !== 0) return
          panStart.current = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y }
          setPanning(true)
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!panStart.current || !svgRef.current) return
          const rect = svgRef.current.getBoundingClientRect()
          const dx = ((event.clientX - panStart.current.x) / rect.width) * VIEW_WIDTH
          const dy = ((event.clientY - panStart.current.y) / rect.height) * VIEW_HEIGHT
          setView((current) => ({ ...current, x: panStart.current!.vx + dx, y: panStart.current!.vy + dy }))
        }}
        onPointerUp={() => {
          panStart.current = null
          setPanning(false)
        }}
        onPointerCancel={() => {
          panStart.current = null
          setPanning(false)
        }}
      >
        <defs>
          <radialGradient id="graph-halo">
            <stop offset="0%" stopColor="#7C5CFF" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#7C5CFF" stopOpacity={0} />
          </radialGradient>
          <marker id="graph-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="rgb(245 244 255 / 0.35)" />
          </marker>
          <marker id="graph-arrow-alert" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#D7FF5F" />
          </marker>
        </defs>

        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <circle cx={VIEW_WIDTH / 2} cy={VIEW_HEIGHT / 2} r={210} fill="url(#graph-halo)" />
          {[120, 190, 260].map((radius) => (
            <circle
              key={radius}
              cx={VIEW_WIDTH / 2}
              cy={VIEW_HEIGHT / 2}
              r={radius}
              fill="none"
              stroke="rgb(245 244 255 / 0.05)"
              strokeDasharray="2 6"
            />
          ))}

          {edges.map((edge, index) => {
            const from = byId.get(edge.from)
            const to = byId.get(edge.to)
            if (!from || !to) return null
            const midX = (from.x + to.x) / 2 + (to.y - from.y) * 0.09
            const midY = (from.y + to.y) / 2 - (to.x - from.x) * 0.09
            const hovered = selectedId === edge.from || selectedId === edge.to
            return (
              <g key={`${edge.from}-${edge.to}-${index}`}>
                <path
                  d={`M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`}
                  fill="none"
                  stroke={edge.suspicious ? '#D7FF5F' : 'rgb(245 244 255 / 0.16)'}
                  strokeOpacity={hovered ? 0.9 : edge.suspicious ? 0.5 : 0.4}
                  strokeWidth={hovered ? 1.8 : 1.1}
                  strokeDasharray={edge.suspicious ? '5 4' : undefined}
                  markerEnd={edge.suspicious ? 'url(#graph-arrow-alert)' : 'url(#graph-arrow)'}
                />
                {edge.suspicious ? (
                  <circle r={2.2} fill="#A78BFA">
                    <animateMotion
                      dur={`${3.4 + (index % 4) * 0.6}s`}
                      repeatCount="indefinite"
                      path={`M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`}
                    />
                  </circle>
                ) : null}
                <text
                  x={midX}
                  y={midY - 4}
                  textAnchor="middle"
                  className="font-mono"
                  fontSize={8.5}
                  fill={hovered ? '#F5F4FF' : 'rgb(160 160 184 / 0.7)'}
                >
                  {moneyCompact(edge.amount)}
                </text>
              </g>
            )
          })}

          {laidOut.map((node) => {
            const active = selectedId === node.id
            const radius = kindRadius[node.kind]
            const color = kindColor[node.kind]
            return (
              <g
                key={node.id}
                tabIndex={0}
                role="button"
                aria-label={`${node.label}, risk score ${node.risk}`}
                aria-pressed={active}
                className="cursor-pointer outline-none"
                onClick={(event) => {
                  event.stopPropagation()
                  onSelect?.(node)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect?.(node)
                  }
                }}
                onPointerDown={(event) => event.stopPropagation()}
              >
                {active ? <circle cx={node.x} cy={node.y} r={radius + 9} fill="none" stroke={color} strokeOpacity={0.45} /> : null}
                <circle cx={node.x} cy={node.y} r={radius + 5} fill={color} opacity={0.08} />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill="#0D0C18"
                  stroke={color}
                  strokeWidth={active ? 2 : 1.2}
                  className="transition-[stroke-width]"
                />
                <circle cx={node.x} cy={node.y} r={radius * 0.42} fill={color} opacity={0.85} />
                <text x={node.x} y={node.y + radius + 14} textAnchor="middle" fontSize={9.5} fill="#F5F4FF" fontFamily="'Inter', sans-serif">
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + radius + 24}
                  textAnchor="middle"
                  fontSize={7.5}
                  fill="rgb(160 160 184 / 0.8)"
                  fontFamily="'JetBrains Mono', monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            )
          })}
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
        <div className="pointer-events-auto flex items-center gap-1 rounded-[9px] border border-line bg-ink/80 p-1 backdrop-blur">
          <button type="button" onClick={() => zoomBy(1.2)} aria-label="Zoom in" className="rounded p-1.5 text-mute hover:bg-paper/5 hover:text-paper">
            <Plus className="size-3.5" aria-hidden />
          </button>
          <button type="button" onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out" className="rounded p-1.5 text-mute hover:bg-paper/5 hover:text-paper">
            <Minus className="size-3.5" aria-hidden />
          </button>
          <button type="button" onClick={reset} aria-label="Reset view" className="rounded p-1.5 text-mute hover:bg-paper/5 hover:text-paper">
            <Maximize2 className="size-3.5" aria-hidden />
          </button>
          <span className="px-1.5 font-mono text-[10px] text-faint">{Math.round(view.k * 100)}%</span>
        </div>
        <div className="pointer-events-auto hidden items-center gap-3 rounded-[9px] border border-line bg-ink/80 px-2.5 py-1.5 text-[10px] text-mute backdrop-blur sm:flex">
          <LegendDot color="#A78BFA" label="Origin" />
          <LegendDot color="#FF5C7A" label="Mule" />
          <LegendDot color="#D7FF5F" label="Exit node" />
          <LegendDot color="#3DDCFF" label="VASP" />
          <LegendDot color="#A0A0B8" label="Neutral" />
        </div>
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
