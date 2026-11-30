import type { Tank } from '../types/tank'
import { countryInfo } from '../data'
import { classLabels, formatInt, powerToWeight } from '../utils/format'
import { scoreTank } from '../utils/scoring'
import { RadarChart, type RadarSeries } from './RadarChart'

const COLORS = ['#e67e22', '#2980b9', '#27ae60', '#8e44ad']

interface CompareViewProps {
  tanks: Tank[]
}

export function CompareView({ tanks }: CompareViewProps) {
  if (tanks.length < 2) {
    return (
      <div className="empty-state">
        请先在图鉴或时间线中选择至少 2 辆坦克，再切换到此页进行对比。
      </div>
    )
  }

  const series: RadarSeries[] = tanks.map((t, i) => {
    const s = scoreTank(t)
    return {
      label: t.name,
      color: COLORS[i % COLORS.length],
      axes: [
        { label: '火力', value: s.firepower },
        { label: '装甲', value: s.armor },
        { label: '机动', value: s.speed },
      ],
    }
  })

  const rows: [string, (t: Tank) => string][] = [
    ['国家', (t) => `${countryInfo(t.country).flag} ${countryInfo(t.country).zh}`],
    ['年份', (t) => String(t.year)],
    ['类型', (t) => classLabels[t.class]],
    ['公路速度', (t) => `${t.speed.road} km/h`],
    ['越野速度', (t) => (t.speed.offroad ? `${t.speed.offroad} km/h` : '—')],
    ['车体/炮塔正面', (t) => `${t.armor.hullFront} / ${t.armor.turretFront} mm`],
    ['主炮', (t) => t.firepower.gunName ?? `${t.firepower.caliberMm} mm`],
    ['穿深', (t) => (t.firepower.penetrationMm ? `${t.firepower.penetrationMm} mm` : '—')],
    ['射速', (t) => (t.firepower.rateOfFireRpm ? `${t.firepower.rateOfFireRpm} 发/分` : '—')],
    ['重量', (t) => `${t.mobility.weightT} t`],
    ['功率', (t) => `${t.mobility.enginePowerHp} hp`],
    ['推重比', (t) => `${powerToWeight(t)} hp/t`],
    ['乘员', (t) => `${t.crew.count} 人`],
    ['产量', (t) => formatInt(t.production)],
  ]

  return (
    <section className="compare-view">
      <div className="compare-view__radar">
        <div>
          <RadarChart series={series} size={320} />
          <div className="radar-legend">
            {series.map((s) => (
              <span className="radar-legend__item" key={s.label}>
                <span className="radar-legend__dot" style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="table-scroll">
        <table className="compare-table">
          <thead>
            <tr>
              <th>指标</th>
              {tanks.map((t, i) => (
                <th key={t.id} style={{ borderTop: `3px solid ${COLORS[i % COLORS.length]}` }}>
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, get]) => (
              <tr key={label}>
                <td>{label}</td>
                {tanks.map((t) => <td key={t.id}>{get(t)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">
        雷达图分数由速度、装甲、火力归一化得到，仅用于相对比较；原始参数见上表。
      </p>
    </section>
  )
}
