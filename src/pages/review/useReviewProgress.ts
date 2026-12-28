import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'ai-guide-review-checked-v1'

function loadCheckedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function useReviewProgress() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadCheckedIds())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds))
    } catch {
      // Ignore storage quota or private-mode failures.
    }
  }, [checkedIds])

  const toggleReviewed = useCallback((id: string) => {
    setCheckedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }, [])

  const resetProgress = useCallback(() => setCheckedIds([]), [])

  return { checkedIds, toggleReviewed, resetProgress }
}
