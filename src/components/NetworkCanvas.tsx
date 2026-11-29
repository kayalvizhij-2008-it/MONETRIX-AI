import { useEffect, useRef } from 'react'

type Node3D = {
  x: number
  y: number
  z: number
  size: number
  gold: boolean
  label?: string
}

type Edge = { a: number; b: number; strength: number }

type Packet = { edge: number; progress: number; speed: number }

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A projected 3D transaction network drawn on canvas: rotating node field,
 * emerald packets flowing along links, a few gold nodes as high-value exits.
 * Pointer position tilts the field; reduced-motion renders a static frame.
 */
export function NetworkCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const random = mulberry32(20261129)
    const nodes: Node3D[] = []
    const edges: Edge[] = []
    const packets: Packet[] = []

    // Deterministic node cloud biased toward a sphere shell, with an inner core.
    for (let i = 0; i < 54; i += 1) {
      const inner = i % 5 === 0
      const radius = inner ? 0.35 + random() * 0.25 : 0.75 + random() * 0.35
      const theta = random() * Math.PI * 2
      const phi = Math.acos(2 * random() - 1)
      nodes.push({
        x: Math.sin(phi) * Math.cos(theta) * radius,
        y: Math.cos(phi) * radius,
        z: Math.sin(phi) * Math.sin(theta) * radius,
        size: (inner ? 2.1 : 1.4) + random() * 1.6,
        gold: i % 17 === 3,
      })
    }
    nodes[4].label = 'MULE CLUSTER'
    nodes[21].label = 'CROSS-BORDER EXIT'
    nodes[33].label = 'HIGH-VALUE NODE'

    for (let i = 0; i < nodes.length; i += 1) {
      let connections = 0
      for (let j = i + 1; j < nodes.length && connections < 2; j += 1) {
        if (random() > 0.9) {
          edges.push({ a: i, b: j, strength: 0.4 + random() * 0.6 })
          connections += 1
        }
      }
    }
    edges.slice(0, 26).forEach((_, index) => {
      packets.push({ edge: index * 2, progress: random(), speed: 0.0016 + random() * 0.0026 })
    })

    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let angle = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const project = (node: Node3D, tiltX: number, tiltY: number) => {
      const cosY = Math.cos(angle + tiltY)
      const sinY = Math.sin(angle + tiltY)
      const cosX = Math.cos(tiltX)
      const sinX = Math.sin(tiltX)
      const x1 = node.x * cosY - node.z * sinY
      const z1 = node.x * sinY + node.z * cosY
      const y1 = node.y * cosX - z1 * sinX
      const z2 = node.y * sinX + z1 * cosX
      const spread = Math.min(width, height) * 0.34
      const perspective = 1.9 / (2.5 + z2)
      return {
        x: width / 2 + x1 * spread * perspective,
        y: height / 2 + y1 * spread * perspective,
        depth: z2,
        scale: perspective,
      }
    }

    const draw = () => {
      if (!width || !height) return
      context.clearRect(0, 0, width, height)
      pointer.current.x += (pointer.current.targetX - pointer.current.x) * 0.04
      pointer.current.y += (pointer.current.targetY - pointer.current.y) * 0.04

      const positioned = nodes.map((node) => ({ node, ...project(node, pointer.current.y, pointer.current.x) }))
      const glow = context.createRadialGradient(width * 0.52, height * 0.5, 0, width * 0.52, height * 0.5, Math.min(width, height) * 0.55)
      glow.addColorStop(0, 'rgba(22, 163, 106, 0.16)')
      glow.addColorStop(0.55, 'rgba(21, 59, 43, 0.1)')
      glow.addColorStop(1, 'rgba(11, 13, 12, 0)')
      context.fillStyle = glow
      context.fillRect(0, 0, width, height)

      // Links, dimmed by depth.
      context.lineWidth = 1
      edges.forEach((edge) => {
        const from = positioned[edge.a]
        const to = positioned[edge.b]
        const depth = (from.depth + to.depth) / 2
        const alpha = Math.max(0.03, Math.min(0.34, 0.2 - depth * 0.1))
        context.strokeStyle = `rgba(65, 207, 149, ${alpha})`
        context.beginPath()
        context.moveTo(from.x, from.y)
        context.lineTo(to.x, to.y)
        context.stroke()
      })

      // Flowing packets.
      if (!reduce) {
        packets.forEach((packet) => {
          const edge = edges[packet.edge % edges.length]
          if (!edge) return
          packet.progress += packet.speed
          if (packet.progress > 1) packet.progress = 0
          const from = positioned[edge.a]
          const to = positioned[edge.b]
          if (from.depth + to.depth > 1.3) return
          const x = from.x + (to.x - from.x) * packet.progress
          const y = from.y + (to.y - from.y) * packet.progress
          context.beginPath()
          context.fillStyle = packet.progress > 0.82 ? 'rgba(214, 184, 121, 0.9)' : 'rgba(65, 207, 149, 0.85)'
          context.arc(x, y, 1.6, 0, Math.PI * 2)
          context.fill()
        })
      }

      // Nodes, sorted back to front.
      positioned
        .slice()
        .sort((a, b) => b.depth - a.depth)
        .forEach(({ node, x, y, depth, scale }) => {
          const radius = node.size * scale * 2.1
          const alpha = Math.max(0.18, Math.min(1, 0.72 - depth * 0.3))
          const colour = node.gold ? `rgba(214, 184, 121, ${alpha})` : `rgba(65, 207, 149, ${alpha * 0.92})`
          context.beginPath()
          context.fillStyle = node.gold ? `rgba(214, 184, 121, ${alpha * 0.16})` : `rgba(22, 163, 106, ${alpha * 0.16})`
          context.arc(x, y, radius * 3.4, 0, Math.PI * 2)
          context.fill()
          context.beginPath()
          context.fillStyle = colour
          context.arc(x, y, radius, 0, Math.PI * 2)
          context.fill()
          if (node.gold) {
            context.strokeStyle = `rgba(214, 184, 121, ${alpha * 0.5})`
            context.lineWidth = 0.8
            context.beginPath()
            context.arc(x, y, radius * 2.1, 0, Math.PI * 2)
            context.stroke()
          }
          if (node.label && depth < 0.55) {
            context.fillStyle = `rgba(244, 245, 240, ${Math.min(0.72, alpha)})`
            context.font = "500 8.5px 'JetBrains Mono', monospace"
            context.fillText(node.label, x + radius * 3.2, y - radius * 1.4)
            context.strokeStyle = `rgba(244, 245, 240, ${alpha * 0.28})`
            context.beginPath()
            context.moveTo(x + radius * 1.4, y - radius * 1.8)
            context.lineTo(x + radius * 3, y - radius * 2.1)
            context.stroke()
          }
        })

      if (!reduce) angle += 0.0018
      frame = requestAnimationFrame(draw)
    }

    resize()
    draw()

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.current.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55
      pointer.current.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.45
    }
    const onPointerLeave = () => {
      pointer.current.targetX = 0
      pointer.current.targetY = 0
    }
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className={className} aria-hidden />
}
