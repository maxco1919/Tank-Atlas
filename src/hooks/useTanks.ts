import { useMemo, useState } from 'react'
import { tanks } from '../data'
import { defaultFilters, filterTanks, type FilterState } from '../utils/filters'

export function useTanks() {
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const filtered = useMemo(() => filterTanks(tanks, filters), [filters])

  return {
    all: tanks,
    filtered,
    filters,
    setFilters,
    resetFilters: () => setFilters(defaultFilters),
  }
}
