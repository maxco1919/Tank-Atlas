import { useMemo, useState } from 'react'
import { getTankById } from '../data'
import type { Tank } from '../types/tank'

export function useCompare(max = 4) {
  const [selected, setSelected] = useState<string[]>([])
  const [warning, setWarning] = useState<string | null>(null)

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= max) {
        setWarning(`最多只能对比 ${max} 辆坦克`)
        return prev
      }
      setWarning(null)
      return [...prev, id]
    })
  }

  const clear = () => {
    setSelected([])
    setWarning(null)
  }

  const selectedTanks = useMemo(
    () => selected.map(getTankById).filter((t): t is Tank => Boolean(t)),
    [selected],
  )

  return { selected, selectedTanks, toggle, clear, warning, max }
}
