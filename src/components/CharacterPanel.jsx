import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar'
import DeepLinks from './DeepLinks'
import { TIERS, ELEMENT, other } from '../lib/tiers'
import { REL_TYPES, relOf, BASIS } from '../lib/relations'

const panelAnim = {
  initial: { x: 460, opacity: 0 },
  animate: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 220, damping: 28 } },
  exit: { x: 460, opacity: 0, transition: { duration: 0.25 } },
}

export default function CharacterPanel({ node, links, nodes, onOpen, onClose }) {
  const [filter, setFilter] = useState(null)
  const [q, setQ] = useState('')
  const [more, setMore] = useState(false)
  const mine = useMemo(() => links
    .filter((l) => (l.source.id ?? l.source) === node.id || (l.target.id ?? l.target) === node.id)
    .sort((a, b) => b.score - a.score), [links, node])
  const max = mine[0]?.score || 1
  const el = ELEMENT[node.attribute] || ELEMENT['']
  const counts = useMemo(() => {
    const c = {}
    for (const l of mine) c[relOf(l).key] = (c[relOf(l).key] || 0) + 1
    return REL_TYPES.filter((t) => c[t.key]).map((t) => ({ ...t, n: c[t.key] }))
  }, [mine])
  const s = q.trim().toLowerCase()
  const shown = mine.filter((l) => (!filter || relOf(l).key === filter) &&
    (!s || other(l, node.id).toLowerCase().includes(s) || (l.rel?.name || '').toLowerCase().includes(s) || (l.rel?.ctx || '').toLowerCase().includes(s)))
  const groups = REL_TYPES.map((t) => ({ t, items: shown.filter((l) => relOf(l).key === t.key) })).filter((g) => g.items.length)
  let k = 0

  return (
    <motion.aside className="panel" {...panelAnim} style={{ '--el': el }}>
      <button className="close" onClick={onClose} aria-label="Close">✕</button>
      <div className="char-hero">
        {node.card && <img className="char-card" src={node.card} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />}
        <div className="char-hero-fade" />
        <div className="char-hero-body">
          <Avatar node={node} size={64} glow />
          <div>
            <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>{node.id}</motion.h2>
            {(node.title || node.zh) && <div className="char-title">{node.title}{node.zh && <span className="zh"> {node.zh}</span>}</div>}
            <div className="chips">
              {node.attribute && <span className="chip el">{node.attribute}</span>}
              {node.weapon && <span className="chip">{node.weapon}</span>}
              {node.rarity > 0 && <span className="chip gold">{'★'.repeat(node.rarity)}</span>}
              {!node.playable && <span className="chip">Story NPC</span>}
              {node.nation && <span className="chip">{node.nation}</span>}
              {node.affiliations?.filter((a) => a !== node.nation).map((a) => <span key={a} className="chip ghost">{a}</span>)}
            </div>
          </div>
        </div>
      </div>

      <div className="cp-scroll">
        {node.intro && (
          <div className={'intro' + (more ? ' open' : '')} onClick={() => setMore(!more)}>
            {node.intro.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
            <span className="intro-more">{more ? 'Less' : 'More'}</span>
          </div>
        )}

        <div className="section-head">
          <span>Relationships</span><span className="count">{mine.length}</span>
          <a className="src" href={node.page} target="_blank" rel="noreferrer">wiki ↗</a>
        </div>
        {counts.length > 0 && (
          <div className="rel-mix" title="Mix of relationship types">
            {counts.map((t) => <motion.i key={t.key} style={{ background: t.color }} initial={{ flexGrow: 0 }} animate={{ flexGrow: t.n }} transition={{ duration: 0.7 }} title={`${t.key}: ${t.n}`} />)}
          </div>
        )}
        <div className="tier-filter">
          <button className={!filter ? 'on' : ''} onClick={() => setFilter(null)}>All</button>
          {counts.map((t) => (
            <button key={t.key} className={filter === t.key ? 'on' : ''} style={{ '--c': t.color }} onClick={() => setFilter(filter === t.key ? null : t.key)} title={t.rule}>
              <i style={{ background: t.color }} />{t.key} <b>{t.n}</b>
            </button>
          ))}
        </div>
        {mine.length > 8 && (
          <div className="cp-search"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filter ${node.id}’s relationships`} /></div>
        )}

        <div className="bond-list">
          {groups.map(({ t, items }) => (
            <section key={t.key} className="bond-group" style={{ '--c': t.color }}>
              <div className="bg-head"><span>{t.icon}</span>{t.key}<small>{items.length}</small></div>
              <ul>
                {items.map((l) => {
                  const o = nodes[other(l, node.id)]
                  return (
                    <motion.li key={o.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(k++ * 0.02, 0.5) }}
                      onClick={() => onOpen(l)} whileHover={{ x: -4 }}>
                      <Avatar node={o} size={38} />
                      <div className="bond-main">
                        <div className="bond-top">
                          <span className="bond-name">{o.id}</span>
                          {l.rel?.name && l.rel.name !== t.key && <span className="bond-rel">{l.rel.name}</span>}
                        </div>
                        {l.rel?.ctx && <div className="bond-ctx">{l.rel.ctx}</div>}
                        <div className="bond-bar"><span style={{ width: `${Math.max(6, (l.score / max) * 100)}%` }} /></div>
                      </div>
                      <div className="bond-tiers">
                        {l.rel?.basis === 'stated' && <span className="basis-dot" title={BASIS.stated.title}>❝</span>}
                        {TIERS.filter((x) => l[x.key].length).map((x) => (
                          <span key={x.key} title={`${x.label}: ${l[x.key].length}`} style={{ color: x.color }}>{x.icon}</span>
                        ))}
                      </div>
                    </motion.li>
                  )
                })}
              </ul>
            </section>
          ))}
          {!shown.length && <div className="empty">Nothing here with the current filters.</div>}
        </div>
        <div className="cp-links"><DeepLinks people={[node]} /></div>
      </div>
    </motion.aside>
  )
}
