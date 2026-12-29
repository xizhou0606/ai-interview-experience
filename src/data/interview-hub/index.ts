import { antigravityQaEarlier } from './antigravity-qa-earlier'
import { antigravityQaRecent } from './antigravity-qa-recent'
import { baguCrossPlatformEntries } from './bagu-crossplatform'
import { baguEngineeringEntries } from './bagu-engineering'
import { baguFrameworkEntries } from './bagu-frameworks'
import { baguJsEntries } from './bagu-js-ts'
import { baguNetworkEntries } from './bagu-network-browser'
import { introHooks, resumeDefenses, selfIntroScripts } from './self-intro'
import type { InterviewDateGroup, InterviewEntry } from './types'

export type {
  EntryChannel,
  InterviewDateGroup,
  InterviewEntry,
  InterviewFollowUp,
  InterviewMenuTab,
  InterviewPriority,
  InterviewTable,
  IntroHookCard,
  ResumeDefenseItem,
  SelfIntroScript,
  TechSide,
} from './types'

export { introHooks, resumeDefenses, selfIntroScripts }

/** 菜单 2：反重力近期全部面试问答（按日期倒序） */
export const antigravityQaEntries: InterviewEntry[] = [
  ...antigravityQaRecent,
  ...antigravityQaEarlier,
].sort((a, b) => b.date.localeCompare(a.date))

/** 菜单 3：语雀知识库同步全量八股文（标明语雀渠道，按日期倒序） */
export const yuqueBaguEntries: InterviewEntry[] = [
  ...baguJsEntries,
  ...baguFrameworkEntries,
  ...baguNetworkEntries,
  ...baguEngineeringEntries,
  ...baguCrossPlatformEntries,
].sort((a, b) => b.date.localeCompare(a.date))

export const baguTopicGroups: string[] = Array.from(
  new Set(yuqueBaguEntries.map((item) => item.topicGroup)),
)

/** 供全站 ⌘K 搜索与进度统计使用 */
export const allInterviewEntries: InterviewEntry[] = [
  ...antigravityQaEntries,
  ...yuqueBaguEntries,
]

function formatChineseDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-')
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`
}

export function groupEntriesByDate(entries: InterviewEntry[]): InterviewDateGroup[] {
  const map = new Map<string, InterviewDateGroup>()
  for (const entry of entries) {
    const existing = map.get(entry.date)
    if (existing) {
      existing.entries.push(entry)
    } else {
      map.set(entry.date, {
        dateKey: entry.date,
        label: formatChineseDate(entry.date),
        entries: [entry],
      })
    }
  }
  return Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey))
}

export function buildDateOptions(entries: InterviewEntry[]) {
  const map = new Map<string, { date: string; count: number; sampleTitle: string }>()
  for (const entry of entries) {
    const existing = map.get(entry.date)
    if (existing) {
      existing.count += 1
    } else {
      map.set(entry.date, { date: entry.date, count: 1, sampleTitle: entry.title })
    }
  }
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date))
}
