import { useEffect } from 'react'
import type { Tank } from '../types/tank'
import { countryInfo } from '../data'
import { classLabels, formatInt, powerToWeight, statusLabels, tierLabels } from '../utils/format'
import { scoreTank } from '../utils/scoring'
import { RadarChart, type RadarSeries } from './RadarChart'
import { SourceLink } from './SourceLink'
import { StatBar } from './StatBar'

interface TankDetailProps {
  tank: Tank
  selected: boolean
  onClose: () => void
  onToggle: (id: string) => void
}

export function TankDetail({ tank, selected, onClose, onToggle }: TankDetailProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const s = scoreTank(tank)
  const country = countryInfo(tank.country)
  const radarSeries: RadarSeries[] = [
    {
      label: tank.name,
      color: '#4b5d3a',
      axes: [
        { label: '火力', value: s.firepower },
        { label: '装甲', value: s.armor },
        { label: '机动', value: s.speed },
      ],
    },
  ]

  const rows: [string, string][] = [
    ['国家', `${country.flag} ${country.zh}`],
    ['服役年份', tank.endYear ? `${tank.year}—${tank.endYear}` : String(tank.year)],
    ['类型', classLabels[tank.class]],
    ['状态', statusLabels[tank.status]],
    ['收录等级', `${tank.tier} · ${tierLabels[tank.tier] ?? ''}`],
    ['产量', formatInt(tank.production)],
    ['公路速度', `${tank.speed.road} km/h`],
    ['越野速度', tank.speed.offroad ? `${tank.speed.offroad} km/h` : '—'],
    ['车体装甲 前/侧/后', `${tank.armor.hullFront} / ${tank.armor.hullSide} / ${tank.armor.hullRear} mm`],
    ['炮塔正面装甲', `${tank.armor.turretFront} mm`],
    ['主炮', tank.firepower.gunName ?? `${tank.firepower.caliberMm} mm`],
    ['主炮口径', `${tank.firepower.caliberMm} mm`],
    ['穿深', tank.firepower.penetrationMm ? `${tank.firepower.penetrationMm} mm` : '—'],
    ['射速', tank.firepower.rateOfFireRpm ? `${tank.firepower.rateOfFireRpm} 发/分` : '—'],
    ['载弹量', tank.firepower.ammoCapacity ? String(tank.firepower.ammoCapacity) : '—'],
    ['发动机功率', `${tank.mobility.enginePowerHp} hp`],
    ['战斗全重', `${tank.mobility.weightT} t`],
    ['推重比', `${powerToWeight(tank)} hp/t`],
    ['行程', tank.mobility.rangeKm ? `${tank.mobility.rangeKm} km` : '—'],
    ['乘员', `${tank.crew.count} 人`],
    [
      '尺寸 长×宽×高',
      tank.dimensions
        ? `${tank.dimensions.lengthM} × ${tank.dimensions.widthM} × ${tank.dimensions.heightM} m`
        : '—',
    ],
  ]

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={tank.name}>
        <div className="modal__head">
          <div>
            <h2>{tank.name}</h2>
            {tank.nativeName && <span className="tank-card__meta">{tank.nativeName}</span>}
          </div>
          <div>
            <button
              className={`btn btn--sm ${selected ? 'btn--ghost' : ''}`}
              onClick={() => onToggle(tank.id)}
            >
              {selected ? '✓ 已加入对比' : '+ 加入对比'}
            </button>{' '}
            <button className="modal__close" aria-label="关闭" onClick={onClose}>×</button>
          </div>
        </div>

        <div className="modal__body">
          <div>
            <img
              className="modal__image"
              src={tank.image.path}
              alt={tank.image.caption ?? tank.name}
              onError={(e) => {
                e.currentTarget.src = './images/placeholder.svg'
              }}
            />
            <p className="footnote">{tank.image.caption}</p>
            <p className="source-link">
              图片来源：<SourceLink href={tank.image.source}>{tank.image.source}</SourceLink>
              <br />
              许可：{tank.image.license}
              {tank.image.author ? ` · 作者：${tank.image.author}` : ''}
            </p>
            <RadarChart series={radarSeries} />
            <StatBar label="速度" score={s.speed} raw={`${tank.speed.road} km/h`} />
            <StatBar label="装甲" score={s.armor} raw={`${tank.armor.hullFront} mm`} />
            <StatBar label="火力" score={s.firepower} raw={`${tank.firepower.caliberMm} mm`} />
            <p className="footnote">
              评分为相对定位，不含复合装甲、爆炸反应装甲与不同弹药类型的差异。
            </p>
          </div>

          <div>
            {tank.description && (
              <div className="modal__section">
                <h3>简介</h3>
                <p>{tank.description}</p>
              </div>
            )}
            <div className="modal__section">
              <h3>特点</h3>
              <ul className="feature-list">
                {tank.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div className="modal__section">
              <h3>性能参数</h3>
              <table className="spec-table">
                <tbody>
                  {rows.map(([label, value]) => (
                    <tr key={label}>
                      <th>{label}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal__section">
              <h3>参考资料</h3>
              {tank.references.map((r) => (
                <div key={r.url}>
                  <SourceLink href={r.url}>{r.label}</SourceLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
