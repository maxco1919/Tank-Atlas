import type { Tank, TankClass, TankStatus } from '../types/tank'

export const classLabels: Record<TankClass, string> = {
  light: '轻型',
  medium: '中型',
  heavy: '重型',
  'super-heavy': '超重型',
  mbt: '主战坦克',
  'tank-destroyer': '坦克歼击车',
  amphibious: '水陆两栖',
  recon: '侦察坦克',
}

export const statusLabels: Record<TankStatus, string> = {
  service: '服役',
  prototype: '原型车',
  canceled: '未量产',
  precursor: '先驱车辆',
}

export const tierLabels: Record<string, string> = {
  A: '经典量产',
  B: '原型/次要',
  C: '衍生型号',
}

export function decadeOf(year: number): number {
  return Math.floor(year / 10) * 10
}

export function powerToWeight(t: Tank): number {
  return Math.round((t.mobility.enginePowerHp / t.mobility.weightT) * 10) / 10
}

export function formatInt(n?: number): string {
  return n === undefined ? '—' : n.toLocaleString('zh-CN')
}
