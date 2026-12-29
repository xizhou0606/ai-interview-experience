import type { InterviewEntry, InterviewMenuTab } from '../../data/interview-hub'
import type { SideFilter } from './components/InterviewToolbar'

export function readHashParam(key: string): string | null {
  const query = window.location.hash.split('?')[1]
  if (!query) return null
  return new URLSearchParams(query).get(key)
}

export function parseTabParam(param: string | null): InterviewMenuTab | null {
  if (param === 'intro' || param === 'qa' || param === 'bagu') return param
  return null
}

export function getWeekday(isoDate: string): string {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const d = new Date(`${isoDate}T00:00:00`)
  return Number.isNaN(d.getTime()) ? '' : names[d.getDay()]
}

export function countSides(entries: InterviewEntry[]) {
  let frontend = 0
  let backend = 0
  for (const e of entries) {
    if (e.side === '前端') frontend += 1
    else backend += 1
  }
  return { all: entries.length, frontend, backend }
}

export function filterInterviewEntries(
  entries: InterviewEntry[],
  opts: {
    dateFilter: string
    sideFilter: SideFilter
    topicFilter: string
    onlyUnchecked: boolean
    checkedIds: string[]
    normalizedQuery: string
  },
): InterviewEntry[] {
  const { dateFilter, sideFilter, topicFilter, onlyUnchecked, checkedIds, normalizedQuery } = opts
  return entries.filter((entry) => {
    if (dateFilter !== '全部日期' && entry.date !== dateFilter) return false
    if (sideFilter !== '全部' && entry.side !== sideFilter) return false
    if (topicFilter !== '全部专题' && entry.topicGroup !== topicFilter) return false
    if (onlyUnchecked && checkedIds.includes(entry.id)) return false
    if (!normalizedQuery) return true
    const haystack = [
      entry.title,
      entry.tldr,
      entry.spokenAnswer,
      entry.side,
      entry.channel,
      entry.topicGroup,
      entry.source,
      entry.date,
      entry.pitfall ?? '',
      ...entry.tags,
      ...entry.points,
      ...(entry.followUps ?? []).flatMap((f) => [f.q, f.a]),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(normalizedQuery)
  })
}
