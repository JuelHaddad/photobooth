import { useEffect, useRef } from 'react'
import type { Mode } from './config/modes'

interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string }

export default function Background({ mode, paused }: { mode: Mode; paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, colors = mode.background.sparks
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, last = performance.now(), next = 0.6
    let sparks: Spark[] = []
    const dust = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, s: 0.008 + Math.random() * 0.02, p: Math.random() * 6 }))
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      g.clearRect(0, 0, w, h)
      for (const d of dust) {
        d.y += d.s * dt; if (d.y > 1.02) d.y = -0.02
        g.globalAlpha = 0.35 + 0.3 * Math.sin(now / 900 + d.p); g.fillStyle = colors[0]
        g.beginPath(); g.arc(d.x * w + Math.sin(now / 2600 + d.p) * 14, d.y * h, d.r, 0, 7); g.fill()
      }
      next -= dt
      if (next < 0 && !calm) {
        next = 2.2 + Math.random() * 2.5
        const x = w * (0.1 + Math.random() * 0.8), y = h * (0.08 + Math.random() * 0.32), color = colors[Math.floor(Math.random() * colors.length)], power = 60 + Math.random() * 60
        for (let i = 0; i < 46; i++) {
          const a = (i / 46) * Math.PI * 2, v = power * (0.55 + Math.random() * 0.5), max = 2 + Math.random() * 1.4
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max, color })
        }
      }
      sparks = sparks.filter(s => (s.life += dt) < s.max)
      for (const s of sparks) {
        s.vx *= 1 - 0.9 * dt; s.vy = s.vy * (1 - 0.9 * dt) + 16 * dt; s.x += s.vx * dt; s.y += s.vy * dt
        g.globalAlpha = (1 - s.life / s.max) * 0.75; g.fillStyle = s.color
        g.beginPath(); g.arc(s.x, s.y, 1.8, 0, 7); g.fill()
      }
      g.globalAlpha = 1
      if (!calm) raf = requestAnimationFrame(draw)
    }
    const size = () => {
      const r = Math.min(devicePixelRatio, 1.5); w = innerWidth; h = innerHeight
      c.width = w * r; c.height = h * r; g.setTransform(r, 0, 0, r, 0, 0)
      if (calm) draw(performance.now())
    }
    size(); addEventListener('resize', size)
    if (!paused && !calm) raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [mode, paused])
  const [a, b, d] = mode.background.sky
  return <div className="backdrop" style={{ background: `linear-gradient(${a}, ${b} 55%, ${d})` }}><canvas ref={ref} /></div>
}
