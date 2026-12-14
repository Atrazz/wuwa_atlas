import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TIERS } from '../lib/tiers'
import { REL_TYPES, relOf } from '../lib/relations'

// Bottom-left key. The tab picks what the line colours mean and what the rows filter.
export default function Legend({ colorBy, setColorBy, tiers, toggleTier, relTypes, toggleRel, links }) {
  const [min, setMin] = useState(false)
  const relCounts = useMemo(() => {
    const c = {}
    for (const l of links) c[relOf(l).key] = (c[relOf(l).key] || 0) + 1
    return c
  }, [links])
  const tierCounts = useMemo(() => Object.fromEntries(TIERS.map((t) => [t.key, links.filter((l) => l[t.key].length).length])), [links])
  const rel = colorBy === 'relation'

  return (
    <motion.div className={'legend' + (min ? ' min' : '')} initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 2.1, duration: 0.6 }}>
      <div className="legend-tabs">
        <button className={rel ? 'on' : ''} onClick={() => { setColorBy('relation'); setMin(false) }}>Relationship</button>
        <button className={!rel ? 'on' : ''} onClick={() => { setColorBy('evidence'); setMin(false) }}>Evidence</button>
        <button className="legend-min" onClick={() => setMin(!min)} title={min ? 'Show the key' : 'Hide the key'}>{min ? '▴' : '▾'}</button>
      </div>
      <AnimatePresence initial={false} mode="wait">
        {!min && (
          <motion.div key={colorBy} className="legend-body" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {rel ? REL_TYPES.filter((t) => relCounts[t.key]).map((t) => (
              <div key={t.key} className={'legend-row' + (relTypes.has(t.key) ? ' on' : '')} style={{ '--c': t.color }} title={t.rule}>
                <button className="lr-main" onClick={() => toggleRel(t.key)}>
                  <span className="legend-icon">{t.icon}</span>
                  <span className="legend-label">{t.key}</span>
                  <span className="legend-n">{relCounts[t.key]}</span>
                </button>
                <button className="lr-only" onClick={() => toggleRel(t.key, true)} title={`Show only ${t.key} (click again for all)`}>only</button>
              </div>
            )) : TIERS.map((t) => (
              <div key={t.key} className={'legend-row' + (tiers.has(t.key) ? ' on' : '')} style={{ '--c': t.color }} title={t.rule}>
                <button className="lr-main" onClick={() => toggleTier(t.key)}>
                  <span className={'legend-line ' + t.key} />
                  <span className="legend-label">{t.label}</span>
                  <span className="legend-n">{tierCounts[t.key]}</span>
                </button>
              </div>
            ))}
            <div className="legend-foot">{rel ? 'What the pair is to each other. Click to show or hide; “only” to focus.' : 'How we know: the line takes the colour of its strongest evidence.'}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
