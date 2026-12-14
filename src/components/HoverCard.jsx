import { useEffect, useMemo, useState } from 'react'
import Avatar from './Avatar'
import { relOf } from '../lib/relations'
import { other } from '../lib/tiers'

const id = (x) => x?.id ?? x

// Small card next to the cursor: what a line means, or who a character is closest to.
export default function HoverCard({ link, node, links }) {
  const [pos, setPos] = useState({ x: -999, y: -999, over: false })
  useEffect(() => {
    // the graph doesn't report leaving a line when the pointer moves onto a panel, so only show over the map
    const f = (e) => setPos({ x: e.clientX, y: e.clientY, over: e.target.tagName === 'CANVAS' })
    window.addEventListener('pointermove', f)
    return () => window.removeEventListener('pointermove', f)
  }, [])
  const top = useMemo(() => node ? links.filter((l) => id(l.source) === node.id || id(l.target) === node.id).sort((a, b) => b.score - a.score) : [], [node, links])
  if ((!link && !node) || !pos.over || matchMedia('(hover: none)').matches) return null

  const flip = pos.x > window.innerWidth - 320
  const style = { left: flip ? pos.x - 296 : pos.x + 18, top: Math.min(pos.y + 14, window.innerHeight - 170) }

  if (link) {
    const r = relOf(link), a = link.source, b = link.target
    return (
      <div className="hovercard" style={{ ...style, '--c': r.color }}>
        <div className="hc-pair"><Avatar node={a} size={26} /><span>{a.id}</span><i>⟷</i><span>{b.id}</span><Avatar node={b} size={26} /></div>
        <div className="hc-type"><b>{r.icon}</b> {r.key}{link.rel?.name && link.rel.name !== r.key && <em> · {link.rel.name}</em>}</div>
        {link.rel?.ctx && <p>{link.rel.ctx}</p>}
        <small>Click the line for the evidence</small>
      </div>
    )
  }
  return (
    <div className="hovercard" style={style}>
      <div className="hc-node"><Avatar node={node} size={34} /><div><b>{node.id}</b><small>{node.playable ? node.title || node.nation : 'Story NPC'}</small></div></div>
      {top.length > 0 && (
        <ul className="hc-top">
          {top.slice(0, 3).map((l) => {
            const r = relOf(l)
            return <li key={other(l, node.id)} style={{ '--c': r.color }}><i />{other(l, node.id)}<em>{l.rel?.name || r.key}</em></li>
          })}
        </ul>
      )}
      <small>{top.length} connection{top.length === 1 ? '' : 's'} shown · click to open</small>
    </div>
  )
}
