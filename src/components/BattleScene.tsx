import type { BattleEvent, BattleResult, BattleUnit, TerrainId } from '../utils/battle'
import { hpAtStep } from '../utils/battle'

interface BattleSceneProps {
  result: BattleResult
  step: number
}

const GROUND: Record<TerrainId, string> = {
  forest: '#cfd9b8',
  mountain: '#d3d1c7',
  valley: '#c6d9d0',
  grassland: '#d9dca9',
  desert: '#e8d6a8',
}

const GROUND_TOP = 210

function shortName(name: string): string {
  return name.length > 7 ? `${name.slice(0, 7)}…` : name
}

/** 远景：画在地面之前，底部会被地面自然遮住。 */
function backdrop(terrain: TerrainId) {
  if (terrain === 'mountain') {
    return (
      <g opacity="0.7">
        <polygon points="40,235 180,80 320,235" fill="#9a9d94" />
        <polygon points="290,235 430,105 570,235" fill="#858a80" />
        <polygon points="540,235 670,90 800,235" fill="#9a9d94" />
        <polygon points="150,120 180,80 210,120 190,110 170,125" fill="#f4f1e8" opacity="0.8" />
      </g>
    )
  }
  if (terrain === 'desert') {
    return <circle cx="700" cy="72" r="34" fill="#e0a94a" opacity="0.75" />
  }
  return null
}

/** 地面装饰：画在地面之后，根部落在实际地面上。 */
function foreground(terrain: TerrainId) {
  switch (terrain) {
    case 'forest':
      return [70, 170, 280, 390, 510, 630, 740].map((x, i) => (
        <g key={x} opacity="0.6">
          <rect x={x - 3} y={GROUND_TOP + 18} width="6" height="24" fill="#7a6244" />
          <polygon points={`${x},${GROUND_TOP - 2} ${x - 20},${GROUND_TOP + 30} ${x + 20},${GROUND_TOP + 30}`} fill="#5f7a48" />
          <polygon points={`${x},${GROUND_TOP - 24} ${x - 15},${GROUND_TOP + 12} ${x + 15},${GROUND_TOP + 12}`} fill="#6f8258" />
          {i % 2 === 1 && <circle cx={x + 22} cy={GROUND_TOP + 34} r="4" fill="#7a8f54" />}
        </g>
      ))
    case 'valley':
      return (
        <g>
          <path d={`M0 ${GROUND_TOP + 44} Q 200 ${GROUND_TOP + 12} 400 ${GROUND_TOP + 50} T 800 ${GROUND_TOP + 38} L 800 ${GROUND_TOP + 96} L 0 ${GROUND_TOP + 96} Z`} fill="#8fb9c4" opacity="0.8" />
          <path d={`M0 ${GROUND_TOP + 62} Q 200 ${GROUND_TOP + 30} 400 ${GROUND_TOP + 68} T 800 ${GROUND_TOP + 56}`} fill="none" stroke="#fff" strokeWidth="3" opacity="0.5" />
        </g>
      )
    case 'grassland':
      return [60, 145, 235, 330, 430, 525, 620, 715, 780].map((x) => (
        <g key={x} opacity="0.55" stroke="#7d8f4e" strokeWidth="2">
          <line x1={x} y1={GROUND_TOP + 22} x2={x - 6} y2={GROUND_TOP + 4} />
          <line x1={x + 7} y1={GROUND_TOP + 22} x2={x + 12} y2={GROUND_TOP + 6} />
        </g>
      ))
    case 'desert':
      return (
        <g>
          <path d={`M0 ${GROUND_TOP + 40} Q 150 ${GROUND_TOP + 6} 320 ${GROUND_TOP + 42} T 800 ${GROUND_TOP + 34} L 800 ${GROUND_TOP + 70} L 0 ${GROUND_TOP + 70} Z`} fill="#d9be83" opacity="0.85" />
          <path d={`M380 ${GROUND_TOP + 60} Q 520 ${GROUND_TOP + 28} 800 ${GROUND_TOP + 58} L 800 ${GROUND_TOP + 86} L 380 ${GROUND_TOP + 86} Z`} fill="#cdb078" opacity="0.7" />
        </g>
      )
    case 'mountain':
      return [90, 240, 400, 560, 710].map((x) => (
        <g key={x} opacity="0.5">
          <ellipse cx={x} cy={GROUND_TOP + 32} rx="26" ry="9" fill="#8a8e84" />
          <polygon points={`${x - 14},${GROUND_TOP + 30} ${x - 6},${GROUND_TOP + 14} ${x + 8},${GROUND_TOP + 30}`} fill="#9a9d94" />
        </g>
      ))
  }
}

