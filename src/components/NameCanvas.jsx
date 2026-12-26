import { useEffect, useRef, useState } from 'react'

const W = 800, H = 560
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function NameCanvas({ lines = ['SHIFA', 'SHIHAB'], theme }) {
  const safeLines = Array.isArray(lines) ? lines : String(lines || 'SHIFA SHIHAB').split(' ')
  const ref = useRef(null)
  const api = useRef({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const cv = ref.current
    let dots = [], mouse = null, raf = 0, dead = false
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw) }
    function draw() {
      raf = 0
      const c = cv.getContext('2d'), m = still() ? null : mouse, hot = []
      let moving = false
      c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H)
      c.fillStyle = getComputedStyle(cv).color; c.beginPath()
      for (const d of dots) {
        if (m) {
          const dx = d.x - m.x, dy = d.y - m.y, q = Math.hypot(dx, dy) || 1
          if (q < 90) { const f = ((90 - q) / 90) * 4; d.vx += (dx / q) * f; d.vy += (dy / q) * f }
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.04) * 0.85; d.vy = (d.vy + (d.hy - d.y) * 0.04) * 0.85
        d.x += d.vx; d.y += d.vy
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.05) moving = true
        if (Math.abs(d.x - d.hx) + Math.abs(d.y - d.hy) > 6) { hot.push(d); continue }
        c.moveTo(d.x + 2.7, d.y); c.arc(d.x, d.y, 2.7, 0, 6.3)
      }
      c.fill()
      c.fillStyle = '#6fae0f'; c.beginPath()
      for (const d of hot) { c.moveTo(d.x + 3.2, d.y); c.arc(d.x, d.y, 3.2, 0, 6.3) }
      c.fill()
      if (moving) kick()
    }
    function build() {
      if (dead) return
      const off = document.createElement('canvas'); off.width = W; off.height = H
      const o = off.getContext('2d')
      o.font = '100px Anton, Impact, sans-serif'
      const widest = Math.max(...safeLines.map((l) => o.measureText(l).width))
      const size = Math.min((100 * (W - 8)) / widest, 265)
      o.font = `${size}px Anton, Impact, sans-serif`
      safeLines.forEach((l, i) => o.fillText(l, 0, size * (0.92 + i * 1.03)))
      const px = o.getImageData(0, 0, W, H).data
      dots = []
      for (let y = 3; y < H; y += 6) for (let x = 3; x < W; x += 6)
        if (px[(y * W + x) * 4 + 3] > 128) dots.push({ x, y, hx: x, hy: y, vx: 0, vy: 0 })
      cv.width = W * 2; cv.height = H * 2
      setReady(true); kick()
    }
    const point = (e) => {
      const r = cv.getBoundingClientRect()
      mouse = { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }
      kick()
    }
    api.current = {
      move: point,
      leave: () => { mouse = null; kick() },
      burst: (e) => {
        if (still()) return
        point(e)
        for (const d of dots) {
          const dx = d.x - mouse.x, dy = d.y - mouse.y, q = Math.hypot(dx, dy) || 1, f = 3000 / (q + 80)
          d.vx += (dx / q) * f; d.vy += (dy / q) * f
        }
      },
      kick,
    }
    document.fonts.load('200px Anton').then(build, build)
    return () => { dead = true; cancelAnimationFrame(raf) }
  }, [lines])

  useEffect(() => { api.current.kick?.() }, [theme])

  return (
    <div className="name">
      {!ready && <div aria-hidden="true" className="display name-plain">{safeLines.map((l) => <div key={l}>{l}</div>)}</div>}
      <canvas ref={ref} role="img" aria-label={`${safeLines.join(' ')}, drawn in dots that move away from your pointer`}
        onPointerMove={(e) => api.current.move?.(e)} onPointerDown={(e) => api.current.burst?.(e)} onPointerLeave={() => api.current.leave?.()} />
    </div>
  )
}
