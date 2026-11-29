import { useMemo, useState } from 'react'

import { cx } from '../lib/cx'
import type { RiskRegion } from '../data/demo'

const RADIUS = 132
const CENTRE = 160
const ROTATION = -34 // degrees of longitude facing the viewer

type Projected = { x: number; y: number; z: number }

function project(latDeg: number, lngDeg: number, rotation = ROTATION): Projected {
  const lat = (latDeg * Math.PI) / 180
  const lng = ((lngDeg + rotation) * Math.PI) / 180
  const x = Math.cos(lat) * Math.sin(lng)
  const y = Math.sin(lat)
  const z = Math.cos(lat) * Math.cos(lng)
  return { x: CENTRE + x * RADIUS, y: CENTRE - y * RADIUS, z }
}

/** A dotted orthographic globe with plotted risk corridors. */
export function GeoGlobe({
  regions,
  activeId,
  onHover,
  className,
}: {
  regions: RiskRegion[]
  activeId?: string
  onHover?: (id: string | null) => void
  className?: string
}) {
  const [hovered, setHovered] = useState<string | null>(null)

  const dots = useMemo(() => {
    const points: Array<Projected & { key: string; emphasis: boolean }> = []
    for (let lat = -72; lat <= 72; lat += 7) {
      for (let lng = -180; lng < 180; lng += 7) {
        const projected = project(lat, lng)
        if (projected.z <= 0.05) continue
        const emphasis = Math.abs(lat) < 34 && projected.z > 0.55
        points.push({ ...projected, key: `${lat}-${lng}`, emphasis })
      }
    }
    return points
  }, [])

  const markers = regions.map((region) => ({ region, point: project(region.lat, region.lng) }))
  const visible = markers.filter((marker) => marker.point.z > 0.1)

  const active = hovered ?? activeId

  return (
    <div className={cx('relative', className)}>
      <svg viewBox="0 0 320 320" className="w-full" role="img" aria-label="Risk corridors plotted on a globe">
        <defs>
          <radialGradient id="globe-shade" cx="38%" cy="32%">
            <stop offset="0%" stopColor="#1B4A35" stopOpacity={0.55} />
            <stop offset="62%" stopColor="#0F2419" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#0B0D0C" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="globe-glow" cx="50%" cy="50%">
            <stop offset="70%" stopColor="#16A36A" stopOpacity={0} />
            <stop offset="100%" stopColor="#16A36A" stopOpacity={0.12} />
          </radialGradient>
        </defs>

        <circle cx={CENTRE} cy={CENTRE} r={RADIUS + 10} fill="url(#globe-glow)" />
        <circle cx={CENTRE} cy={CENTRE} r={RADIUS} fill="url(#globe-shade)" stroke="rgb(65 207 149 / 0.22)" strokeWidth={0.8} />

        {dots.map((dot) => (
          <circle
            key={dot.key}
            cx={dot.x}
            cy={dot.y}
            r={dot.emphasis ? 0.95 : 0.65}
            fill="#41CF95"
            opacity={dot.emphasis ? 0.24 + dot.z * 0.3 : 0.1 + dot.z * 0.18}
          />
        ))}

        {[-60, -30, 0, 30, 60].map((lat) => {
          const y = CENTRE - Math.sin((lat * Math.PI) / 180) * RADIUS
          const rx = Math.cos((lat * Math.PI) / 180) * RADIUS
          return <ellipse key={lat} cx={CENTRE} cy={y} rx={rx} ry={Math.max(1.5, rx * 0.06)} fill="none" stroke="rgb(244 245 240 / 0.05)" strokeWidth={0.7} />
        })}

        {visible.map(({ region, point }, index) => {
          const next = visible[(index + 1) % visible.length]
          if (!next || visible.length < 2) return null
          const midX = (point.x + next.point.x) / 2
          const midY = (point.y + next.point.y) / 2 - 26
          return (
            <path
              key={`arc-${region.id}`}
              d={`M ${point.x} ${point.y} Q ${midX} ${midY} ${next.point.x} ${next.point.y}`}
              fill="none"
              stroke="rgb(214 184 121 / 0.28)"
              strokeWidth={0.7}
              strokeDasharray="2 3"
            />
          )
        })}

        {visible.map(({ region, point }) => {
          const highlighted = active === region.id
          const colour = region.trend > 8 ? '#E45D5D' : region.trend > 0 ? '#D6B879' : '#41CF95'
          return (
            <g
              key={region.id}
              onMouseEnter={() => {
                setHovered(region.id)
                onHover?.(region.id)
              }}
              onMouseLeave={() => {
                setHovered(null)
                onHover?.(null)
              }}
              className="cursor-pointer"
            >
              <circle cx={point.x} cy={point.y} r={highlighted ? 11 : 8} fill={colour} opacity={0.12} />
              <circle cx={point.x} cy={point.y} r={highlighted ? 4 : 2.6} fill={colour} />
              <circle cx={point.x} cy={point.y} r={highlighted ? 8 : 6} fill="none" stroke={colour} strokeOpacity={0.5} strokeWidth={0.8} />
              {highlighted ? (
                <g>
                  <rect x={point.x - 46} y={point.y - 34} width={92} height={20} rx={5} fill="#0B0D0C" stroke="rgb(244 245 240 / 0.14)" />
                  <text x={point.x} y={point.y - 20} textAnchor="middle" fontSize={8} fill="#F4F5F0" fontFamily="'JetBrains Mono', monospace">
                    {region.code} · {region.signals} signals
                  </text>
                </g>
              ) : null}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