function position(unit: BattleUnit, units: BattleUnit[], advance: number) {
  const sameSide = units.filter((u) => u.side === unit.side)
  const index = sameSide.findIndex((u) => u.uid === unit.uid)
  const count = sameSide.length
  const y = count === 1 ? 310 : 250 + (index * 120) / (count - 1)
  const x = unit.side === 'red' ? 130 + advance * 90 : 670 - advance * 90
  return { x, y }
}

function muzzleOf(unit: BattleUnit, units: BattleUnit[], advance: number) {
  const p = position(unit, units, advance)
  return {
    x: p.x + (unit.side === 'red' ? 56 : -56),
    y: p.y - 10,
  }
}

function TankSprite({
  unit,
  units,
  advance,
  hp,
  firing,
  hit,
}: {
  unit: BattleUnit
  units: BattleUnit[]
  advance: number
  hp: number
  firing: boolean
  hit: boolean
}) {
  const { x, y } = position(unit, units, advance)
  const color = unit.side === 'red' ? '#a4423a' : '#3b6390'
  const dead = hp <= 0
  const hpWidth = (60 * Math.max(0, hp)) / 100
  const hpColor = hp > 50 ? '#6f8258' : hp > 25 ? '#d9a441' : '#c0554a'

  return (
    <g className={`tank-sprite ${dead ? 'tank-sprite--dead' : ''} ${firing ? 'tank-sprite--firing' : ''} ${hit ? 'tank-sprite--hit' : ''}`}>
      <g transform={`translate(${x},${y})`}>
        <g transform={unit.side === 'blue' ? 'scale(-1,1)' : undefined}>
          <ellipse cx="0" cy="23" rx="34" ry="5" fill="#0002" />
          <rect x="-30" y="6" width="60" height="16" rx="5" fill="#2f3327" />
          <rect x="-26" y="-4" width="52" height="15" rx="3" fill={color} />
          <rect x="-10" y="-16" width="26" height="13" rx="3" fill={color} />
          <g className="tank-gun">
            <rect x="14" y="-12" width="38" height="4" rx="2" fill={color} />
            <rect x="50" y="-14" width="7" height="8" rx="1.5" fill="#3a3d34" />
          </g>
        </g>
        <rect x="-30" y="28" width="60" height="6" rx="3" fill="#0003" />
        <rect x="-30" y="28" width={hpWidth} height="6" rx="3" fill={hpColor} />
        <text
          x="0" y="48" textAnchor="middle" fontSize="11" fontWeight="600"
          fill="#1c1f17" stroke="#fff" strokeWidth="2.5" paintOrder="stroke"
        >
          {shortName(unit.tank.name)}
        </text>
      </g>
    </g>
  )
}

