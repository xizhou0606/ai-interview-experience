import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DocsShell } from '../../components/docs/DocsShell/DocsShell'
import { PageIntro } from '../../components/docs/PageIntro/PageIntro'
import type { DatePickerDayItem } from '../../components/ui/DatePicker/DatePicker'
import { allInterviewEntries, interviewDateOptions, interviewModules } from '../../data/interview-hub'
import { InterviewCard } from './components/InterviewCard'
import {
  InterviewToolbar,
  type ModuleFilter,
  type PriorityFilter,
  type ViewMode,
} from './components/InterviewToolbar'
import {
  buildInterviewSections,
  buildModuleCounts,
  filterInterviewEntries,
  getWeekday,
  parseModuleParam,
  readHashParam,
} from './interviewFilters'
import { useInterviewProgress } from './useInterviewProgress'

export function InterviewPage() {
  const [dateFilter, setDateFilter] = useState<string>(() => readHashParam('date') || '全部日期')
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>(
    () => parseModuleParam(readHashParam('module')) ?? '全部模块',
  )
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('全部级别')
  const [viewMode, setViewMode] = useState<ViewMode>('date')
  const [query, setQuery] = useState('')
  const [onlyUnchecked, setOnlyUnchecked] = useState(false)
  const [flashcardMode, setFlashcardMode] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(() => readHashParam('item'))
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    allInterviewEntries.slice(0, 6).map((item) => item.id),
  )
  const { checkedIds, toggleChecked, resetProgress } = useInterviewProgress()

  useEffect(() => {
    const syncFromHash = () => {
      const targetMod = parseModuleParam(readHashParam('module'))
      if (targetMod) setModuleFilter(targetMod)
      const targetItem = readHashParam('item')
      if (!targetItem) return
      setDateFilter('全部日期')
      setModuleFilter('全部模块')
      setPriorityFilter('全部级别')
      setOnlyUnchecked(false)
      setQuery('')
      setHighlightedId(targetItem)
      setExpandedIds((curr) => (curr.includes(targetItem) ? curr : [...curr, targetItem]))
      window.setTimeout(() => {
        document.getElementById(`interview-${targetItem}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const dateItems = useMemo<DatePickerDayItem[]>(
    () =>
      interviewDateOptions.map((d) => ({
        date: d.date,
        weekday: getWeekday(d.date),
        theme: d.sampleTitle,
        count: d.count,
      })),
    [],
  )

  const moduleCounts = useMemo(() => buildModuleCounts(allInterviewEntries), [])
  const normalizedQuery = query.trim().toLowerCase()

  const filteredEntries = useMemo(
    () =>
      filterInterviewEntries(allInterviewEntries, {
        dateFilter,
        moduleFilter,
        priorityFilter,
        onlyUnchecked,
        checkedIds,
        normalizedQuery,
      }),
    [checkedIds, dateFilter, moduleFilter, normalizedQuery, onlyUnchecked, priorityFilter],
  )

  const groupedSections = useMemo(
    () => buildInterviewSections(filteredEntries, viewMode),
    [filteredEntries, viewMode],
  )

  const checkedCount = checkedIds.filter((id) => allInterviewEntries.some((e) => e.id === id)).length
  const progressPercent = Math.round((checkedCount / allInterviewEntries.length) * 100)
  const allExpanded = filteredEntries.length > 0 && filteredEntries.every((e) => expandedIds.includes(e.id))
  const toc = useMemo(() => groupedSections.map((s) => `${s.pill} (${s.entries.length})`), [groupedSections])

  const toggleExpand = (id: string) => {
    setExpandedIds((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]))
  }

  const toggleExpandAll = () => {
    setExpandedIds((curr) =>
      allExpanded
        ? curr.filter((id) => !filteredEntries.some((e) => e.id === id))
        : Array.from(new Set([...curr, ...filteredEntries.map((e) => e.id)])),
    )
  }

  return (
    <DocsShell active="interview" toc={toc}>
      <div className="interview-page">
        <PageIntro
          kicker="INTERVIEW HUB · 2018 – 2026 全量面试沉淀"
          title="面试沉淀与项目复盘"
          description="独立面试专题：汇总全工作区 AI/全栈项目、7 年履历深挖、简历排雷与语雀全量八股文。零废话大白话直出，支持按日期排列与按模块一键筛选。"
          stats={[
            [String(allInterviewEntries.length), '条核心沉淀'],
            [String(interviewModules.length), '大细分模块'],
            [String(moduleCounts['项目与简历'] ?? 0), '项目与排雷'],
            [`${progressPercent}%`, `已掌握 ${checkedCount}/${allInterviewEntries.length}`],
          ]}
        />

        <InterviewToolbar
          query={query}
          dateFilter={dateFilter}
          moduleFilter={moduleFilter}
          priorityFilter={priorityFilter}
          viewMode={viewMode}
          onlyUnchecked={onlyUnchecked}
          flashcardMode={flashcardMode}
          allExpanded={allExpanded}
          dateItems={dateItems}
          modules={interviewModules}
          moduleCounts={moduleCounts}
          totalCount={allInterviewEntries.length}
          visibleCount={filteredEntries.length}
          checkedCount={checkedCount}
          progressPercent={progressPercent}
          onQueryChange={setQuery}
          onDateChange={setDateFilter}
          onModuleChange={setModuleFilter}
          onPriorityChange={setPriorityFilter}
          onViewModeChange={setViewMode}
          onToggleUnchecked={() => setOnlyUnchecked((v) => !v)}
          onToggleFlashcard={() => setFlashcardMode((v) => !v)}
          onToggleExpandAll={toggleExpandAll}
          onResetProgress={resetProgress}
        />

        {groupedSections.map((section, secIdx) => (
          <section className="review-day interview-group" key={section.key} id={`section-${secIdx}`}>
            <header className="review-day-header">
              <div className="review-day-eyebrow">
                <span className="review-day-pill">{section.pill}</span>
                <em>{section.entries.length} 条</em>
              </div>
              <h2>{section.title}</h2>
              {section.subtitle && <p>{section.subtitle}</p>}
            </header>

            <div className="review-topic-list">
              {section.entries.map((entry, idx) => (
                <InterviewCard
                  key={entry.id}
                  index={idx}
                  entry={entry}
                  expanded={expandedIds.includes(entry.id)}
                  flashcardMode={flashcardMode}
                  checked={checkedIds.includes(entry.id)}
                  highlighted={highlightedId === entry.id}
                  onToggleExpand={toggleExpand}
                  onToggleChecked={toggleChecked}
                />
              ))}
            </div>
          </section>
        ))}

        {groupedSections.length === 0 && (
          <div className="news-empty">
            <Search size={20} />
            <div>
              <strong>没有匹配的面试条目</strong>
              <p>试试清空搜索词，或把日期与模块切回“全部”。</p>
            </div>
          </div>
        )}
      </div>
    </DocsShell>
  )
}
