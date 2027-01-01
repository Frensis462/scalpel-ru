import { useState } from 'react'
import { buildCopiedLinesRegex } from '@shared/data/regex/copied-lines-regex'
import type { RegexLanguage } from '@shared/data/regex/regex-language'

/** Build a search from copied lines for items without a dedicated mod catalog,
 * including Inscribed Ultimatums. Exclusion examples help distinguish similar mods. */
export function CopiedLinesBuilder({ lang, onApply }: { lang?: RegexLanguage; onApply: (value: string) => void }) {
  const [text, setText] = useState('')
  const [excluded, setExcluded] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [warning, setWarning] = useState(false)
  const ru = lang === 'ru'
  const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean)

  function apply() {
    const result = buildCopiedLinesRegex(lines.filter((_, i) => selected.has(i)), excluded.split(/\r?\n/))
    setWarning(result.collisions)
    if (!result.collisions && result.regex) onApply(result.regex)
  }

  return (
    <details className="p-3 border-b border-border bg-bg-card text-text">
      <summary className="cursor-pointer text-sm">{ru ? 'Создать regex из текста предмета' : 'Build regex from copied item text'}</summary>
      <div className="flex flex-col gap-2 mt-2">
        <label className="text-xs">
          {ru ? 'Вставьте предмет или начертанный Ультиматум и отметьте нужные строки' : 'Paste an item or Inscribed Ultimatum and select the lines to match'}
          <textarea className="block w-full bg-bg border border-border p-2" rows={5} value={text}
            onChange={e => { setText(e.target.value); setSelected(new Set()); setWarning(false) }} />
        </label>
        {lines.map((line, i) => (
          <label key={i} className="flex gap-2 text-xs">
            <input type="checkbox" checked={selected.has(i)} onChange={e => {
              const next = new Set(selected)
              if (e.target.checked) next.add(i)
              else next.delete(i)
              setSelected(next)
              setWarning(false)
            }} />
            {line}
          </label>
        ))}
        <label className="text-xs">
          {ru ? 'Строки, с которыми regex не должен совпадать (необязательно)' : 'Lines to exclude (optional)'}
          <textarea className="block w-full bg-bg border border-border p-2" rows={2} value={excluded}
            onChange={e => { setExcluded(e.target.value); setWarning(false) }} />
        </label>
        {warning && <p role="alert" className="text-xs">{ru ? 'Строки не удалось различить. Уточните выбор.' : 'The lines could not be distinguished. Refine your selection.'}</p>}
        <button type="button" className="primary self-start disabled:opacity-50" disabled={!selected.size} onClick={apply}>
          {ru ? 'Создать regex' : 'Generate regex'}
        </button>
      </div>
    </details>
  )
}
