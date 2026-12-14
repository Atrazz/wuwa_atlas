// Relationship types, shared with Echo Codex (WuwaLore scripts/bond_types.json).
// Each pair has rel = { type, name, ctx, basis, cited, gameText }: the general type below, a specific name
// ("Old friends", "Guide in the Domain"), one line of context, and whether that line is stated in the
// game text or inferred from shared quests and affiliations.
export const REL_TYPES = [
  { key: 'Family', color: '#f2c86b', icon: '◆', rule: 'Relatives, guardians and wards, or a bond the game treats as kinship.' },
  { key: 'Other self', color: '#ffd9a8', icon: '◐', rule: 'Two names for one being, such as a persona or a vessel.' },
  { key: 'Close friends', color: '#ff7eb6', icon: '❤', rule: 'Childhood friends, inseparable companions, people who travel together.' },
  { key: 'Friends', color: '#ffb3d1', icon: '✿', rule: 'Friendly on screen or in their own words.' },
  { key: 'Allies', color: '#5ee6ff', icon: '⚔', rule: 'Fight, investigate or work side by side for a shared goal.' },
  { key: 'Mentor & student', color: '#9be37a', icon: '✎', rule: 'One teaches, trains or guides the other.' },
  { key: 'Colleagues', color: '#6f9dff', icon: '▣', rule: 'Same organisation or line of work.' },
  { key: 'Superior & subordinate', color: '#b38cff', icon: '♜', rule: 'One gives the other orders.' },
  { key: 'Rivals', color: '#ffa94d', icon: '⚡', rule: 'Competing, sparring, or at odds without being enemies.' },
  { key: 'Enemies', color: '#ff5468', icon: '✕', rule: 'On opposite sides of a fight.' },
  { key: 'Acquaintances', color: '#a9b6cc', icon: '○', rule: 'They have met or know of each other; nothing closer is shown.' },
  { key: 'Mentioned in game text', color: '#d4a6ff', icon: '✦', rule: 'A named speaker in the game text brings the other up. A mention does not mean they have met.' },
  { key: 'Crossed paths', color: '#5f6b80', icon: '·', rule: 'In the same quests without speaking. Hidden until you turn it on.' },
]
export const REL = Object.fromEntries(REL_TYPES.map((t) => [t.key, t]))
export const relOf = (l) => REL[l.rel?.type] || REL.Acquaintances
export const relColor = (l) => relOf(l).color

export const BASIS = {
  stated: { label: 'Stated in game', title: 'Written from their own quotes, voice lines, stories or conversations' },
  inferred: { label: 'Inferred', title: 'Read from the quests and affiliations they share' },
}

// Shortest chain between two characters, preferring strong bonds (Dijkstra on 1 / score).
export function findPath(links, from, to) {
  const id = (x) => x?.id ?? x
  const adj = {}
  for (const l of links) {
    const a = id(l.source), b = id(l.target), w = 1 + 40 / (1 + l.score)
    ;(adj[a] ||= []).push([b, w, l]); (adj[b] ||= []).push([a, w, l])
  }
  const dist = { [from]: 0 }, prev = {}, done = new Set()
  while (true) {
    let u = null
    for (const k in dist) if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k
    if (u === null) return null
    if (u === to) break
    done.add(u)
    for (const [v, w, l] of adj[u] || []) {
      if (dist[u] + w < (dist[v] ?? Infinity)) { dist[v] = dist[u] + w; prev[v] = [u, l] }
    }
  }
  const hops = []
  for (let v = to; v !== from; v = prev[v][0]) hops.unshift({ from: prev[v][0], to: v, link: prev[v][1] })
  return hops
}
