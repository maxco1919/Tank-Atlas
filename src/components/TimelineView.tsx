import type { Tank } from '../types/tank'
import { decadeOf } from '../utils/format'
import { TankGrid } from './TankGrid'

interface TimelineViewProps {
  tanks: Tank[]
  selectedIds: string[]
  onDetail: (id: string) => void
  onToggle: (id: string) => void
}

export function TimelineView({ tanks, selectedIds, onDetail, onToggle }: TimelineViewProps) {
  const groups = new Map<number, Tank[]>()
  tanks.forEach((t) => {
    const decade = decadeOf(t.year)
    const list = groups.get(decade) ?? []
    list.push(t)
    groups.set(decade, list)
  })

  const decades = Array.from(groups.keys()).sort((a, b) => a - b)

  if (decades.length === 0) {
    return <div className="empty-state">没有符合条件的坦克。</div>
  }

  return (
    <div>
      {decades.map((decade) => (
        <section className="timeline-group" key={decade}>
          <h2 className="timeline-group__title">{decade}s</h2>
          <TankGrid
            tanks={groups.get(decade) ?? []}
            selectedIds={selectedIds}
            onDetail={onDetail}
            onToggle={onToggle}
          />
        </section>
      ))}
    </div>
  )
}
