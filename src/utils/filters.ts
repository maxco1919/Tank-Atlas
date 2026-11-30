import type { Tank } from '../types/tank'
import { scoreTank } from './scoring'

export interface FilterState {
  query: string
  country: string
  classType: string
  status: string
  decade: string
  sort: string
}

export const defaultFilters: FilterState = {
  query: '',
  country: '',
  classType: '',
  status: '',
  decade: '',
  sort: 'year-asc',
}

export function filterTanks(tanks: Tank[], f: FilterState): Tank[] {
  const q = f.query.trim().toLowerCase()

  const result = tanks.filter((t) => {
    if (f.country && t.country !== f.country) return false
    if (f.classType && t.class !== f.classType) return false
    if (f.status && t.status !== f.status) return false
    if (f.decade && String(Math.floor(t.year / 10) * 10) !== f.decade) return false
    if (!q) return true
    const haystack = [t.name, t.nativeName ?? '', t.country, t.description ?? '', ...t.features]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })

  const sorters: Record<string, (a: Tank, b: Tank) => number> = {
    'year-asc': (a, b) => a.year - b.year,
    'year-desc': (a, b) => b.year - a.year,
    'speed-desc': (a, b) => scoreTank(b).speed - scoreTank(a).speed,
    'armor-desc': (a, b) => scoreTank(b).armor - scoreTank(a).armor,
    'firepower-desc': (a, b) => scoreTank(b).firepower - scoreTank(a).firepower,
    'name-asc': (a, b) => a.name.localeCompare(b.name, 'zh-CN'),
  }

  return [...result].sort(sorters[f.sort] ?? sorters['year-asc'])
}
