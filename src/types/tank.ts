export type TankClass =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'super-heavy'
  | 'mbt'
  | 'tank-destroyer'
  | 'amphibious'
  | 'recon'

export type TankStatus = 'service' | 'prototype' | 'canceled' | 'precursor'
export type Tier = 'A' | 'B' | 'C'

export interface Speed {
  road: number
  offroad?: number
}

export interface Armor {
  hullFront: number
  hullSide: number
  hullRear: number
  turretFront: number
  turretSide?: number
  turretRear?: number
}

export interface Firepower {
  gunName?: string
  caliberMm: number
  penetrationMm?: number
  rateOfFireRpm?: number
  ammoCapacity?: number
}

export interface Mobility {
  enginePowerHp: number
  weightT: number
  rangeKm?: number
}

export interface Crew {
  count: number
  roles?: string[]
}

export interface ImageRef {
  path: string
  caption?: string
  source: string
  license: string
  licenseUrl?: string
  author?: string
}

export interface Reference {
  label: string
  url: string
}

export interface Tank {
  id: string
  name: string
  nativeName?: string
  country: string
  year: number
  endYear?: number
  class: TankClass
  status: TankStatus
  tier: Tier
  production?: number
  speed: Speed
  armor: Armor
  firepower: Firepower
  mobility: Mobility
  crew: Crew
  dimensions?: { lengthM: number; widthM: number; heightM: number }
  features: string[]
  image: ImageRef
  references: Reference[]
  description?: string
}

export interface TankScores {
  speed: number
  armor: number
  firepower: number
}
