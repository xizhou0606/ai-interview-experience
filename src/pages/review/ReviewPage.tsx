import { CheckCircle2, RotateCcw, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DocsShell } from '../../components/docs/DocsShell/DocsShell'
import { PageIntro } from '../../components/docs/PageIntro/PageIntro'
import { allReviewTopics, studyReviewDays, studyReviewRedlines } from '../../data/study-review'
import { ReviewRedlinesSection } from './components/ReviewRedlinesSection'
import { ReviewToolbar, type DateFilter, type DomainFilter } from './components/ReviewToolbar'
import { ReviewTopicCard } from './components/ReviewTopicCard'
import { useReviewProgress } from './useReviewProgress'

function readHashParam(key: string): string | null {
  const query = window.location.hash.split('?')[1]
  if (!query) return null
  return new URLSearchParams(query).get(key)
}

export function ReviewPage() {
  const [dateFilter, setDateFilter] = useState<DateFilter>(() => readHashParam('date') || '全部日期')
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('全部领域')
  const [query, setQuery] = useState('')
  const [oldestFirst, setOldestFirst] = useState(false)
  const [onlyUnreviewed, setOnlyUnreviewed] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(() => readHashParam('topic'))
  const [expandedIds, setExpandedIds] = useState<string[]>(() => allReviewTopics.map((topic) => topic.id))
  const { checkedIds, toggleReviewed, resetProgress } = useReviewProgress()

  useEffect(() => {
    const syncFromHash = () => {
      const targetTopic = readHashParam('topic')
      const targetDate = readHashParam('date')
      if (targetDate && studyReviewDays.some((day) => day.date === targetDate)) setDateFilter(targetDate)
      if (!targetTopic) return
      setDateFilter('全部日期')
      setDomainFilter('全部领域')
      setOnlyUnreviewed(false)
      setQuery('')
      setHighlightedId(targetTopic)
      setExpandedIds((current) => (current.includes(targetTopic) ? current : [...current, targetTopic]))
      window.setTimeout(() => {
        document.getElementById(`topic-${targetTopic}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const orderedDays = useMemo(() => (oldestFirst ? [...studyReviewDays].reverse() : studyReviewDays), [oldestFirst])
  const normalizedQuery = query.trim().toLowerCase()

  const visibleDays = useMemo(() => {
    return orderedDays
      .filter((day) => dateFilter === '全部日期' || day.date === dateFilter)
      .map((day) => ({
        ...day,
        topics: day.topics.filter((topic) => {
          if (domainFilter !== '全部领域' && topic.domain !== domainFilter) return false
          if (onlyUnreviewed && checkedIds.includes(topic.id)) return false
          if (!normalizedQuery) return true
          const haystack = [
            topic.title,
            topic.oneLiner,
            topic.analogy ?? '',
            topic.domain,
            topic.date,
            ...topic.tags,
            topic.interviewAnswer,
            ...topic.sections.flatMap((section) => [section.heading, ...section.points]),
          ].join(' ').toLowerCase()
          return haystack.includes(normalizedQuery)
        }),
      }))
      .filter((day) => day.topics.length > 0)
  }, [checkedIds, dateFilter, domainFilter, normalizedQuery, onlyUnreviewed, orderedDays])

  const visibleTopicCount = visibleDays.reduce((total, day) => total + day.topics.length, 0)
  const reviewedCount = checkedIds.filter((id) => allReviewTopics.some((topic) => topic.id === id)).length
  const progressPercent = Math.round((reviewedCount / allReviewTopics.length) * 100)
  const toc = useMemo(
    () => ['考前 12 条排雷红线', ...visibleDays.map((day) => `${day.date}（${day.weekday}）`)],
    [visibleDays],
  )

  const toggleExpand = (id: string) => {
    setExpandedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const jumpToTopic = (topicId: string) => {
    setDateFilter('全部日期')
    setDomainFilter('全部领域')
    setOnlyUnreviewed(false)
    setQuery('')
    setHighlightedId(topicId)
    setExpandedIds((current) => (current.includes(topicId) ? current : [...current, topicId]))
    window.setTimeout(() => {
      document.getElementById(`topic-${topicId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  return (
    <DocsShell active="review" toc={toc}>
      <PageIntro
        kicker="STUDY REVIEW · 2026-12-24 TO 2026-12-28"
        title="按日期整理的个人全量复习笔记"
        description="完整归档 12 月 24 日至 28 日 5 天深度学习过的全部高频面试知识点。每一节都保留大白话秒懂模型、生活类比、核心拆解、对比表、关键 SQL/代码、当天纠偏的排雷红线与面试直接背诵版，支持本地勾选复习进度。"
        stats={[
          [String(studyReviewDays.length), '天学习日志'],
          [String(allReviewTopics.length), '个深度专题'],
          [String(studyReviewRedlines.length), '条排雷红线'],
          [`${reviewedCount}/${allReviewTopics.length}`, `已复习 (${progressPercent}%)`],
        ]}
      />

      <div className="review-progress-bar" aria-label="复习进度">
        <div className="review-progress-copy">
          <span><CheckCircle2 size={15} /> 本地复习进度：已完成 <strong>{reviewedCount}</strong> / {allReviewTopics.length} 个专题（{progressPercent}%）</span>
          {reviewedCount > 0 && (
            <button type="button" className="review-text-btn" onClick={resetProgress}>
              <RotateCcw size={13} />重置进度
            </button>
          )}
        </div>
        <div className="review-progress-track"><i style={{ width: `${progressPercent}%` }} /></div>
      </div>

      <ReviewToolbar
        query={query}
        dateFilter={dateFilter}
        domainFilter={domainFilter}
        onlyUnreviewed={onlyUnreviewed}
        oldestFirst={oldestFirst}
        orderedDays={orderedDays}
        visibleTopicCount={visibleTopicCount}
        onQueryChange={setQuery}
        onDateChange={setDateFilter}
        onDomainChange={setDomainFilter}
        onToggleUnreviewed={() => setOnlyUnreviewed((value) => !value)}
        onToggleOrder={() => setOldestFirst((value) => !value)}
        onExpandAll={() => setExpandedIds(allReviewTopics.map((topic) => topic.id))}
        onCollapseAll={() => setExpandedIds([])}
      />

      <ReviewRedlinesSection redlines={studyReviewRedlines} onJumpToTopic={jumpToTopic} />

      {visibleDays.map((day, index) => (
        <section className="review-day" key={day.date} id={`section-${index + 1}`}>
          <header className="review-day-header">
            <div className="review-day-date">
              <span className="review-day-pill">{day.date} · {day.weekday}</span>
              <em>{day.topics.length} 个深度专题</em>
            </div>
            <h2>{day.theme}</h2>
            <p>{day.summary}</p>
          </header>

          <div className="review-topic-list">
            {day.topics.map((topic) => (
              <ReviewTopicCard
                key={topic.id}
                topic={topic}
                expanded={expandedIds.includes(topic.id)}
                reviewed={checkedIds.includes(topic.id)}
                highlighted={highlightedId === topic.id}
                onToggleExpand={toggleExpand}
                onToggleReviewed={toggleReviewed}
              />
            ))}
          </div>
        </section>
      ))}

      {visibleDays.length === 0 && (
        <div className="news-empty">
          <Search size={20} />
          <div>
            <strong>没有匹配的复习专题</strong>
            <p>试试清空关键词，或切换回“全部日期 / 全部领域”查看全部 {allReviewTopics.length} 个深度知识点。</p>
          </div>
        </div>
      )}
    </DocsShell>
  )
}
