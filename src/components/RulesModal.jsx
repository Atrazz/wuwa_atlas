import { useState } from 'react'
import { motion } from 'framer-motion'
import { TIERS } from '../lib/tiers'
import { REL_TYPES } from '../lib/relations'

export default function RulesModal({ onClose, meta, onExample }) {
  const [tab, setTab] = useState('rel')
  return (
    <motion.div className="modal-bg" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="modal" onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 26 }}>
        <button className="close" onClick={onClose}>✕</button>
        <h2>How it works</h2>
        <p className="lead">Each line answers two questions: <b>what are they to each other</b> (the relationship) and <b>how do we know</b> (the evidence). Every relationship links back to a quote.</p>

        <div className="modal-tabs">
          <button className={tab === 'rel' ? 'on' : ''} onClick={() => setTab('rel')}>Relationships</button>
          <button className={tab === 'ev' ? 'on' : ''} onClick={() => setTab('ev')}>Evidence</button>
          <button className={tab === 'notes' ? 'on' : ''} onClick={() => setTab('notes')}>Rules &amp; sources</button>
        </div>

        {tab === 'rel' && (
          <>
            <p className="tab-lead">Each pair gets a general type, a specific name (“Old friends”, “Guide in the Domain”) and one line of context.
              <b> Stated in game</b> means the line is written from their own quotes, voice lines, stories or conversations; <b>Inferred</b> means it is read from the quests and affiliations they share.</p>
            <ol className="rules two">
              {REL_TYPES.map((t, i) => (
                <motion.li key={t.key} style={{ '--c': t.color }} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                  <span className="r-icon">{t.icon}</span>
                  <div><h3>{t.key}</h3><p>{t.rule}</p></div>
                </motion.li>
              ))}
            </ol>
          </>
        )}

        {tab === 'ev' && (
          <>
            <p className="tab-lead">Strongest first. When a pair has several kinds, the line takes the strongest (switch the key to <b>Evidence</b> to colour by it).</p>
            <ol className="rules">
              {TIERS.map((t, i) => (
                <motion.li key={t.key} style={{ '--c': t.color }} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <span className="r-icon">{t.icon}</span>
                  <div><h3>{t.label}</h3><p>{t.rule}</p></div>
                </motion.li>
              ))}
            </ol>
          </>
        )}

        {tab === 'notes' && (
          <dl className="rules-notes">
            <dt>Game text</dt>
            <dd>Only a named speaker who brings the other up adds a mention. A passage that merely names two people adds context, never a meeting. Narration and anonymous voices never count.</dd>
            <dt>Crossed paths</dt>
            <dd>Pairs that are only in the same quests, without speaking, are hidden until you turn them on.</dd>
            <dt>Namesakes</dt>
            <dd>When a quest’s cast lists only a qualified name such as “Lily (Rinascita)”, that quest’s lines and name-drops belong to the namesake, not the Resonator.</dd>
            <dt>Bond score</dt>
            <dd>Family 40 · voice line 10 · conversation 6–18 per quest · mention 3 · same quest 1. Sets line thickness, list order and “Connect two”.</dd>
            <dt>Names</dt>
            <dd>Rover’s variants and Yangyang: Xuanling are merged.</dd>
            <dt>Sources</dt>
            <dd><a href={meta.source} target="_blank" rel="noreferrer">Fandom wiki</a>, {meta.pagesParsed} pages, {meta.generated}. Relationship names and game-text passages from Echo Codex (the companion lore map), which cites the <a href="https://mc.yakitahome.com/" target="_blank" rel="noreferrer">WuWa text searcher</a>. Further reading: <a href="https://wuwa.huijiwiki.com/" target="_blank" rel="noreferrer">Huiji wiki</a>.</dd>
          </dl>
        )}
        <button className="pill gold" onClick={onExample}>Example: Qingxiao &amp; Ruoyun →</button>
      </motion.div>
    </motion.div>
  )
}
