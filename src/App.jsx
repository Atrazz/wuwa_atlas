import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import raw from './data/graph.json'
import Graph from './components/Graph.jsx'
import Starfield from './components/Starfield.jsx'
import TopBar from './components/TopBar.jsx'
import Legend from './components/Legend.jsx'
import CharacterPanel from './components/CharacterPanel.jsx'
import RelationPanel from './components/RelationPanel.jsx'
import RulesModal from './components/RulesModal.jsx'
import Splash from './components/Splash.jsx'
import Welcome from './components/Welcome.jsx'
import PathFinder from './components/PathFinder.jsx'
import HoverCard from './components/HoverCard.jsx'
import { TIERS } from './lib/tiers'
import { REL_TYPES, relOf } from './lib/relations'

// stable node/link objects so the simulation keeps positions while filtering
const NODES = raw.nodes.map((n) => ({ ...n }))
const NODE_BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]))
const LINKS = raw.links.map((l) => ({ ...l }))
const LINK_KEY = (a, b) => [a, b].sort().join('|')
const LINK_BY_KEY = Object.fromEntries(LINKS.map((l) => [LINK_KEY(l.source, l.target), l]))
const lid = (x) => x?.id ?? x
const CROSSED = 'Crossed paths'

function useSize() {
  const [s, set] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const f = () => set({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return s
}

export default function App() {
  const { w, h } = useSize()
  const [tiers, setTiers] = useState(() => new Set(['family', 'dialogue', 'voiceline', 'mention']))
  const [relTypes, setRelTypes] = useState(() => new Set(REL_TYPES.map((t) => t.key).filter((k) => k !== CROSSED)))
  const [colorBy, setColorBy] = useState('relation')
  const [showNpc, setShowNpc] = useState(true)
  const [groupByNation, setGroupByNation] = useState(false)
  const [selected, setSelected] = useState(null)
  const [link, setLink] = useState(null)
  const [hoverId, setHoverId] = useState(null)
  const [hoverLink, setHoverLink] = useState(null)
  const [rules, setRules] = useState(false)
  const [splash, setSplash] = useState(true)
  const [welcome, setWelcome] = useState(true)
  const [pathOpen, setPathOpen] = useState(false)
  const [path, setPath] = useState(null) // { hops, nodes:Set, links:Set }

  const data = useMemo(() => {
    const links = []
    const deg = {}
    for (const l of LINKS) {
      const vis = TIERS.find((t) => tiers.has(t.key) && l[t.key].length)
      if (!vis || !relTypes.has(relOf(l).key)) continue
      const a = NODE_BY_ID[lid(l.source)], b = NODE_BY_ID[lid(l.target)]
      if (!showNpc && (!a.playable || !b.playable)) continue
      l.vis = vis.key
      links.push(l)
      deg[a.id] = (deg[a.id] || 0) + 1
      deg[b.id] = (deg[b.id] || 0) + 1
    }
    const nodes = NODES.filter((n) => (n.playable ? true : showNpc && deg[n.id]))
    for (const n of nodes) n.deg = deg[n.id] || 0
    return { nodes, links }
  }, [tiers, relTypes, showNpc])

  // keyboard: Esc steps back
  useEffect(() => {
    const f = (e) => {
      if (e.key !== 'Escape') return
      if (rules) setRules(false)
      else if (pathOpen) { setPathOpen(false); setPath(null) }
      else if (link) setLink(null)
      else setSelected(null)
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [rules, link, pathOpen])

  const selectNode = (id) => { setSelected(id); setLink(null); if (id) setWelcome(false) }
  const openLink = (l) => {
    setLink(l); setWelcome(false)
    if (!selected || (lid(l.source) !== selected && lid(l.target) !== selected)) setSelected(lid(l.source))
  }
  const openPair = (a, b) => { const l = LINK_BY_KEY[LINK_KEY(a, b)]; if (l) openLink(l) }

  // "Crossed paths" and the same-quest evidence tier are one rule: turning either on shows the other
  const toggleTier = (k) => setTiers((s) => {
    const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k)
    if (k === 'scene') setRelTypes((r) => { const x = new Set(r); n.has('scene') ? x.add(CROSSED) : x.delete(CROSSED); return x })
    return n.size ? n : s
  })
  const toggleRel = (k, only) => setRelTypes((s) => {
    let n
    if (only) n = s.size === 1 && s.has(k) ? new Set(REL_TYPES.map((t) => t.key).filter((x) => x !== CROSSED)) : new Set([k])
    else { n = new Set(s); n.has(k) ? n.delete(k) : n.add(k) }
    if (!n.size) return s
    setTiers((t) => { const x = new Set(t); n.has(CROSSED) ? x.add('scene') : x.delete('scene'); return x })
    return n
  })

  const surprise = () => {
    const pool = LINKS.filter((l) => l.rel?.basis === 'stated' && l.score > 18 && relTypes.has(relOf(l).key))
    const l = pool[Math.floor(Math.random() * pool.length)]
    if (l) { setSelected(lid(l.source)); openLink(l) }
  }

  const showPath = (hops) => {
    if (!hops) { setPath(null); return }
    setPath({ hops, nodes: new Set(hops.flatMap((x) => [x.from, x.to])), links: new Set(hops.map((x) => x.link)) })
    setSelected(null); setLink(null); setWelcome(false)
  }

  return (
    <div className="app">
      <Starfield />
      <div className="vignette" />
      <div className="graph-layer">
        <Graph
          data={data}
          colorBy={colorBy}
          selected={selected}
          focusLink={link}
          path={path}
          hoverId={hoverId}
          onHover={setHoverId}
          onLinkHover={setHoverLink}
          onSelect={selectNode}
          onLinkSelect={openLink}
          groupByNation={groupByNation}
          width={w}
          height={h}
        />
      </div>

      <TopBar
        nodes={NODES}
        onPick={selectNode}
        showNpc={showNpc} setShowNpc={setShowNpc}
        groupByNation={groupByNation} setGroupByNation={setGroupByNation}
        onRules={() => setRules(true)}
        onPath={() => { setPathOpen(!pathOpen); if (pathOpen) setPath(null) }} pathOpen={pathOpen}
        onSurprise={surprise}
        stats={{ nodes: data.nodes.length, links: data.links.length }}
      />
      <Legend colorBy={colorBy} setColorBy={setColorBy} tiers={tiers} toggleTier={toggleTier}
        relTypes={relTypes} toggleRel={toggleRel} links={LINKS} />

      <AnimatePresence>
        {pathOpen && (
          <PathFinder key="path" nodes={NODES} links={data.links} byId={NODE_BY_ID} start={selected}
            onPath={showPath} onOpen={openLink} onClose={() => { setPathOpen(false); setPath(null) }} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {link ? (
          <RelationPanel key={'L' + lid(link.source) + lid(link.target)} link={link} nodes={NODE_BY_ID}
            perspective={selected} onBack={() => setLink(null)} onClose={() => { setLink(null); setSelected(null) }}
            onPickNode={selectNode} />
        ) : selected ? (
          <CharacterPanel key={'C' + selected} node={NODE_BY_ID[selected]} links={data.links}
            nodes={NODE_BY_ID} onOpen={openLink} onClose={() => setSelected(null)} />
        ) : null}
      </AnimatePresence>

      <HoverCard link={link ? null : hoverLink} node={hoverLink ? null : NODE_BY_ID[hoverId]} links={data.links} />

      <AnimatePresence>
        {!selected && !splash && !pathOpen && (
          <Welcome key="w" open={welcome} setOpen={setWelcome} nodes={NODES} links={LINKS}
            onPick={selectNode} onPair={openPair} onSurprise={surprise} onRules={() => setRules(true)} />
        )}
      </AnimatePresence>

      <AnimatePresence>{rules && <RulesModal onClose={() => setRules(false)} meta={raw} onExample={() => { setRules(false); openPair('Qingxiao', 'Ruoyun') }} />}</AnimatePresence>
      <AnimatePresence>{splash && <Splash onDone={() => setSplash(false)} count={{ n: NODES.length, l: LINKS.length }} />}</AnimatePresence>
    </div>
  )
}
