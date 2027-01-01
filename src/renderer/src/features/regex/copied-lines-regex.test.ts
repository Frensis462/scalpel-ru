import { describe, expect, it } from 'vitest'
import { buildCopiedLinesRegex, copiedLineTemplate } from '@shared/data/regex/copied-lines-regex'

describe('copied item lines', () => {
  it('handles advanced rolls and plain text', () => {
    expect(copiedLineTemplate('+121(120-139) к максимуму здоровья')).toBe('+# к максимуму здоровья')
    const result = buildCopiedLinesRegex(['+121(120-139) к максимуму здоровья'], [])
    const re = new RegExp(result.regex.slice(1, -1), 'i')
    expect(re.test('+95 к максимуму здоровья')).toBe(true)
    expect(re.test('+95 к максимуму маны')).toBe(false)
  })

  it('reports indistinguishable excluded lines', () => {
    expect(buildCopiedLinesRegex(['+12 к максимуму маны'], ['+15 к максимуму маны']).collisions).toBe(true)
  })
})
