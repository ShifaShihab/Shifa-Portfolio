import { useEffect, useState } from 'react'
import me from './data/profile.json'
import Img from './components/Img.jsx'
import NameCanvas from './components/NameCanvas.jsx'
import BugGame from './components/BugGame.jsx'
import Zone from './components/Zone.jsx'
import Skills from './components/Skills.jsx'
import Projects from './components/Projects.jsx'
import Posters from './components/Posters.jsx'
import Contact from './components/Contact.jsx'

const saved = () => { try { return localStorage.getItem('theme') } catch { return null } }

export default function App() {
  const [theme, setTheme] = useState(saved() || 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* private mode */ }
  }, [theme])

  return (
    <>
      <nav>
        <div><div className="display logo">SHIFA SHIHAB</div><div className="sub">CS Student · {me.location}</div></div>
        <div className="menu"><a href="#projects">PROJECTS</a><a href="#stack">STACK</a><a href="#posters">POSTERS</a></div>
        <div className="chips">
          <button className="pill" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'LIGHT' : 'DARK'}</button>
          <a className="pill lime" href="#contact">SAY HELLO →</a>
        </div>
      </nav>

      <header>
        <h1 className="sr">Shifa Shihab</h1>
        <div className="hero-left">
          <NameCanvas lines={me.name} theme={theme} />
          <div className="hint">↑ move across my name, click to scatter it</div>
        </div>
        <div className="hero-right">
          <div className="portrait">
            <img src="/profile.png" alt="Shifa Shihab" />

            <div className="badge" role="img" aria-label={`Graduating in ${me.gradYear}`}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <defs><path id="ring" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" /></defs>
                <text fontSize="11.5"><textPath href="#ring" textLength="228">CLASS OF {me.gradYear} ✳ CSE ✳ </textPath></text>
              </svg>
              <span className="display">’{me.gradYear.slice(-2)}</span>
            </div>
          </div>
          <p>{me.intro}</p>
          <div className="chips">
            <a className="pill ink" href="#projects">SEE PROJECTS</a>
            <a className="pill" href="#posters">SEE POSTERS</a>
          </div>
        </div>
      </header>

      <main>
        <Zone className="manifesto" showBlob={false}>
          <div className="display shout">
            <div>I BUILD <mark className="lime">APPS</mark></div>
            <div>I SHIP <mark className="yellow">BACKENDS</mark></div>
            <div>I DESIGN <mark className="cream">POSTERS</mark></div>
          </div>
          <BugGame />
        </Zone>
        <Skills />
        <Projects />
        <Posters />
      </main>
      <Contact />
    </>
  )
}
