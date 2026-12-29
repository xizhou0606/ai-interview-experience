import { useEffect, useState } from 'react'

const STORAGE_KEY = 'ai-guide-interview-checked-v1'

function loadChecked(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function useInterviewProgress() {
  const [checkedIds, setCheckedIds] = useState<string[]>(loadChecked)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds))
    } catch {
      // Ignore storage quota errors in private browsing.
    }
  }, [checkedIds])

  const toggleChecked = (id: string) => {
    setCheckedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const resetProgress = () => setCheckedIds([])

  return { checkedIds, toggleChecked, resetProgress }
}