function Effects({
  event,
  result,
  advance,
}: {
  event?: BattleEvent
  result: BattleResult
  advance: number
}) {
  if (!event) return null
  const attacker = result.units.find((u) => u.uid === event.attackerUid)
  const target = result.units.find((u) => u.uid === event.targetUid)
  if (!attacker || !target) return null

  const muzzle = muzzleOf(attacker, result.units, advance)
  const to = position(target, result.units, advance)
  const impactX = to.x
  const impactY = to.y - 10
  const cx = (muzzle.x + impactX) / 2
  const cy = Math.min(muzzle.y, impactY) - 52
  const arc = `M ${muzzle.x} ${muzzle.y} Q ${cx} ${cy} ${impactX} ${impactY}`

  const isShot = event.type === 'fire'
  const isHit = event.type === 'hit' || event.type === 'destroy'
  const isMiss = event.type === 'miss'

  return (
    <g key={`${event.round}-${event.attackerUid}-${event.targetUid}-${event.type}`}>
      {isShot && (
        <>
          <g transform={`translate(${muzzle.x},${muzzle.y})`}>
            <g className="battle-muzzle">
              <circle r="8" fill="#ffd36b" />
              <polygon points="0,-15 3,-5 13,0 3,5 0,15 -3,5 -13,0 -3,-5" fill="#ffb347" opacity="0.9" />
            </g>
          </g>
          <path className="battle-trail" d={arc} pathLength="100" />
          <ellipse className="battle-shell" cx="0" cy="0" rx="6" ry="3.2" fill="#4a4a42" stroke="#2b2b26" strokeWidth="1">
            <animateMotion dur="0.6s" path={arc} rotate="auto" fill="freeze" />
          </ellipse>
        </>
      )}

      {(isHit || isMiss) && (
        <g transform={`translate(${impactX},${impactY})`}>
          {isHit && (
            <g className="battle-impact">
              <circle className="battle-impact__core" r="10" />
              <circle className="battle-impact__ring battle-impact__ring--1" r="10" />
              <circle className="battle-impact__ring battle-impact__ring--2" r="10" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180
                return (
                  <line
                    key={deg}
                    className="battle-impact__spark"
                    x1={Math.cos(rad) * 8} y1={Math.sin(rad) * 8}
                    x2={Math.cos(rad) * 26} y2={Math.sin(rad) * 26}
                  />
                )
              })}
            </g>
          )}
          {isMiss && <circle className="battle-dust" r="9" />}
          {isHit && (
            <text className="battle-damage" x="0" y="-24" textAnchor="middle" fontSize="16" fontWeight="800" fill="#a4423a">
              -{event.damage}
            </text>
          )}
          {isMiss && (
            <text className="battle-miss" x="0" y="-20" textAnchor="middle" fontSize="13" fill="#6b705f">未命中</text>
          )}
          {event.type === 'destroy' && (
            <text className="battle-destroy" x="0" y="-42" textAnchor="middle" fontSize="14" fontWeight="800" fill="#a4423a">击毁</text>
          )}
        </g>
      )}
    </g>
  )
}

export function BattleScene({ result, step }: BattleSceneProps) {
  const hp = hpAtStep(result, step)
  const advance = Math.min(1, step / 6)
  const currentEvent = result.events[step - 1]
  const recent = result.events.slice(Math.max(0, step - 4), step)
  const firingUid = currentEvent?.type === 'fire' ? currentEvent.attackerUid : null
  const hitUid = currentEvent && (currentEvent.type === 'hit' || currentEvent.type === 'destroy')
    ? currentEvent.targetUid
    : null

  return (
    <div className="battle-scene">
      <svg viewBox="0 0 800 420" className="battle-scene__svg" role="img" aria-label="对战场景">
        <defs>
          <linearGradient id="battle-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4f1e8" />
            <stop offset="100%" stopColor={GROUND[result.terrain.id]} />
          </linearGradient>
        </defs>
        <rect width="800" height={GROUND_TOP} fill="url(#battle-sky)" />
        {backdrop(result.terrain.id)}
        <rect x="0" y={GROUND_TOP} width="800" height={420 - GROUND_TOP} fill={GROUND[result.terrain.id]} opacity="0.9" />
        <line x1="0" y1={GROUND_TOP} x2="800" y2={GROUND_TOP} stroke="#8d907c" strokeWidth="2" opacity="0.5" />
        {foreground(result.terrain.id)}
        {result.units.map((unit) => (
          <TankSprite
            key={unit.uid}
            unit={unit}
            units={result.units}
            advance={advance}
            hp={hp[unit.uid]}
            firing={firingUid === unit.uid}
            hit={hitUid === unit.uid}
          />
        ))}
        <Effects event={currentEvent} result={result} advance={advance} />
      </svg>

      <div className="battle-log">
        <span className="battle-log__round">第 {currentEvent?.round ?? 0} 回合</span>
        {recent.length === 0 && <span>战斗即将开始…</span>}
        {recent.map((e, i) => {
          const attacker = result.units.find((u) => u.uid === e.attackerUid)?.tank.name ?? ''
          const target = result.units.find((u) => u.uid === e.targetUid)?.tank.name ?? ''
          const text = e.type === 'hit'
            ? `${attacker} 命中 ${target}，造成 ${e.damage} 伤害`
            : e.type === 'destroy'
              ? `${target} 被击毁！`
              : e.type === 'miss'
                ? `${attacker} 攻击 ${target}，未命中`
                : `${attacker} 向 ${target} 开火`
          return <span key={`${e.round}-${i}-${e.type}`} className={e.type === 'destroy' ? 'battle-log__destroy' : ''}>{text}</span>
        })}
      </div>
    </div>
  )
}
