import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar'
import { findPath, relOf } from '../lib/relations'

function Picker({ nodes, value, onChange, placeholder, focus }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const box = useRef()
  useEffect(() => { if (focus) box.current?.focus() }, [focus])
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (s ? nodes.filter((n) => n.id.toLowerCase().includes(s)) : nodes.filter((n) => n.playable)).slice(0, 7)
  }, [q, nodes])
  const pick = (n) => { onChange(n.id); setQ(''); setOpen(false) }
  return (
    <div className="pf-picker">
      {value && !open ? (
        <button className="pf-chosen" onClick={() => setOpen(true)}><Avatar node={nodes.find((n) => n.id === value)} size={26} />{value}</button>
      ) : (
        <input ref={box} autoFocus={open} value={q} placeholder={placeholder} onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => e.key === 'Enter' && hits[0] && pick(hits[0])} />
      )}
      {open && (
        <ul className="search-drop">
          {hits.map((n) => <li key={n.id} onMouseDown={() => pick(n)}><Avatar node={n} size={24} /><span className="sd-name">{n.id}</span></li>)}
        </ul>
      )}
    </div>
  )
}

// "How are these two connected?": the shortest chain of relationships, preferring strong ones.
export default function PathFinder({ nodes, links, byId, start, onPath, onOpen, onClose }) {
  const [a, setA] = useState(start || null)
  const [b, setB] = useState(null)
  const hops = useMemo(() => (a && b && a !== b ? findPath(links, a, b) : null), [a, b, links])
  useEffect(() => { onPath(hops) }, [hops])

  return (
    <motion.div className="pathfinder" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <button className="close" onClick={onClose} aria-label="Close">✕</button>
      <div className="pf-title">How are they connected?</div>
      <div className="pf-row">
        <Picker nodes={nodes} value={a} onChange={setA} placeholder="First character" focus={!a} />
        <button className="pf-swap" onClick={() => { setA(b); setB(a) }} title="Swap">⇄</button>
        <Picker nodes={nodes} value={b} onChange={setB} placeholder="Second character" focus={!!a && !b} />
      </div>
      {a && b && a !== b && (
        hops ? (
          <div className="pf-chain">
            <span className="pf-node"><Avatar node={byId[a]} size={34} /><b>{a}</b></span>
            {hops.map((h, i) => {
              const r = relOf(h.link)
              return (
                <motion.span key={i} className="pf-step" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.12 }}>
                  <button className="pf-rel" style={{ '--c': r.color }} onClick={() => onOpen(h.link)} title={h.link.rel?.ctx}>
                    <i />{h.link.rel?.name || r.key}
                  </button>
                  <span className="pf-node"><Avatar node={byId[h.to]} size={34} /><b>{h.to}</b></span>
                </motion.span>
              )
            })}
          </div>
        ) : <div className="pf-none">No chain between them with the current filters.</div>
      )}
      {a && b && hops && <div className="pf-foot">{hops.length} step{hops.length === 1 ? '' : 's'} · strongest bonds preferred · click a relationship to read it</div>}
    </motion.div>
  )
}
