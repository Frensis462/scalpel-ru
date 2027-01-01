import { solveFragment } from './ru/fragment.mjs'

/** Convert copied advanced tooltip values to the same placeholders used by the
 * mod lists. Keep signs and percent markers as literal text. */
export function copiedLineTemplate(line: string): string {
  return line
    .replace(/(\d+(?:\.\d+)?)\([+-]?\d+(?:\.\d+)?\s*[-—–]\s*[+-]?\d+(?:\.\d+)?\)/g, '$1')
    .replace(/\d+(?:\.\d+)?/g, '#')
    .trim()
}

function literalPattern(template: string): string {
  return template.split('#')
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\d+(\\.\\d+)?')
}

export function buildCopiedLinesRegex(lines: string[], excluded: string[]): { regex: string; collisions: boolean } {
  const foreign = excluded.map(copiedLineTemplate).filter(Boolean)
  let collisions = false
  const patterns = lines.map(copiedLineTemplate).filter(Boolean).map(template => {
    const pattern = foreign.length ? solveFragment(template, foreign) : literalPattern(template)
    const re = new RegExp(pattern, 'i')
    if (foreign.some(line => re.test(line.replaceAll('#', '15')))) collisions = true
    return pattern
  })
  return { regex: patterns.map(p => `"${p}"`).join(' '), collisions }
}
