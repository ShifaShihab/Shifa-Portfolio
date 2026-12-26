import { useState } from 'react'

// Tries .png/.jpg/.jpeg/.webp, so you never have to care about the extension.
export default function Img({ src, alt, className, style }) {
  const list = /\.\w{3,4}$/.test(src) ? [src] : ['png', 'jpg', 'jpeg', 'webp', 'PNG', 'JPG'].map((e) => `${src}.${e}`)
  const [state, setState] = useState({ src, i: 0 })
  const i = state.src === src ? state.i : 0
  if (i >= list.length) return <span className={`missing ${className || ''}`} style={style}>{alt || src.split('/').pop()}</span>
  return <img key={list[i]} src={encodeURI(list[i])} alt={alt} className={className} style={style} onError={() => setState({ src, i: i + 1 })} />
}
