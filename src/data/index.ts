import raw from './tanks.json'
import countriesRaw from './countries.json'
import type { Tank } from '../types/tank'

export const tanks: Tank[] = raw as Tank[]

export const countries = countriesRaw as Record<string, { zh: string; flag: string }>

export const getTankById = (id: string) => tanks.find((t) => t.id === id)

export const availableCountries = Array.from(new Set(tanks.map((t) => t.country))).sort()

export function countryInfo(code: string): { zh: string; flag: string } {
  return countries[code] ?? { zh: code, flag: '🏳️' }
}
