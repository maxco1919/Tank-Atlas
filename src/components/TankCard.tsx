import type { Tank } from '../types/tank'
import { countryInfo } from '../data'
import { classLabels, statusLabels } from '../utils/format'
import { scoreTank } from '../utils/scoring'
import { StatBar } from './StatBar'

interface TankCardProps {
  tank: Tank
  selected: boolean
  onDetail: (id: string) => void
  onToggle: (id: string) => void
}

export function TankCard({ tank, selected, onDetail, onToggle }: TankCardProps) {
  const s = scoreTank(tank)
  const country = countryInfo(tank.country)

  return (
    <article className="tank-card" onClick={() => onDetail(tank.id)}>
      <div className="tank-card__media">
        <img
          src={tank.image.path}
          alt={tank.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = './images/placeholder.svg'
          }}
        />
      </div>
      <div className="tank-card__body">
        <h3 className="tank-card__title">{tank.name}</h3>
        <div className="tank-card__meta">
          <span>{country.flag} {country.zh}</span>
          <span>{tank.year}</span>
          <span>{classLabels[tank.class]}</span>
          <span className={`badge badge--tier-${tank.tier.toLowerCase()}`}>{tank.tier} 级</span>
          <span className="badge">{statusLabels[tank.status]}</span>
        </div>
        <p className="tank-card__features">{tank.features.slice(0, 2).join(' · ')}</p>
        <StatBar label="速度" score={s.speed} raw={`${tank.speed.road} km/h`} />
        <StatBar label="装甲" score={s.armor} raw={`${tank.armor.hullFront} mm`} />
        <StatBar label="火力" score={s.firepower} raw={`${tank.firepower.caliberMm} mm`} />
        <div className="tank-card__actions">
          <button
            className={`btn btn--sm ${selected ? 'btn--ghost' : ''}`}
            aria-label={selected ? '移出对比' : '加入对比'}
            onClick={(e) => {
              e.stopPropagation()
              onToggle(tank.id)
            }}
          >
            {selected ? '✓ 已加入对比' : '+ 加入对比'}
          </button>
        </div>
      </div>
    </article>
  )
}
