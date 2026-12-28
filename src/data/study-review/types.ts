export type ReviewDomain =
  | '后端与并发'
  | 'AI 与 Agent'
  | '前端与端侧'
  | '容器与运维'
  | '面试实战'

export interface ReviewSectionBlock {
  heading: string
  points: string[]
}

export interface ReviewComparisonTable {
  title: string
  headers: string[]
  rows: string[][]
}

export interface ReviewCodeBlock {
  title: string
  language: string
  code: string
}

export interface ReviewPitfall {
  wrong: string
  right: string
}

export interface ReviewTopic {
  id: string
  date: string
  timeLabel: string
  title: string
  domain: ReviewDomain
  tags: string[]
  oneLiner: string
  analogy?: string
  sections?: ReviewSectionBlock[]
  tables?: ReviewComparisonTable[]
  codeBlocks?: ReviewCodeBlock[]
  pitfalls?: ReviewPitfall[]
  interviewPoints: string[]
}

export interface ReviewDay {
  date: string
  weekday: string
  theme: string
  summary: string
  topics: ReviewTopic[]
}

export interface ReviewRedline {
  id: string
  date: string
  topicId: string
  wrong: string
  right: string
}
