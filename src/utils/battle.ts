import type { Tank, TankClass } from '../types/tank'
import { scoreTank } from './scoring'

export type TerrainId = 'forest' | 'mountain' | 'valley' | 'grassland' | 'desert'
export type Side = 'red' | 'blue'

export interface Terrain {
  id: TerrainId
  name: string
  emoji: string
  desc: string
  attack: number
  defense: number
  mobility: number
  heavyPenalty: number
  lightBonus: number
  amphibiousBonus: number
  tips: string[]
}

export const TERRAINS: Terrain[] = [
  {
    id: 'forest', name: '森林', emoji: '🌲',
    desc: '树木遮挡视野、限制机动，轻坦能钻空子，重坦容易卡住。',
    attack: 0.9, defense: 1.15, mobility: 0.75,
    heavyPenalty: 0.85, lightBonus: 1.2, amphibiousBonus: 1,
    tips: ['轻坦机动 +20%', '重坦机动 -15%', '防御 +15%（隐蔽）', '火力 -10%（视野受阻）'],
  },
  {
    id: 'mountain', name: '山地', emoji: '⛰️',
    desc: '坡陡路窄，推重比低的坦克爬不动；占高地的一方更好防守。',
    attack: 1, defense: 1.12, mobility: 0.7,
    heavyPenalty: 0.8, lightBonus: 1.15, amphibiousBonus: 1,
    tips: ['全局机动 -30%', '重坦再 -20%', '防御 +12%（高地）'],
  },
  {
    id: 'valley', name: '河谷', emoji: '🏞️',
    desc: '水道纵横，水陆两栖坦克如鱼得水，重型坦克容易陷在泥里。',
    attack: 0.95, defense: 1.05, mobility: 0.8,
    heavyPenalty: 0.8, lightBonus: 1.05, amphibiousBonus: 1.4,
    tips: ['两栖坦克机动 +40%', '重坦机动 -20%', '全局机动 -20%'],
  },
  {
    id: 'grassland', name: '草原', emoji: '🌾',
    desc: '一望无际，视野开阔、适合高速冲锋，但无处躲藏。',
    attack: 1.12, defense: 0.95, mobility: 1.15,
    heavyPenalty: 1, lightBonus: 1.05, amphibiousBonus: 1,
    tips: ['火力 +12%（视野好）', '机动 +15%', '防御 -5%（无遮蔽）'],
  },
  {
    id: 'desert', name: '沙漠', emoji: '🏜️',
    desc: '沙地阻力大、高温耗损高，轻装车辆更吃香，重坦容易陷沙。',
    attack: 1.05, defense: 0.95, mobility: 0.9,
    heavyPenalty: 0.85, lightBonus: 1.1, amphibiousBonus: 0.95,
    tips: ['机动 -10%', '重坦再 -15%（陷沙）', '轻坦机动 +10%', '火力 +5%'],
  },
]

