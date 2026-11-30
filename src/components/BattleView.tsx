import { useEffect, useState } from 'react'
import { getTankById, tanks } from '../data'
import type { Tank } from '../types/tank'
import {
  simulateBattle,
  TERRAINS,
  type BattleResult,
  type Side,
  type TerrainId,
} from '../utils/battle'
import { BattleResult as BattleResultPanel } from './BattleResult'
import { BattleScene } from './BattleScene'
import { TankSelector } from './TankSelector'

type Phase = 'setup' | 'battle' | 'result'

const resolve = (ids: string[]): Tank[] =>
  ids.map(getTankById).filter((t): t is Tank => Boolean(t))

export function BattleView() {
  const [count, setCount] = useState(3)
  const [redIds, setRedIds] = useState<string[]>([])
  const [blueIds, setBlueIds] = useState<string[]>([])
  const [terrainId, setTerrainId] = useState<TerrainId>('grassland')
  const [phase, setPhase] = useState<Phase>('setup')
  const [result, setResult] = useState<BattleResult | null>(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (phase !== 'battle' || !playing || !result) return
    if (step >= result.events.length) {
      const timer = window.setTimeout(() => {
        setPlaying(false)
        setPhase('result')
      }, 900)
      return () => window.clearTimeout(timer)
    }
    const timer = window.setTimeout(() => setStep((s) => s + 1), 800)
    return () => window.clearTimeout(timer)
  }, [phase, playing, step, result])

  const toggle = (side: Side, id: string) => {
    const setter = side === 'red' ? setRedIds : setBlueIds
    setter((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < count ? [...prev, id] : prev,
    )
  }

  const randomize = (side: Side) => {
    const pool = [...tanks].sort(() => Math.random() - 0.5).slice(0, count).map((t) => t.id)
    ;(side === 'red' ? setRedIds : setBlueIds)(pool)
  }

  const clear = (side: Side) => (side === 'red' ? setRedIds : setBlueIds)([])

  const ready = redIds.length === count && blueIds.length === count

  const start = () => {
    if (!ready) return
    const battle = simulateBattle(resolve(redIds), resolve(blueIds), terrainId)
    setResult(battle)
    setStep(0)
    setPlaying(true)
    setPhase('battle')
  }

  const replay = () => {
    setStep(0)
    setPlaying(true)
    setPhase('battle')
  }

  const reset = () => {
    setPhase('setup')
    setResult(null)
    setStep(0)
    setPlaying(false)
  }

  if (phase !== 'setup' && result) {
    return (
      <div className="battle-view">
        <BattleScene result={result} step={step} />
        {phase === 'battle' ? (
          <div className="battle-controls">
            <div className="battle-progress">
              <div className="battle-progress__fill" style={{ width: `${(step / result.events.length) * 100}%` }} />
            </div>
            <span className="battle-controls__text">{step} / {result.events.length}</span>
            <button
              className="btn btn--sm btn--ghost"
              onClick={() => { setPlaying(false); setStep(result.events.length); setPhase('result') }}
            >
              跳过动画
            </button>
          </div>
        ) : (
          <BattleResultPanel result={result} onReplay={replay} onReset={reset} />
        )}
      </div>
    )
  }

  return (
    <div className="battle-view">
      <section className="battle-setup">
        <h2>⚔️ 坦克对战</h2>
        <p className="battle-setup__intro">双方各选相同数量的坦克，挑一个战场，看看谁能赢。</p>

        <div className="battle-setup__row">
          <div className="battle-setup__block">
            <span className="battle-setup__label">每方坦克数量</span>
            <div className="battle-count">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  className={`battle-count__btn ${count === n ? 'battle-count__btn--active' : ''}`}
                  onClick={() => {
                    setCount(n)
                    setRedIds((prev) => prev.slice(0, n))
                    setBlueIds((prev) => prev.slice(0, n))
                  }}
                >
                  {n}v{n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="battle-setup__block">
          <span className="battle-setup__label">选择战场</span>
          <div className="terrain-grid">
            {TERRAINS.map((t) => (
              <button
                key={t.id}
                className={`terrain-card ${terrainId === t.id ? 'terrain-card--active' : ''}`}
                onClick={() => setTerrainId(t.id)}
              >
                <span className="terrain-card__emoji">{t.emoji}</span>
                <strong>{t.name}</strong>
                <small>{t.desc}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="battle-sides">
          <TankSelector
            side="red" selectedIds={redIds} max={count}
            onToggle={(id) => toggle('red', id)}
            onRandom={() => randomize('red')}
            onClear={() => clear('red')}
          />
          <TankSelector
            side="blue" selectedIds={blueIds} max={count}
            onToggle={(id) => toggle('blue', id)}
            onRandom={() => randomize('blue')}
            onClear={() => clear('blue')}
          />
        </div>

        <div className="battle-setup__footer">
          <span className="battle-setup__hint">
            {ready ? `准备就绪：${count}v${count} · ${TERRAINS.find((t) => t.id === terrainId)?.name}` : `红蓝双方都需选满 ${count} 辆`}
          </span>
          <button className="btn battle-start" disabled={!ready} onClick={start}>开始对战 ⚔️</button>
        </div>
      </section>
    </div>
  )
}
