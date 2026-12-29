export type InterviewModuleId =
  | 'projects-ai'
  | 'projects-history'
  | 'strategy'
  | 'bagu-js'
  | 'bagu-react'
  | 'bagu-network'
  | 'bagu-engineering'
  | 'bagu-crossplatform'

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
  /** ISO 日期用于按时间倒序排列与日期筛选（项目取最新交付/核心里程碑日期，八股文取语雀归档/更新日期） */
  date: string
  /** 展示用时间段或日期标签，如 "2026/03 - 至今" 或 "2024-03-12 语雀" */
  period: string
  module: InterviewModuleId
  subCategory: string
  priority: InterviewPriority
  title: string
  /** 一句话核心结论（零废话） */
  tldr: string
  /** 来源标签（如 "明峰科技 · 核心矩阵" / "语雀八股文 · react原理，继承"） */
  source: string
  tags: string[]
  /** 核心大白话要点（关键词加粗用 **...** 或清晰短句） */
  points: string[]
  /** 面试官面前可直接脱口而出的 30 秒口语版 */
  spokenAnswer: string
  /** 面试官必追问的硬核 Q&A（可选） */
  followUps?: InterviewFollowUp[]
  /** 高频避坑 / 纠偏提示（可选） */
  pitfall?: string
  /** 精炼对比表（可选） */
  table?: InterviewTable
  /** 精炼手写/核心代码（可选） */
  code?: {
    title: string
    snippet: string
  }
}

export interface InterviewModuleMeta {
  id: InterviewModuleId
  label: string
  shortLabel: string
  group: '项目与简历' | '语雀八股文'
  description: string
}

export interface InterviewDateGroup {
  dateKey: string
  label: string
  entries: InterviewEntry[]
}
