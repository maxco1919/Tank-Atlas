import type { Tank } from '../types/tank'
import { TankCard } from './TankCard'

interface TankGridProps {
  tanks: Tank[]
  selectedIds: string[]
  onDetail: (id: string) => void
  onToggle: (id: string) => void
}

export function TankGrid({ tanks, selectedIds, onDetail, onToggle }: TankGridProps) {
  if (tanks.length === 0) {
    return <div className="empty-state">没有符合条件的坦克，试着调整筛选条件。</div>
  }

  return (
    <div className="tank-grid">
      {tanks.map((t) => (
        <TankCard
          key={t.id}
          tank={t}
          selected={selectedIds.includes(t.id)}
          onDetail={onDetail}
          onToggle={onToggle}
        />
      ))}
    </div>
  )
}
