import { describe, expect, it } from 'vitest'
import { armorScore, firepowerScore, speedScore } from './scoring'

describe('scoring', () => {
  it('maps speed bounds correctly', () => {
    expect(speedScore(5)).toBe(0)
    expect(speedScore(40)).toBe(50)
    expect(speedScore(75)).toBe(100)
    expect(speedScore(200)).toBe(100)
  })

  it('maps armor bounds correctly', () => {
    expect(armorScore(6)).toBeGreaterThan(0)
    expect(armorScore(800)).toBe(100)
  })

  it('handles missing firepower sub-fields', () => {
    const score = firepowerScore({ caliberMm: 75 })
    expect(score).toBeGreaterThanOrEqual(0)
    expect(score).toBeLessThanOrEqual(100)
  })
})
