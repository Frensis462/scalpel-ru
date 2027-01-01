// Adapted from PoB Redux's solveShortestFragment.
// https://github.com/pobredux/pob-redux/blob/master/src/lib/regex/fragment.ts
// MIT license notice is in scripts/licenses/pob-redux.txt.
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Keep fragments within one static chunk so numeric bounds can be attached
// on the correct side by Scalpel's existing value builder.
export function solveFragment(text, foreign) {
  const chunks = text.split(/[|#]/).filter(s => /\p{L}/u.test(s))
  const candidates = new Set()
  for (const chunk of chunks) {
    for (let len = 3; len <= Math.min(32, chunk.length); len++) {
      for (let i = 0; i + len <= chunk.length; i++) {
        const sub = chunk.slice(i, i + len)
        if (/\p{L}/u.test(sub) && sub.trim() === sub) candidates.add(escape(sub))
      }
    }
    const pieces = []
    for (const word of chunk.matchAll(/\p{L}+/gu)) {
      const w = word[0]
      if (w.length < 3) continue
      pieces.push({ pos: word.index, text: w.slice(0, 3) })
      if (w.length >= 4) pieces.push({ pos: word.index + w.length - 3, text: w.slice(-3) })
    }
    for (const a of pieces) for (const b of pieces) {
      if (b.pos > a.pos + a.text.length) candidates.add(`${escape(a.text)}.*${escape(b.text)}`)
    }
  }
  const targets = ['0', '15', '100'].map(n => text.replaceAll('#', n).replaceAll('|', '\n'))
  const others = foreign.flatMap(s => ['0', '15', '100'].map(n => s.replaceAll('#', n).replaceAll('|', '\n')))
  const ordered = [...candidates].sort((a,b) => a.length - b.length || a.localeCompare(b))
  for (const candidate of ordered) {
    const re = new RegExp(candidate, 'i')
    if (targets.every(s => re.test(s)) && !others.some(s => re.test(s))) return candidate
  }
  // Identical displayed lines cannot be distinguished by a search regex.
  return escape(chunks[0]?.trim() ?? '')
}
