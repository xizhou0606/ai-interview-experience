import { baguCrossPlatformEntries } from './bagu-crossplatform'
import { baguEngineeringEntries } from './bagu-engineering'
import { baguFrameworkEntries } from './bagu-frameworks'
import { baguJsEntries } from './bagu-js-ts'
import { baguNetworkEntries } from './bagu-network-browser'
import { historyProjectEntries } from './projects-history'
import { recentProjectEntries } from './projects-recent'
import { strategyEntries } from './strategy'
import type { InterviewDateGroup, InterviewEntry, InterviewModuleId, InterviewModuleMeta } from './types'

export type {
  InterviewDateGroup,
  InterviewEntry,
  InterviewFollowUp,
  InterviewModuleId,
  InterviewModuleMeta,
  InterviewPriority,
  InterviewTable,
} from './types'

export const interviewModules: InterviewModuleMeta[] = [
  {
    id: 'projects-ai',
    label: '项目经历 · 明峰与 AI 全栈',
    shortLabel: '明峰/AI 项目',
    group: '项目与简历',
    description: '2026 明峰科技四大核心产品 + 全部工作区 AI/全栈实战项目深度复盘。',
  },
  {
    id: 'projects-history',
    label: '项目经历 · 历史履历 (2018-2026)',
    shortLabel: '历史项目履历',
    group: '项目与简历',
    description: '随行付、燃数科技、天润新能 7 年完整核心项目与架构沉淀。',
  },
  {
    id: 'strategy',
    label: '简历排雷与技术经理面',
    shortLabel: '排雷/管理面',
    group: '项目与简历',
    description: '四大雷区防身术、技术深度边界、AI 团队提效（Cursor 心法）、选型与反问。',
  },
  {
    id: 'bagu-js',
    label: '八股文 · JS / TS / 手写算法',
    shortLabel: 'JS/TS/手写',
    group: '语雀八股文',
    description: '原型链、new、继承、Event Loop、call/apply/bind、深拷贝、ESM/CJS、TS 与高频手写。',
  },
  {
    id: 'bagu-react',
    label: '八股文 · React / Redux / Vue3',
    shortLabel: 'React/Vue3',
    group: '语雀八股文',
    description: 'Fiber 双缓存、setState 批处理、合成事件、React 18 并发 Hooks、30 条工程规范与 Vue 3。',
  },
  {
    id: 'bagu-network',
    label: '八股文 · 浏览器 / 网络 / 安全',
    shortLabel: '浏览器/网络',
    group: '语雀八股文',
    description: '输入 URL 全流程、TCP 握手挥手、强/协商缓存、Cookie/Session、跨域、下载与 OSS 安全反代。',
  },
  {
    id: 'bagu-engineering',
    label: '八股文 · Next.js / 性能 / 工程化',
    shortLabel: '工程化/部署',
    group: '语雀八股文',
    description: 'CSR/SSR/SSG、PM2 vs F5 vs ALB、Webpack/Babel、白屏与内存泄漏、CI tsc OOM 与排坑。',
  },
  {
    id: 'bagu-crossplatform',
    label: '八股文 · RN / 小程序 / 低代码协同',
    shortLabel: 'RN/小程序/协同',
    group: '语雀八股文',
    description: 'Pushy 热更新、RN 架构与 arm64、小程序代开发 ext.json、Formily 低代码与 OT vs CRDT。',
  },
]

export const moduleMetaMap = new Map<InterviewModuleId, InterviewModuleMeta>(
  interviewModules.map((mod) => [mod.id, mod]),
)

export const allInterviewEntries: InterviewEntry[] = [
  ...recentProjectEntries,
  ...historyProjectEntries,
  ...strategyEntries,
  ...baguJsEntries,
  ...baguFrameworkEntries,
  ...baguNetworkEntries,
  ...baguEngineeringEntries,
  ...baguCrossPlatformEntries,
].sort((a, b) => b.date.localeCompare(a.date))

function formatMonthBucket(dateIso: string): { key: string; label: string } {
  const [year, month] = dateIso.split('-')
  return {
    key: `${year}-${month}`,
    label: `${year} 年 ${Number(month)} 月`,
  }
}

export function groupEntriesByDate(entries: InterviewEntry[]): InterviewDateGroup[] {
  const map = new Map<string, InterviewDateGroup>()
  for (const entry of entries) {
    const existing = map.get(entry.date)
    if (existing) {
      existing.entries.push(entry)
    } else {
      const { label } = formatMonthBucket(entry.date)
      map.set(entry.date, {
        dateKey: entry.date,
        label: `${entry.date} · ${label}`,
        entries: [entry],
      })
    }
  }
  return Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey))
}

export const interviewDateOptions = Array.from(
  new Map(
    allInterviewEntries.map((entry) => [
      entry.date,
      {
        date: entry.date,
        count: allInterviewEntries.filter((e) => e.date === entry.date).length,
        sampleTitle: entry.title,
      },
    ]),
  ).values(),
).sort((a, b) => b.date.localeCompare(a.date))

export const interviewYearMonths = Array.from(
  new Map(
    allInterviewEntries.map((entry) => {
      const { key, label } = formatMonthBucket(entry.date)
      return [key, { key, label, count: allInterviewEntries.filter((e) => e.date.startsWith(key)).length }]
    }),
  ).values(),
).sort((a, b) => b.key.localeCompare(a.key))
