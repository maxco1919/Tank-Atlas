import { useState } from 'react'
import { getTankById } from './data'
import { useCompare } from './hooks/useCompare'
import { useTanks } from './hooks/useTanks'
import type { FilterState } from './utils/filters'
import type { View } from './types/view'
import { AppShell } from './components/AppShell'
import { BattleView } from './components/BattleView'
import { CompareView } from './components/CompareView'
import { FilterBar } from './components/FilterBar'
import { TankDetail } from './components/TankDetail'
import { TankGrid } from './components/TankGrid'
import { TimelineView } from './components/TimelineView'

function initialView(): View {
  const value = new URLSearchParams(window.location.search).get('view')
  return value === 'battle' || value === 'timeline' || value === 'compare' ? value : 'catalog'
}

export default function App() {
  const [view, setView] = useState<View>(initialView)
  const [detailId, setDetailId] = useState<string | null>(null)
  const { filtered, filters, setFilters, resetFilters } = useTanks()
  const compare = useCompare(4)

  const detailTank = detailId ? getTankById(detailId) ?? null : null

  const changeFilters = (patch: Partial<FilterState>) =>
    setFilters((prev) => ({ ...prev, ...patch }))

  return (
    <>
      <AppShell
        view={view}
        onView={setView}
        query={filters.query}
        onQuery={(query) => changeFilters({ query })}
        selectedTanks={compare.selectedTanks}
        onRemove={compare.toggle}
        onClear={compare.clear}
        onGoCompare={() => setView('compare')}
        warning={compare.warning}
        max={compare.max}
      >
        {view === 'catalog' && (
          <>
            <FilterBar
              filters={filters}
              onChange={changeFilters}
              onReset={resetFilters}
              resultCount={filtered.length}
            />
            <TankGrid
              tanks={filtered}
              selectedIds={compare.selected}
              onDetail={setDetailId}
              onToggle={compare.toggle}
            />
          </>
        )}
        {view === 'timeline' && (
          <TimelineView
            tanks={filtered}
            selectedIds={compare.selected}
            onDetail={setDetailId}
            onToggle={compare.toggle}
          />
        )}
        {view === 'compare' && <CompareView tanks={compare.selectedTanks} />}
        {view === 'battle' && <BattleView />}
      </AppShell>

      {detailTank && (
        <TankDetail
          tank={detailTank}
          selected={compare.selected.includes(detailTank.id)}
          onClose={() => setDetailId(null)}
          onToggle={compare.toggle}
        />
      )}
    </>
  )
}