export function getTerrain(id: TerrainId): Terrain {
  return TERRAINS.find((t) => t.id === id) ?? TERRAINS[0]
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export interface BattleUnit {
  uid: string
  side: Side
  tank: Tank
  attack: number
  defense: number
  mobility: number
  hp: number
  maxHp: number
  damageDealt: number
}

interface ClassMod {
  attack: number
  defense: number
  mobility: number
}

function classModifier(cls: TankClass, terrain: Terrain): ClassMod {
  if (cls === 'heavy' || cls === 'super-heavy') {
    return { attack: 1, defense: 1.08, mobility: terrain.heavyPenalty }
  }
  if (cls === 'light' || cls === 'recon') {
    return { attack: 1, defense: 0.92, mobility: terrain.lightBonus }
  }
  if (cls === 'amphibious') {
    return { attack: 1, defense: 1, mobility: terrain.amphibiousBonus }
  }
  if (cls === 'tank-destroyer') {
    return { attack: 1.12, defense: 0.95, mobility: 1 }
  }
  return { attack: 1, defense: 1, mobility: 1 }
}

export function createUnits(side: Side, tanks: Tank[], terrain: Terrain): BattleUnit[] {
  return tanks.map((tank) => {
    const base = scoreTank(tank)
    const mod = classModifier(tank.class, terrain)
    return {
      uid: `${side}-${tank.id}`,
      side,
      tank,
      attack: Math.round(clamp(base.firepower * terrain.attack * mod.attack, 5, 130)),
      defense: Math.round(clamp(base.armor * terrain.defense * mod.defense, 5, 130)),
      mobility: Math.round(clamp(base.speed * terrain.mobility * mod.mobility, 5, 130)),
      hp: 100,
      maxHp: 100,
      damageDealt: 0,
    }
  })
}

export interface BattleEvent {
  round: number
  type: 'fire' | 'hit' | 'miss' | 'destroy'
  attackerUid: string
  targetUid: string
  damage?: number
  targetHpAfter?: number
}

export interface BattleResult {
  terrain: Terrain
  units: BattleUnit[]
  events: BattleEvent[]
  hp: Record<string, number>
  winner: Side | 'draw'
  survivors: Record<Side, number>
  totalHp: Record<Side, number>
  avg: Record<Side, { attack: number; defense: number; mobility: number }>
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seedFrom(keys: string[]): number {
  let h = 2166136261
  for (const key of keys) {
    for (let i = 0; i < key.length; i += 1) {
      h ^= key.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
  }
  return h >>> 0
}

/** 同一套配置会得到同一场战斗，方便反复比较不同编队。 */
export function simulateBattle(
  redTanks: Tank[],
  blueTanks: Tank[],
  terrainId: TerrainId,
): BattleResult {
  const terrain = getTerrain(terrainId)
  const units = [
    ...createUnits('red', redTanks, terrain),
    ...createUnits('blue', blueTanks, terrain),
  ]
  const hp: Record<string, number> = {}
  units.forEach((u) => { hp[u.uid] = u.hp })

  const events: BattleEvent[] = []
  const rng = mulberry32(seedFrom([...redTanks.map((t) => t.id), ...blueTanks.map((t) => t.id), terrainId]))
  const maxRounds = 12

  const alive = (side: Side) => units.filter((u) => u.side === side && hp[u.uid] > 0)

  for (let round = 1; round <= maxRounds; round += 1) {
    for (const side of ['red', 'blue'] as Side[]) {
      const attackers = alive(side)
      for (const attacker of attackers) {
        if (hp[attacker.uid] <= 0) continue
        const enemies = alive(side === 'red' ? 'blue' : 'red')
        if (enemies.length === 0) break

        // 优先攻击血量最低的两辆之一，模拟集火
        enemies.sort((a, b) => hp[a.uid] - hp[b.uid])
        const target = enemies[Math.floor(rng() * Math.min(2, enemies.length))]

        events.push({ round, type: 'fire', attackerUid: attacker.uid, targetUid: target.uid })

        const hitChance = clamp(
          0.5 + (attacker.mobility - target.mobility) / 500 + (attacker.attack - target.defense) / 800,
          0.25,
          0.95,
        )

        if (rng() < hitChance) {
          const raw = attacker.attack * 0.34 * (1 - target.defense / 240) * (0.85 + rng() * 0.3)
          const damage = Math.max(3, Math.round(raw))
          const after = Math.max(0, hp[target.uid] - damage)
          hp[target.uid] = after
          attacker.damageDealt += damage
          events.push({
            round, type: 'hit', attackerUid: attacker.uid, targetUid: target.uid,
            damage, targetHpAfter: after,
          })
          if (after === 0) {
            events.push({ round, type: 'destroy', attackerUid: attacker.uid, targetUid: target.uid })
          }
        } else {
          events.push({ round, type: 'miss', attackerUid: attacker.uid, targetUid: target.uid })
        }
      }
    }
    if (alive('red').length === 0 || alive('blue').length === 0) break
  }

  const redAlive = alive('red')
  const blueAlive = alive('blue')
  const totalHp: Record<Side, number> = {
    red: units.filter((u) => u.side === 'red').reduce((sum, u) => sum + hp[u.uid], 0),
    blue: units.filter((u) => u.side === 'blue').reduce((sum, u) => sum + hp[u.uid], 0),
  }

  let winner: Side | 'draw'
  if (redAlive.length > blueAlive.length) winner = 'red'
  else if (blueAlive.length > redAlive.length) winner = 'blue'
  else if (totalHp.red > totalHp.blue) winner = 'red'
  else if (totalHp.blue > totalHp.red) winner = 'blue'
  else winner = 'draw'

  const average = (side: Side) => {
    const list = units.filter((u) => u.side === side)
    const avg = { attack: 0, defense: 0, mobility: 0 }
    list.forEach((u) => {
      avg.attack += u.attack
      avg.defense += u.defense
      avg.mobility += u.mobility
    })
    if (list.length) {
      avg.attack = Math.round(avg.attack / list.length)
      avg.defense = Math.round(avg.defense / list.length)
      avg.mobility = Math.round(avg.mobility / list.length)
    }
    return avg
  }

  return {
    terrain,
    units,
    events,
    hp,
    winner,
    survivors: { red: redAlive.length, blue: blueAlive.length },
    totalHp,
    avg: { red: average('red'), blue: average('blue') },
  }
}

/** 回放前 step 个事件后的血量，供动画使用。 */
export function hpAtStep(result: BattleResult, step: number): Record<string, number> {
  const hp: Record<string, number> = {}
  result.units.forEach((u) => { hp[u.uid] = u.maxHp })
  result.events.slice(0, step).forEach((e) => {
    if (e.type === 'hit' && e.targetHpAfter !== undefined) {
      hp[e.targetUid] = e.targetHpAfter
    }
  })
  return hp
}
