import { useEffect, useRef } from 'react'

const LINK_DISTANCE = 140
const CURSOR_RADIUS = 170
const CURSOR_LINE_DISTANCE = 150

type Dot = {
  x: number
  y: number
  vx: number
  vy: number
  pullX: number
  pullY: number
  r: number
  alpha: number
  phase: number
  speed: number
}

type Link = { a: number; b: number }
type Pulse = { a: number; b: number; t: number; speed: number }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const cyan = (alpha: number) => `rgba(61, 220, 255, ${alpha.toFixed(3)})`

/** Shortest distance from a point to a line segment. */
function distanceToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax
  const dy = by - ay
  const lengthSq = dx * dx + dy * dy
  const t = lengthSq === 0 ? 0 : clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1)
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t))
}

/**
 * Fixed canvas behind the whole site. Cyan dots drift slowly, link when they
 * come within 140px, and connect to the pointer. A glowing pulse travels a
 * random link every few seconds. Reduced motion gets one static frame.
 */
export function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduce = reduceQuery.matches

    let width = 0
    let height = 0
    let dots: Dot[] = []
    let links: Link[] = []
    const pulses: Pulse[] = []
    let nextPulse = 1.2
    let hue = 0
    let time = 0
    let raf = 0
    let last = 0
    let running = false
    const cursor = { x: 0, y: 0, active: false }

    const countFor = (w: number, h: number) => {
      const cap = w < 768 ? 35 : 90
      return Math.max(16, Math.min(cap, Math.round((w * h) / 12000)))
    }

    const makeDot = (): Dot => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      pullX: 0,
      pullY: 0,
      r: 1 + Math.random() * 1.2,
      alpha: 0.2 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0007 + Math.random() * 0.0012,
    })

    const rainbowStroke = (ax: number, ay: number, bx: number, by: number, alpha: number) => {
      const gradient = ctx.createLinearGradient(ax, ay, bx, by)
      const base = hue % 360
      gradient.addColorStop(0, `hsla(${base}, 100%, 68%, ${alpha})`)
      gradient.addColorStop(0.5, `hsla(${(base + 70) % 360}, 100%, 68%, ${alpha})`)
      gradient.addColorStop(1, `hsla(${(base + 140) % 360}, 100%, 68%, ${alpha})`)
      return gradient
    }

    const draw = (dt: number, animate: boolean) => {
      if (!width || !height) return
      ctx.clearRect(0, 0, width, height)

      if (animate) {
        time += dt
        hue = (hue + dt * 0.018) % 360
        const step = dt / 16.6667

        for (const dot of dots) {
          let ax = 0
          let ay = 0
          if (cursor.active) {
            const dx = cursor.x - dot.x
            const dy = cursor.y - dot.y
            const d = Math.hypot(dx, dy)
            if (d > 0.001 && d < CURSOR_RADIUS) {
              const pull = (1 - d / CURSOR_RADIUS) * 0.055
              ax = (dx / d) * pull
              ay = (dy / d) * pull
            }
          }
          dot.pullX = (dot.pullX + ax) * 0.92
          dot.pullY = (dot.pullY + ay) * 0.92
          dot.x += (dot.vx + dot.pullX) * step
          dot.y += (dot.vy + dot.pullY) * step
          if (dot.x < 0) {
            dot.x = 0
            dot.vx = Math.abs(dot.vx)
          } else if (dot.x > width) {
            dot.x = width
            dot.vx = -Math.abs(dot.vx)
          }
          if (dot.y < 0) {
            dot.y = 0
            dot.vy = Math.abs(dot.vy)
          } else if (dot.y > height) {
            dot.y = height
            dot.vy = -Math.abs(dot.vy)
          }
        }

        nextPulse -= dt / 1000
        if (nextPulse <= 0) {
          nextPulse = 2.2 + Math.random() * 2.4
          if (links.length > 0) {
            const link = links[Math.floor(Math.random() * links.length)]
            pulses.push({ a: link.a, b: link.b, t: 0, speed: 0.0006 + Math.random() * 0.0005 })
          }
        }
        for (let index = pulses.length - 1; index >= 0; index -= 1) {
          pulses[index].t += dt * pulses[index].speed
          if (pulses[index].t >= 1) pulses.splice(index, 1)
        }
      }

      // Collect the links for this frame.
      const frameLinks: Array<{ a: number; b: number; alpha: number; rainbow: boolean }> = []
      links = []
      for (let i = 0; i < dots.length; i += 1) {
        const a = dots[i]
        for (let j = i + 1; j < dots.length; j += 1) {
          const b = dots[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          if (Math.abs(dx) > LINK_DISTANCE || Math.abs(dy) > LINK_DISTANCE) continue
          const d = Math.hypot(dx, dy)
          if (d >= LINK_DISTANCE) continue
          const falloff = 1 - d / LINK_DISTANCE
          const rainbow =
            animate && cursor.active && distanceToSegment(cursor.x, cursor.y, a.x, a.y, b.x, b.y) < CURSOR_LINE_DISTANCE
          links.push({ a: i, b: j })
          frameLinks.push({ a: i, b: j, alpha: 0.4 * Math.pow(falloff, 1.15), rainbow })
        }
      }

      ctx.lineCap = 'round'
      for (const link of frameLinks) {
        const a = dots[link.a]
        const b = dots[link.b]
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        if (link.rainbow) {
          ctx.strokeStyle = rainbowStroke(a.x, a.y, b.x, b.y, Math.min(0.45, 0.16 + link.alpha * 1.2))
          ctx.lineWidth = 1.2
        } else {
          ctx.strokeStyle = cyan(link.alpha)
          ctx.lineWidth = 1
        }
        ctx.stroke()
      }

      if (animate && cursor.active) {
        for (const dot of dots) {
          const d = Math.hypot(cursor.x - dot.x, cursor.y - dot.y)
          if (d >= CURSOR_RADIUS) continue
          const falloff = 1 - d / CURSOR_RADIUS
          ctx.beginPath()
          ctx.moveTo(cursor.x, cursor.y)
          ctx.lineTo(dot.x, dot.y)
          ctx.strokeStyle = rainbowStroke(cursor.x, cursor.y, dot.x, dot.y, 0.15 + falloff * 0.27)
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }

      for (const dot of dots) {
        const twinkle = animate ? 0.88 + 0.12 * Math.sin(dot.phase + time * dot.speed) : 1
        const alpha = clamp(dot.alpha * twinkle, 0.15, 0.4)
        ctx.beginPath()
        ctx.fillStyle = cyan(alpha * 0.22)
        ctx.arc(dot.x, dot.y, dot.r * 3.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.fillStyle = cyan(alpha)
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2)
        ctx.fill()
      }

      for (const pulse of pulses) {
        const a = dots[pulse.a]
        const b = dots[pulse.b]
        if (!a || !b) continue
        const x = a.x + (b.x - a.x) * pulse.t
        const y = a.y + (b.y - a.y) * pulse.t
        const fade = Math.sin(Math.PI * pulse.t)
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 12)
        glow.addColorStop(0, `rgba(226, 249, 255, ${0.35 + 0.45 * fade})`)
        glow.addColorStop(0.4, `rgba(61, 220, 255, ${0.2 + 0.2 * fade})`)
        glow.addColorStop(1, 'rgba(61, 220, 255, 0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, y, 12, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.fillStyle = `rgba(236, 251, 255, ${0.55 + 0.4 * fade})`
        ctx.arc(x, y, 1.9, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const resize = () => {
      width = Math.max(1, window.innerWidth)
      height = Math.max(1, window.innerHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const target = countFor(width, height)
      while (dots.length < target) dots.push(makeDot())
      if (dots.length > target) dots.length = target
      for (const dot of dots) {
        dot.x = clamp(dot.x, 0, width)
        dot.y = clamp(dot.y, 0, height)
      }
      if (reduce) draw(0, false)
    }

    const frame = (now: number) => {
      if (!running) return
      const dt = last ? Math.min(now - last, 50) : 16.6667
      last = now
      draw(dt, true)
      raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running || reduce || document.hidden) return
      running = true
      last = 0
      raf = requestAnimationFrame(frame)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const onPointerMove = (event: PointerEvent) => {
      cursor.x = event.clientX
      cursor.y = event.clientY
      cursor.active = true
    }
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') cursor.active = false
    }
    const onPointerLeave = () => {
      cursor.active = false
    }
    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    const onReduceChange = (event: MediaQueryListEvent) => {
      reduce = event.matches
      if (reduce) {
        stop()
        cursor.active = false
        draw(0, false)
      } else {
        start()
      }
    }

    resize()
    start()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)
    document.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)
    reduceQuery.addEventListener('change', onReduceChange)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
      document.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      reduceQuery.removeEventListener('change', onReduceChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ zIndex: -1 }}
    />
  )
}
