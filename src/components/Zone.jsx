// A section with the wobbly blob that follows the cursor.
export default function Zone({ className = '', showBlob = true, children, ...rest }) {
  const follow = (e) => {
    if (!showBlob) return
    const el = e.currentTarget, r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <section {...rest} className={`zone ${className}`} onPointerMove={follow}>
      {showBlob && <div className="blob" aria-hidden="true" />}
      {children}
    </section>
  )
}
