import {
  groupEntriesByDate,
  interviewModules,
  moduleMetaMap,
  type InterviewEntry,
  type InterviewModuleId,
} from '../../data/interview-hub'
import type { ModuleFilter, PriorityFilter, ViewMode } from './components/InterviewToolbar'

export interface InterviewSection {
  key: string
  badge: string
  title: string
  subtitle: string
  entries: InterviewEntry[]
}

export function readHashParam(key: string): string | null {
  const query = window.location.hash.split('?')[1]
  if (!query) return null
  return new URLSearchParams(query).get(key)
}

export function parseModuleParam(param: string | null): ModuleFilter | null {
  if (!param) return null
  if (param === '项目与简历' || param === '语雀八股文') return param
  if (moduleMetaMap.has(param as InterviewModuleId)) return param as InterviewModuleId
  return null
}

export function getWeekday(isoDate: string): string {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const d = new Date(`${isoDate}T00:00:00`)
  return Number.isNaN(d.getTime()) ? '' : names[d.getDay()]
}

function formatChineseDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-')
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`
}

export function buildModuleCounts(entries: InterviewEntry[]): Record<string, number> {
  const counts: Record<string, number> = { '项目与简历': 0, '语雀八股文': 0 }
  for (const entry of entries) {
    counts[entry.module] = (counts[entry.module] ?? 0) + 1
    const group = moduleMetaMap.get(entry.module)?.group
    if (group) counts[group] = (counts[group] ?? 0) + 1
  }
  return counts
}

export function filterInterviewEntries(
  entries: InterviewEntry[],
  opts: {
    dateFilter: string
    moduleFilter: ModuleFilter
    priorityFilter: PriorityFilter
    onlyUnchecked: boolean
    checkedIds: string[]
    normalizedQuery: string
  },
): InterviewEntry[] {
  const { dateFilter, moduleFilter, priorityFilter, onlyUnchecked, checkedIds, normalizedQuery } = opts
  return entries.filter((entry) => {
    if (dateFilter !== '全部日期' && entry.date !== dateFilter) return false
    if (moduleFilter === '项目与简历' || moduleFilter === '语雀八股文') {
      if (moduleMetaMap.get(entry.module)?.group !== moduleFilter) return false
    } else if (moduleFilter !== '全部模块' && entry.module !== moduleFilter) {
      return false
    }
    if (priorityFilter !== '全部级别' && entry.priority !== priorityFilter) return false
    if (onlyUnchecked && checkedIds.includes(entry.id)) return false
    if (!normalizedQuery) return true
    const haystack = [
      entry.title,
      entry.tldr,
      entry.spokenAnswer,
      entry.subCategory,
      entry.source,
      entry.period,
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

export function buildInterviewSections(entries: InterviewEntry[], viewMode: ViewMode): InterviewSection[] {
  if (viewMode === 'module') {
    return interviewModules
      .map((mod) => ({
        key: mod.id,
        badge: mod.group,
        title: mod.label,
        subtitle: mod.description,
        entries: entries.filter((e) => e.module === mod.id),
      }))
      .filter((g) => g.entries.length > 0)
  }
  return groupEntriesByDate(entries).map((grp) => ({
    key: grp.dateKey,
    badge: `${grp.dateKey} · ${getWeekday(grp.dateKey)}`,
    title: formatChineseDate(grp.dateKey),
    subtitle: Array.from(new Set(grp.entries.map((e) => moduleMetaMap.get(e.module)?.shortLabel))).join(' · '),
    entries: grp.entries,
  }))
}
