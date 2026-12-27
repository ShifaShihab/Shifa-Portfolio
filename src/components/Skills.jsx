import { useState } from 'react';
import skillsData from '../data/skills.json';
import projects from '../data/projects.json';

export default function Skills({ onSelectSkill, activeSkill }) {
  const [localActive, setLocalActive] = useState(null);
  const current = activeSkill !== undefined ? activeSkill : localActive;

  const extractItems = (val) => {
    if (Array.isArray(val)) return val;
    if (val && typeof val === 'object') {
      const foundArray = Object.values(val).find((v) => Array.isArray(v));
      return foundArray || [];
    }
    return [];
  };

  const groups = Array.isArray(skillsData)
    ? skillsData.map((g, i) => ({
        category: g.category || g.title || g.name || g.label || `Group ${i + 1}`,
        items: extractItems(g),
      }))
    : Object.entries(skillsData || {}).map(([category, val]) => ({
        category,
        items: extractItems(val),
      }));

  // Matches skills against each project's stack, repo, live URL, and inferred tech
  const getMatches = (skill) => {
    if (!skill) return [];
    const key = skill.toLowerCase();

    return projects.filter((p) => {
      const stack = (p.stack || []).map((s) => s.toLowerCase());
      if (stack.includes(key)) return true;

      if ((key === 'git' || key === 'github') && p.repo) return true;
      if (key === 'vercel' && p.live?.includes('vercel.app')) return true;
      if (key === 'dart' && stack.includes('flutter')) return true;
      if (key === 'javascript' && (stack.includes('react') || stack.includes('next.js') || stack.includes('vite'))) return true;
      if (key === 'html' && (stack.includes('react') || stack.includes('next.js'))) return true;
      if (key === 'css' && (stack.includes('react') || stack.includes('next.js') || stack.includes('tailwind css'))) return true;
      if (key === 'sha-256' && stack.includes('hashlib')) return true;
      if (key === 'rest apis' && stack.includes('fastapi')) return true;
      if (key === 'python' && (stack.includes('fastapi') || stack.includes('customtkinter') || stack.includes('python'))) return true;

      return false;
    });
  };

  const matches = getMatches(current);
  const showBar = current && matches.length > 0;

  const handleClick = (skill) => {
    const next = current === skill ? null : skill;
    setLocalActive(next);
    if (onSelectSkill) onSelectSkill(next);
  };

  const jumpToProject = (projectName) => {
    const section = document.getElementById('projects');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      const cards = Array.from(document.querySelectorAll('#projects .card'));
      const target = cards.find((c) =>
        c.querySelector('h3')?.textContent?.toLowerCase().includes(projectName.toLowerCase())
      );
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        target.classList.add('card-flash');
        setTimeout(() => target.classList.remove('card-flash'), 1200);
      }
    }, 350);
  };

  return (
    <section id="stack" className={`stack-section ${showBar ? 'has-selection' : ''}`}>
      <div className="stack-header">
        <h2>STACK</h2>
        <p>Tap a skill to see where it shows up.</p>
      </div>

      <div className="stack-table">
        {groups.map((group, idx) => (
          <div
  className="stack-row"
  key={group.category || idx}
  onMouseMove={(e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${e.clientX - r.left}px`);
  }}
>

            <div className="stack-label">
              <span className="stack-num">{String(idx + 1).padStart(2, '0')}</span>
              <h3>{group.category}</h3>
            </div>
            <div className="stack-pills">
              {group.items.map((skill) => {
                const isActive = current === skill;
                const isPlain = getMatches(skill).length === 0;
                return (
                  <button
                    key={skill}
                    type="button"
                    className={`stack-pill ${isActive ? 'is-active' : ''} ${isPlain ? 'is-plain' : ''}`}
                    disabled={isPlain}
                    onClick={() => handleClick(skill)}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {showBar && (
        <div className="stack-result" aria-live="polite">
          <div className="stack-result-left">
            <span className="stack-result-label">USED IN</span>
            <strong className="stack-result-skill">{current}</strong>
          </div>

          <div className="stack-result-list">
            {matches.map((p) => (
              <button
                key={p.name}
                type="button"
                className="stack-project-chip"
                onClick={() => jumpToProject(p.name)}
              >
                <span>{p.name}</span>
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="stack-clear"
            onClick={() => handleClick(current)}
          >
            Clear ✕
          </button>
        </div>
      )}
    </section>
  );
}