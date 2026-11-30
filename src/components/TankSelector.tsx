import { useMemo, useState } from 'react'
import { countryInfo, tanks } from '../data'
import type { Side } from '../utils/battle'
import { classLabels } from '../utils/format'
import { scoreTank } from '../utils/scoring'

interface TankSelectorProps {
  side: Side
  selectedIds: string[]
  max: number
  onToggle: (id: string) => void
  onRandom: () => void
  onClear: () => void
}

export function TankSelector({ side, selectedIds, max, onToggle, onRandom, onClear }: TankSelectorProps) {
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tanks
    return tanks.filter((t) =>
      [t.name, t.nativeName ?? '', t.country, ...t.features].join(' ').toLowerCase().includes(q),
    )
  }, [query])

  const full = selectedIds.length >= max

  return (
    <section className={`tank-selector tank-selector--${side}`}>
      <div className="tank-selector__head">
        <div>
          <h3>{side === 'red' ? '🔴 红军' : '🔵 蓝军'}</h3>
          <span className="tank-selector__count">已选 {selectedIds.length} / {max}</span>
        </div>
        <div className="tank-selector__actions">
          <button className="btn btn--sm btn--ghost" onClick={onRandom}>随机</button>
          <button className="btn btn--sm btn--ghost" onClick={onClear}>清空</button>
        </div>
      </div>

      <input
        className="search-input tank-selector__search"
        type="search"
        placeholder="搜索坦克…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={`搜索${side === 'red' ? '红军' : '蓝军'}坦克`}
      />

      <div className="tank-selector__list">
        {list.map((t) => {
          const selected = selectedIds.includes(t.id)
          const s = scoreTank(t)
          const country = countryInfo(t.country)
          return (
            <button
              type="button"
              key={t.id}
              className={`tank-option ${selected ? 'tank-option--selected' : ''}`}
              onClick={() => onToggle(t.id)}
              disabled={!selected && full}
              aria-pressed={selected}
            >
              <img src={t.image.path} alt="" loading="lazy" />
              <span className="tank-option__info">
                <strong>{t.name}</strong>
                <small>{country.flag} {t.year} · {classLabels[t.class]}</small>
                <span className="tank-option__scores">
                  速 {s.speed} · 甲 {s.armor} · 火 {s.firepower}
                </span>
              </span>
              <span className="tank-option__check">{selected ? '✓' : '+'}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
