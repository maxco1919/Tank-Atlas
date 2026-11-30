import type { Firepower, Tank, TankScores } from '../types/tank'

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v))

/** 公路极速 5→75 km/h 线性映射到 0→100 */
export function speedScore(roadKmh: number): number {
  return Math.round(clamp(((roadKmh - 5) / (75 - 5)) * 100))
}

/** 车体正面装甲 5→800mm 对数映射，压缩现代复合装甲的巨大跨度 */
export function armorScore(frontMm: number): number {
  return Math.round(clamp((Math.log(frontMm + 1) / Math.log(801)) * 100))
}

/** 火力：穿深 55% + 口径 25% + 射速 20% */
export function firepowerScore(fp: Firepower): number {
  const pen = (Math.log((fp.penetrationMm ?? 0) + 1) / Math.log(801)) * 100
  const cal = (Math.log((fp.caliberMm ?? 0) + 1) / Math.log(151)) * 100
  const rof = (((fp.rateOfFireRpm ?? 6) - 2) / (12 - 2)) * 100
  return Math.round(clamp(0.55 * pen + 0.25 * cal + 0.2 * rof))
}

export function scoreTank(t: Tank): TankScores {
  return {
    speed: speedScore(t.speed.road),
    armor: armorScore(t.armor.hullFront),
    firepower: firepowerScore(t.firepower),
  }
}
