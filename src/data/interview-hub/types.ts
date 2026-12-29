export type InterviewMenuTab = 'intro' | 'qa' | 'bagu'
export type TechSide = '前端' | '后端'
export type EntryChannel = '反重力问答' | '语雀渠道'
export type InterviewPriority = '必考' | '高频' | '加分'

export interface InterviewFollowUp {
  q: string
  a: string
}

export interface InterviewTable {
  headers: string[]
  rows: string[][]
}

export interface InterviewEntry {
  id: string
  /** ISO 日期，用于按日期倒序展示与日历选择框筛选 */
  date: string
  /** 归属侧：前端 或 后端 */
  side: TechSide
  /** 入库渠道：反重力问答 或 语雀渠道 */
  channel: EntryChannel
  /** 细分标签，如 "分布式锁" / "React Fiber" / "JS 原型链" */
  topicGroup: string
  priority: InterviewPriority
  title: string
  /** 一句话说清（零废话） */
  tldr: string
  /** 原提问或语雀文档出处 */
  source: string
  tags: string[]
  /** 核心大白话详细拆解 */
  points: string[]
  /** 面试直接怎么开口说（30 秒大白话版） */
  spokenAnswer: string
  /** 面试官追问 Q&A（可选） */
  followUps?: InterviewFollowUp[]
  /** 排雷 / 纠偏提示（可选） */
  pitfall?: string
  /** 对比表（可选） */
  table?: InterviewTable
  /** 代码示例（可选） */
  code?: {
    title: string
    snippet: string
  }
}

export interface SelfIntroScript {
  id: string
  label: string
  duration: string
  scene: string
  paragraphs: string[]
  deliveryTips: string[]
}

export interface IntroHookCard {
  hook: string
  whyItWorks: string
  howToFollow: string
}

export interface ResumeDefenseItem {
  risk: string
  answer: string
}

export interface InterviewDateGroup {
  dateKey: string
  label: string
  entries: InterviewEntry[]
}
