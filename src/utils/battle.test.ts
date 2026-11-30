import { describe, expect, it } from 'vitest'
import type { Tank, TankClass } from '../types/tank'
import { createUnits, getTerrain, simulateBattle } from './battle'

function makeTank(id: string, cls: TankClass, speed: number, armor: number): Tank {
  return {
    id,
    name: id,
    country: 'GBR',
    year: 1940,
    class: cls,
    status: 'service',
    tier: 'A',
    speed: { road: speed },
    armor: { hullFront: armor, hullSide: armor / 2, hullRear: armor / 2, turretFront: armor },
    firepower: { caliberMm: 75, penetrationMm: 100, rateOfFireRpm: 8 },
    mobility: { enginePowerHp: 500, weightT: 30 },
    crew: { count: 4 },
    features: ['测试'],
    image: { path: '', source: '', license: '' },
    references: [],
  }
}

const red = [makeTank('red-1', 'medium', 50, 80), makeTank('red-2', 'heavy', 35, 120)]
const blue = [makeTank('blue-1', 'light', 65, 30), makeTank('blue-2', 'mbt', 60, 200)]

describe('battle simulation', () => {
  it('produces a complete, bounded battle', () => {
    const result = simulateBattle(red, blue, 'grassland')
    expect(result.events.length).toBeGreaterThan(0)
    Object.values(result.hp).forEach((hp) => {
      expect(hp).toBeGreaterThanOrEqual(0)
      expect(hp).toBeLessThanOrEqual(100)
    })
  })

  it('is deterministic for the same setup', () => {
    const a = simulateBattle(red, blue, 'forest')
    const b = simulateBattle(red, blue, 'forest')
    expect(a.events).toEqual(b.events)
    expect(a.winner).toBe(b.winner)
  })

  it('applies terrain modifiers to mobility', () => {
    const amphibious = makeTank('amph', 'amphibious', 45, 20)
    const valley = createUnits('red', [amphibious], getTerrain('valley'))[0]
    const forest = createUnits('red', [amphibious], getTerrain('forest'))[0]
    expect(valley.mobility).toBeGreaterThan(forest.mobility)

    const heavy = makeTank('heavy', 'heavy', 40, 120)
    const plain = createUnits('red', [heavy], getTerrain('grassland'))[0]
    const mountain = createUnits('red', [heavy], getTerrain('mountain'))[0]
    expect(mountain.mobility).toBeLessThan(plain.mobility)
  })
})
