import { Search } from 'lucide-react'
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
  const [dateFilter, setDateFilter] = useState<DateFilter>(() => {
    const initialDate = readHashParam('date')
    return initialDate && studyReviewDays.some((day) => day.date === initialDate) ? initialDate : '全部日期'
  })
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('全部领域')
  const [query, setQuery] = useState('')
  const [onlyUnreviewed, setOnlyUnreviewed] = useState(false)
  const [compactMode, setCompactMode] = useState(false)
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

  const normalizedQuery = query.trim().toLowerCase()

  const visibleDays = useMemo(() => {
    return studyReviewDays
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
            ...topic.interviewPoints,
            ...(topic.sections ?? []).flatMap((section) => [section.heading, ...section.points]),
          ].join(' ').toLowerCase()
          return haystack.includes(normalizedQuery)
        }),
      }))
      .filter((day) => day.topics.length > 0)
  }, [checkedIds, dateFilter, domainFilter, normalizedQuery, onlyUnreviewed])

  const visibleTopics = useMemo(() => visibleDays.flatMap((day) => day.topics), [visibleDays])
  const reviewedCount = checkedIds.filter((id) => allReviewTopics.some((topic) => topic.id === id)).length
  const progressPercent = Math.round((reviewedCount / allReviewTopics.length) * 100)
  const allExpanded = visibleTopics.length > 0 && visibleTopics.every((topic) => expandedIds.includes(topic.id))

  const toc = useMemo(() => {
    const items = ['考前排雷红线']
    if (visibleDays.length === 1) {
      return [...items, ...visibleDays[0].topics.map((topic, index) => `${String(index + 1).padStart(2, '0')} · ${topic.title}`)]
    }
    return [...items, ...visibleDays.map((day) => `${day.date}（${day.weekday}）`)]
  }, [visibleDays])

  const toggleExpand = (id: string) => {
    setExpandedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds((current) => current.filter((id) => !visibleTopics.some((topic) => topic.id === id)))
    } else {
      setExpandedIds((current) => Array.from(new Set([...current, ...visibleTopics.map((topic) => topic.id)])))
    }
  }

  const jumpToTopic = (topicId: string) => {
    const target = allReviewTopics.find((topic) => topic.id === topicId)
    if (target && dateFilter !== '全部日期' && dateFilter !== target.date) setDateFilter(target.date)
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
      <div className="review-page">
        <PageIntro
          kicker="STUDY REVIEW · 2026-12-24 TO 2026-12-28"
          title="按日期复习笔记"
          description="去废话精炼版：用日期选择框按天切题，支持一键开启「闪卡速背」只刷核心结论、避坑和面试 30 秒口语。"
          stats={[
            [String(studyReviewDays.length), '天日志'],
            [String(allReviewTopics.length), '个专题'],
            [String(studyReviewRedlines.length), '条红线'],
            [`${progressPercent}%`, `已掌握 ${reviewedCount}/${allReviewTopics.length}`],
          ]}
        />

        <ReviewToolbar
          query={query}
          dateFilter={dateFilter}
          domainFilter={domainFilter}
          onlyUnreviewed={onlyUnreviewed}
          compactMode={compactMode}
          days={studyReviewDays}
          totalTopics={allReviewTopics.length}
          visibleTopicCount={visibleTopics.length}
          reviewedCount={reviewedCount}
          progressPercent={progressPercent}
          allExpanded={allExpanded}
          onQueryChange={setQuery}
          onDateChange={setDateFilter}
          onDomainChange={setDomainFilter}
          onToggleUnreviewed={() => setOnlyUnreviewed((value) => !value)}
          onToggleCompactMode={() => setCompactMode((value) => !value)}
          onToggleExpandAll={toggleExpandAll}
          onResetProgress={resetProgress}
        />

        <ReviewRedlinesSection redlines={studyReviewRedlines} activeDate={dateFilter} onJumpToTopic={jumpToTopic} />

        {visibleDays.map((day, dayIndex) => (
          <section className="review-day" key={day.date} id={visibleDays.length > 1 ? `section-${dayIndex + 1}` : undefined}>
            <header className="review-day-header">
              <div className="review-day-eyebrow">
                <span className="review-day-pill">{day.date} · {day.weekday}</span>
                <em>{day.topics.length} 个专题</em>
              </div>
              <h2>{day.theme}</h2>
              <p>{day.summary}</p>
            </header>

            <div className="review-topic-list">
              {day.topics.map((topic, topicIndex) => (
                <div key={topic.id} id={visibleDays.length === 1 ? `section-${topicIndex + 1}` : undefined}>
                  <ReviewTopicCard
                    index={topicIndex}
                    topic={topic}
                    expanded={expandedIds.includes(topic.id)}
                    compactMode={compactMode}
                    reviewed={checkedIds.includes(topic.id)}
                    highlighted={highlightedId === topic.id}
                    onToggleExpand={toggleExpand}
                    onToggleReviewed={toggleReviewed}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}

        {visibleDays.length === 0 && (
          <div className="news-empty">
            <Search size={20} />
            <div>
              <strong>没有匹配的复习专题</strong>
              <p>清空关键词或在日期选择框切回“全部日期”。</p>
            </div>
          </div>
        )}
      </div>
    </DocsShell>
  )
}
