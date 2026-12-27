import { useState, useEffect, useRef } from 'react';
import posters from '../data/posters.json';

export default function Posters() {
  const [rotation, setRotation] = useState(0); // continuous float index
  const [selected, setSelected] = useState(null);
  const [showGrid, setShowGrid] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const count = posters.length;
  const activeIndex = ((Math.round(rotation) % count) + count) % count;
  const activePoster = posters[activeIndex];
  const accent = activePoster?.accent || '#b8f23b';

  const dragRef = useRef({ active: false, startX: 0, startRot: 0, moved: false });
  const targetRotRef = useRef(0);

  // Track viewport width for mobile vs desktop geometry
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Smooth continuous spring loop + gentle idle orbit
  useEffect(() => {
    let raf;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!selected && !showGrid) {
        if (!dragRef.current.active && !isHovered) {
          targetRotRef.current += dt * 0.14;
        }
        setRotation((prev) => {
          const diff = targetRotRef.current - prev;
          const speed = dragRef.current.active ? 0.22 : 0.1;
          return Math.abs(diff) < 0.0005 ? targetRotRef.current : prev + diff * speed;
        });
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [selected, showGrid, isHovered]);

  const jumpTo = (idx) => {
    const current = Math.round(targetRotRef.current);
    const mod = ((current % count) + count) % count;
    let delta = idx - mod;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    targetRotRef.current = current + delta;
  };

  // React's onWheel is passive, so attach the listener by hand to block page scroll
  const sectionRef = useRef(null);
  useEffect(() => {
    const el = sectionRef.current;
    const handleWheel = (e) => {
      if (selected || showGrid) return;
      if (Math.abs(e.deltaY) > 6 || Math.abs(e.deltaX) > 6) {
        e.preventDefault();
        targetRotRef.current += (e.deltaY + e.deltaX) * 0.0028;
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [selected, showGrid]);

  const onPointerDown = (e) => {
    if (selected || showGrid) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startRot: targetRotRef.current,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    const sensitivity = isMobile ? 0.011 : 0.006;
    targetRotRef.current = dragRef.current.startRot - dx * sensitivity;
  };

  const onPointerUp = (e) => {
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <section
      id="posters"
      className="vortex-section"
      ref={sectionRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ '--vortex-accent': accent }}
    >
      {/* Dynamic color-matched ambient wash */}
      <div className="vortex-ambient" aria-hidden="true" />

      {/* Central glowing vanishing-point orb */}
      <div className="vortex-core-glow" aria-hidden="true" />

      {/* Top HUD */}
      <div className="vortex-hud-top">
        <div>
          <span className="vortex-eyebrow">02 / GRAPHIC DESIGN ARCHIVE</span>
          <h2 className="vortex-heading">VORTEX</h2>
        </div>

        <button
          className="vortex-index-btn"
          onClick={(e) => {
            e.stopPropagation();
            setShowGrid((s) => !s);
          }}
        >
          {showGrid ? 'Spiral View' : `Index ${count}`}
        </button>
      </div>

      {/* Main Stage: Grid or 3D Helical Spiral */}
      {showGrid ? (
        <div className="vortex-grid">
          {posters.map((p, i) => (
            <button
              key={p.id}
              className="vortex-grid-card"
              onClick={() => setSelected(p)}
              style={{ borderColor: `${p.accent || accent}66` }}
            >
              <img src={p.image} alt={p.title} />
              <div className="vortex-grid-meta">
                <span>{String(i + 1).padStart(2, '0')} · {p.year}</span>
                <strong>{p.title}</strong>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div
          className="vortex-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {posters.map((poster, i) => {
            let offset = i - rotation;
            offset = ((offset % count) + count * 1.5) % count - count / 2;

            const absOff = Math.abs(offset);
            const maxVisible = isMobile ? 3.5 : 5.2;
            if (absOff > maxVisible) return null;

            const isHero = absOff < 0.45;

            let x, y, z, scale, rotY, rotZ;
            if (isMobile) {
              // Compact centered spiral for phone screens
              const angle = offset * 0.85 - Math.PI * 0.5;
              const radiusX = 135 - Math.min(absOff, 3) * 18;
              const radiusY = 65 - Math.min(absOff, 3) * 8;
              x = isHero ? offset * 140 : Math.cos(angle) * radiusX;
              y = isHero ? 0 : Math.sin(angle) * radiusY - 10;
              z = isHero ? 90 : -absOff * 130;
              scale = isHero ? 1.0 : Math.max(0.42, 0.78 - absOff * 0.14);
              rotY = isHero ? -offset * 14 : -Math.cos(angle) * 22;
              rotZ = isHero ? 0 : Math.sin(angle) * 4;
            } else {
              // Original desktop spiral
              const angle = offset * 0.92 - Math.PI * 0.85;
              const radiusX = 330 - Math.min(absOff, 4) * 34;
              const radiusY = 175 - Math.min(absOff, 4) * 16;
              x = isHero ? -290 + offset * 220 : Math.cos(angle) * radiusX;
              y = isHero ? -15 + offset * 40 : Math.sin(angle) * radiusY;
              z = isHero ? 140 : -absOff * 160;
              scale = isHero ? 1.08 : Math.max(0.28, 0.78 - absOff * 0.12);
              rotY = isHero ? 14 - offset * 20 : -Math.cos(angle) * 28;
              rotZ = isHero ? -2 : Math.sin(angle) * 6;
            }

            const opacity = Math.max(0, 1 - Math.max(0, absOff - 1.2) * (isMobile ? 0.36 : 0.28));

            return (
              <button
                key={poster.id}
                className={`vortex-card ${isHero ? 'is-hero' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  if (isHero) {
                    setSelected(poster);
                  } else {
                    jumpTo(i);
                  }
                }}
                style={{
                  transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
                  opacity,
                  zIndex: Math.round(100 - absOff * 10),
                  borderColor: isHero ? poster.accent || accent : 'rgba(255,255,255,0.18)',
                  boxShadow: isHero
                    ? `0 25px 60px ${poster.accent || accent}55, 0 0 0 1px ${poster.accent || accent}`
                    : '0 12px 30px rgba(0,0,0,0.45)',
                }}
              >
                <img src={poster.image} alt={poster.title} draggable={false} />
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom HUD */}
      <div className="vortex-hud-bottom">
        <div className="vortex-caption">
          <div className="vortex-counter">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </div>
          <div className="vortex-title-row">
            <span className="vortex-dot" style={{ backgroundColor: accent }} />
            <h3 className="vortex-active-title">{activePoster?.title}</h3>
          </div>
          <p className="vortex-meta">
            {activePoster?.style} · {activePoster?.year}
          </p>
          <span className="vortex-hint">
            {isMobile ? 'Swipe to spin · Tap front card to open' : 'Scroll or drag to spin · Click front card to open'}
          </span>
        </div>

        {/* Tick-bar scrubber */}
        <div className="vortex-scrubber">
          {posters.map((p, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={p.id}
                aria-label={`Jump to ${p.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  jumpTo(idx);
                }}
                className={`vortex-tick ${active ? 'is-active' : ''}`}
                style={active ? { backgroundColor: p.accent || accent } : undefined}
              />
            );
          })}
        </div>
      </div>

      {/* Split Case-Study Modal */}
      {selected && (
        <div className="vortex-modal-backdrop" onClick={() => setSelected(null)}>
          <div
            className="vortex-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ borderColor: selected.accent || accent }}
          >
            <div className="vortex-modal-media">
              <img src={selected.image} alt={selected.title} />
            </div>
            <div className="vortex-modal-body">
              <div>
                <div className="vortex-modal-head">
                  <span>{selected.series} · {selected.year}</span>
                  <button className="vortex-close" onClick={() => setSelected(null)}>✕</button>
                </div>
                <h3>{selected.title}</h3>
                <p className="vortex-modal-note">{selected.note}</p>

                <div className="vortex-modal-specs">
                  <div><span>Style</span><strong>{selected.style}</strong></div>
                  <div><span>Tools</span><strong>{selected.tools}</strong></div>
                </div>
              </div>

              {selected.gumroad && (
                <a
                  href={selected.gumroad}
                  target="_blank"
                  rel="noreferrer"
                  className="vortex-modal-cta"
                  style={{ backgroundColor: selected.accent || accent }}
                >
                  View on madebyshifaa ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}