import { useMemo } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar'
import { relOf } from '../lib/relations'

const FEATURED = [
  ['Qingxiao', 'Ruoyun'], ['Jadie', 'Ruoyun'], ['Aemeath', 'Rover'], ['Changli', 'Jinhsi'],
  ['Augusta', 'Iuno'], ['Carlotta', 'Zani'], ['Lily', 'Rover'], ['Chixia', 'Yangyang'],
]
const key = (a, b) => [a, b].sort().join('|')
const id = (x) => x?.id ?? x

// Starting points shown while nothing is selected; folds into a one-line hint.
export default function Welcome({ open, setOpen, nodes, links, onPick, onPair, onSurprise, onRules }) {
  const byKey = useMemo(() => Object.fromEntries(links.map((l) => [key(id(l.source), id(l.target)), l])), [links])
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes])
  const pairs = FEATURED.map(([a, b]) => [a, b, byKey[key(a, b)]]).filter(([, , l]) => l && l.rel?.type !== 'Crossed paths').slice(0, 6)
  const hubs = useMemo(() => {
    const deg = {}
    for (const l of links) if (l.strongest !== 'scene') { deg[id(l.source)] = (deg[id(l.source)] || 0) + 1; deg[id(l.target)] = (deg[id(l.target)] || 0) + 1 }
    return nodes.filter((n) => n.playable).sort((a, b) => (deg[b.id] || 0) - (deg[a.id] || 0)).slice(0, 7)
  }, [nodes, links])

  if (!open) {
    return (
      <motion.button className="hint" onClick={() => setOpen(true)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        Select a character or a line <span>· where to start?</span>
      </motion.button>
    )
  }
  return (
    <motion.div className="welcome" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ delay: 0.3, type: 'spring', stiffness: 200, damping: 24 }}>
      <button className="close" onClick={() => setOpen(false)} aria-label="Hide">✕</button>
      <h3>Who is who to whom</h3>
      <p className="wl-lead">Every line is a relationship backed by quotes from the game. Hover a line to read it, click to see the evidence.</p>

      <div className="wl-label">Most connected</div>
      <div className="wl-hubs">
        {hubs.map((n, i) => (
          <motion.button key={n.id} onClick={() => onPick(n.id)} title={n.id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 + i * 0.05 }} whileHover={{ y: -3 }}>
            <Avatar node={n} size={40} /><span>{n.id}</span>
          </motion.button>
        ))}
      </div>

      <div className="wl-label">Bonds worth a look</div>
      <div className="wl-pairs">
        {pairs.map(([a, b, l]) => {
          const r = relOf(l)
          return (
            <button key={a + b} className="wl-pair" style={{ '--c': r.color }} onClick={() => onPair(a, b)}>
              <span className="wl-av"><Avatar node={byId[a]} size={24} /><Avatar node={byId[b]} size={24} /></span>
              <span className="wl-names">{a} &amp; {b}<em>{l.rel.name}</em></span>
            </button>
          )
        })}
      </div>

      <div className="wl-actions">
        <button className="pill gold" onClick={onSurprise}>✦ Surprise me</button>
        <button className="pill" onClick={onRules}>How it works</button>
        <span className="wl-keys"><kbd>/</kbd> search · <kbd>Esc</kbd> back</span>
      </div>
    </motion.div>
  )
}
