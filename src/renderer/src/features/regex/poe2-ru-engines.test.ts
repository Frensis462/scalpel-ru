import { describe, expect, it } from 'vitest'
import { getWaystoneMods } from '@shared/data/regex/waystone-mods'
import { getTabletMods } from '@shared/data/regex/tablet-mods'
import { getRelicMods } from '@shared/data/regex/relic-mods'
import { DEFAULT_VENDOR_SETTINGS } from '@shared/data/regex/vendor-toggles'
import { generateRarityRegex } from './rarity-regex'
import { buildVendorRegex } from './vendor-engine'
import { selectedOptionRegex } from './selected-option-regex'
import { generateBoundedValueRegex } from './waystone-number-regex'

describe('PoE2 Russian regex', () => {
  it('distinguishes rarity lines', () => {
    const result = generateRarityRegex({ normal: false, magic: false, rare: true }, 'ru')!
    const re = new RegExp(result.slice(1, -1), 'i')
    expect(re.test('Редкость: Редкий')).toBe(true)
    expect(re.test('Редкость: Обычный')).toBe(false)
  })

  it('uses Russian fragments for every translated modifier', () => {
    for (const mods of [getWaystoneMods('ru'), getTabletMods('ru'), getRelicMods('ru')]) {
      expect(mods.some(m => m.translated)).toBe(true)
      for (const mod of mods.filter(m => m.translated)) {
        expect(new RegExp(mod.regex, 'i').test(mod.text.replaceAll('#', '15').replaceAll('|', '\\n')), String(mod.id)).toBe(true)
      }
    }
  })

  it('places a bounded value next to a Russian mod', () => {
    const mod = getWaystoneMods('ru').find(m => m.id === 355009668)!
    const firstLine = { ...mod, regex: 'повышение шанса' }
    const token = selectedOptionRegex(firstLine, 100, (min, max) => generateBoundedValueRegex(min, max, false, false))
    expect(new RegExp(token, 'i').test('Монстры имеют 145% повышение шанса критического удара')).toBe(true)
    expect(new RegExp(token, 'i').test('Монстры имеют 10% повышение шанса критического удара')).toBe(false)
  })

  it('generates Russian vendor filters', () => {
    const settings = structuredClone(DEFAULT_VENDOR_SETTINGS)
    settings.resistances.fire = true
    settings.resistances.cold = true
    settings.itemMods.maxLife = true
    settings.movementSpeed.move20 = true
    const result = buildVendorRegex(settings, 'ru')
    const re = new RegExp(result.slice(1, -1), 'i')
    expect(re.test('+40% к сопротивлению огню')).toBe(true)
    expect(re.test('+30 к максимуму здоровья')).toBe(true)
    expect(re.test('20% повышение скорости передвижения')).toBe(true)
    expect(re.test('+40% к сопротивлению хаосу')).toBe(false)
  })
})
