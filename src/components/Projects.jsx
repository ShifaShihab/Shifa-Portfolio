import { useEffect, useRef, useState } from 'react'
import Zone from './Zone.jsx'
import Img from './Img.jsx'
import projects from '../data/projects.json'

const Links = ({ p }) => (p.repo || p.live) && (
  <div className="chips">
    {p.repo && <a className="pill" href={p.repo} target="_blank" rel="noreferrer">GitHub ↗</a>}
    {p.live && <a className="pill" href={p.live} target="_blank" rel="noreferrer">Live demo ↗</a>}
  </div>
)
const num = (i, p) => `#${String(i + 1).padStart(2, '0')} · ${p.year}`

export default function Projects() {
  const track = useRef(null)
  const dialog = useRef(null)
  const [open, setOpen] = useState(null)
  const p = open === null ? null : projects[open]

  useEffect(() => {
    if (open !== null && !dialog.current.open) dialog.current.showModal()
    document.body.style.overflow = open === null ? '' : 'hidden'
  }, [open])

  const slide = (dir) => {
    const card = track.current.querySelector('article')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.current.scrollBy({ left: dir * (card.offsetWidth + 30), behavior: calm ? 'auto' : 'smooth' })
  }

  return (
    <Zone id="projects" className="projects">
      <div className="spread projects-head">
        <div>
          <div className="kicker">01 / ENGINEERING FOCUS</div>
          <h2 className="display huge">SELECTED WORK</h2>
        </div>
        <div className="chips">
          <button className="round" aria-label="Previous project" onClick={() => slide(-1)}>←</button>
          <button className="round" aria-label="Next project" onClick={() => slide(1)}>→</button>
        </div>
      </div>
      <div className="track" ref={track}>
        {projects.map((x, i) => (
          <article className="card" key={x.name} style={{ background: x.color }}>
            <div className="spread small"><span>{num(i, x)}</span><span>{x.tag}</span></div>
            <h3 className="display">{x.name.toUpperCase()}</h3>
            <div className="shot"><Img src={x.image} alt={`${x.name} screenshot`} /></div>
            <Links p={x} />
            <button className="pill solid" onClick={() => setOpen(i)}>VIEW DETAILS +</button>
          </article>
        ))}
      </div>
      <dialog ref={dialog} aria-label="Project details" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        {p && (
          <div className="modal">
            <div className="spread top">
              <div><div className="kicker">{num(open, p)} · {p.tag}</div><h3 className="display">{p.name.toUpperCase()}</h3></div>
              <button className="round" aria-label="Close details" onClick={() => dialog.current.close()}>✕</button>
            </div>
            <div className="shot framed"><Img src={p.image} alt={`${p.name} screenshot`} /></div>
            {p.description && <p className="desc">{p.description}</p>}
            {p.features.length > 0 && <>
              <div className="kicker">KEY FEATURES</div>
              <ul className="features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </>}
            <div className="chips">{p.stack.map((c) => <span className="tag" key={c}>{c}</span>)}</div>
            <Links p={p} />
          </div>
        )}
      </dialog>
    </Zone>
  )
}
