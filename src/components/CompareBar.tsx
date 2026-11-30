import type { Tank } from '../types/tank'

interface CompareBarProps {
  selectedTanks: Tank[]
  onRemove: (id: string) => void
  onClear: () => void
  onGoCompare: () => void
  warning?: string | null
  max: number
}

export function CompareBar({ selectedTanks, onRemove, onClear, onGoCompare, warning, max }: CompareBarProps) {
  return (
    <div className="compare-bar">
      <div className="compare-bar__inner">
        <span className="compare-bar__label">对比栏 ({selectedTanks.length}/{max})</span>
        {selectedTanks.length === 0 && (
          <span className="compare-bar__label">在坦克卡片上点击「加入对比」</span>
        )}
        {selectedTanks.map((t) => (
          <span className="compare-chip" key={t.id}>
            {t.name}
            <button aria-label={`移除 ${t.name}`} onClick={() => onRemove(t.id)}>×</button>
          </span>
        ))}
        {warning && <span className="compare-bar__hint">{warning}</span>}
        {selectedTanks.length > 0 && (
          <button className="btn btn--danger btn--sm" onClick={onClear}>清空</button>
        )}
        {selectedTanks.length >= 2 && (
          <button className="btn btn--sm" onClick={onGoCompare}>查看对比 →</button>
        )}
      </div>
    </div>
  )
}
