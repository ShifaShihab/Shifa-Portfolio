import { useEffect, useRef, useState } from 'react'

const jump = (old) => (Math.max(old, 0) + 1 + Math.floor(Math.random() * 11)) % 12

export default function BugGame() {
  const [s, set] = useState({ bug: -1, hits: 0, ticks: 0, best: 0, running: false, played: false })
  const timer = useRef(null)
  useEffect(() => () => clearInterval(timer.current), [])
  useEffect(() => { if (!s.running) clearInterval(timer.current) }, [s.running])

  const start = () => {
    clearInterval(timer.current)
    set((p) => ({ ...p, bug: jump(0), hits: 0, ticks: 0, running: true, played: true }))
    timer.current = setInterval(() => set((p) => {
      const ticks = p.ticks + 1
      if (ticks >= 40) return { ...p, ticks, bug: -1, running: false, best: Math.max(p.best, p.hits) }
      return { ...p, ticks, bug: ticks % 2 === 0 || p.bug < 0 ? jump(p.bug) : p.bug }
    }), 500)
  }
  const verdict = s.running ? 'Quick, before it ships!' : !s.played ? '20 seconds. How many can you catch?'
    : s.hits >= 15 ? `${s.hits} bugs. You are hired as QA.` : s.hits >= 7 ? `${s.hits} bugs. Not bad at all.` : `${s.hits} bugs. The rest went to production.`

  return (
    <div className="game">
      <div className="spread">
        <span className="display game-title">SQUASH THE BUG</span>
        <span>{s.running ? `${s.hits} squashed · ${20 - Math.floor(s.ticks / 2)}s` : `best: ${s.best}`}</span>
      </div>
      <div className="grid4">
        {Array.from({ length: 12 }, (_, k) => (
          <button key={k} className={`cell ${s.bug === k ? 'has-bug' : ''}`} aria-label={s.bug === k ? 'Bug, squash it' : `Empty square ${k + 1}`}
            onPointerDown={() => s.bug === k && set((p) => ({ ...p, hits: p.hits + 1, bug: -1 }))}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && s.bug === k && set((p) => ({ ...p, hits: p.hits + 1, bug: -1 }))}>
            {s.bug === k && (
              <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#141412" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 16L4 11M11 23H3M12 29L5 35M28 16L36 11M29 23H37M28 29L35 35M16 9L12 3M24 9L28 3" />
                <ellipse cx="20" cy="24" rx="9" ry="11" fill="#141412" /><circle cx="20" cy="11" r="5" fill="#141412" />
              </svg>
            )}
          </button>
        ))}
      </div>
      <div className="spread">
        <span aria-live="polite">{verdict}</span>
        <button className="pill lime" onClick={start}>{s.running ? 'RESTART' : s.played ? 'PLAY AGAIN' : 'START'}</button>
      </div>
    </div>
  )
}
