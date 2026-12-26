import { useState } from 'react'
import me from '../data/profile.json'

const words = ['HELLO!', 'NICE ✳', 'HIRE ME?', 'WOW', 'SHIFA®' , 'HEY', 'HI', 'SUP', 'YO', 'HEY!', 'HI!', 'SUP!', 'YO!', 'HEY?', 'HI?', 'SUP?', 'YO?', 'HELLO?', 'NICE ✳', 'HIRE ME?']
const colors = [['#141412', '#b8f23b'], ['#ffd22b', '#141412'], ['#f6f2eb', '#141412']]
const any = (a) => a[Math.floor(Math.random() * a.length)]

export default function Contact() {
  const [stickers, setStickers] = useState([])
  const add = (x, y) => {
    const [bg, color] = any(colors)
    setStickers((s) => [...s, { id: Date.now() + Math.random(), x, y, bg, color, r: Math.random() * 40 - 20, text: any(words) }].slice(-30))
  }
  const stamp = (e) => {
    if (e.target.closest('a,button')) return
    const r = e.currentTarget.getBoundingClientRect()
    add(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
  }
  return (
    <footer id="contact" className="pad" onClick={stamp}>
      <h2 className="display giant">SAY HELLO</h2>
      <div className="chips">
        <span>Click anywhere down here to leave a sticker.</span>
        <button className="pill yellow" onClick={() => add(10 + Math.random() * 80, 10 + Math.random() * 80)}>ADD STICKER</button>
        <button className="pill" onClick={() => setStickers([])}>CLEAR</button>
      </div>
      {stickers.map((k) => <span key={k.id} aria-hidden="true" className="display sticker" style={{ left: `${k.x}%`, top: `${k.y}%`, background: k.bg, color: k.color, transform: `translate(-50%,-50%) rotate(${k.r}deg)` }}>{k.text}</span>)}
      <div className="links">
        <a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href={me.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href="https://www.instagram.com/sshifaah" target="_blank" rel="noreferrer">
  Instagram ↗
</a>
<a href="tel:+918281240137">
  Contact No
</a>

      </div>
    </footer>
  )
}
