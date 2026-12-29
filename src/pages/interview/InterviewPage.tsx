import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { DatePickerDayItem } from '../../components/ui/DatePicker/DatePicker'
import { allInterviewEntries, interviewDateOptions, interviewModules, moduleMetaMap, type InterviewModuleId } from '../../data/interview-hub'
import { InterviewCard } from './components/InterviewCard'
import { InterviewShell } from './components/InterviewShell'
import { InterviewToolbar, type ModuleFilter, type PriorityFilter, type ViewMode } from './components/InterviewToolbar'
import { buildInterviewSections, buildModuleCounts, filterInterviewEntries, getWeekday, parseModuleParam, readHashParam } from './interviewFilters'
import { useInterviewProgress } from './useInterviewProgress'

export function InterviewPage({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const [dateFilter, setDateFilter] = useState<string>(() => readHashParam('date') || '全部日期')
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>(() => parseModuleParam(readHashParam('module')) ?? '全部模块')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('全部级别')
  const [viewMode, setViewMode] = useState<ViewMode>('date')
  const [query, setQuery] = useState('')
  const [onlyUnchecked, setOnlyUnchecked] = useState(false)
  const [flashcardMode, setFlashcardMode] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(() => readHashParam('item'))
  const [expandedIds, setExpandedIds] = useState<string[]>(() => allInterviewEntries.slice(0, 4).map((item) => item.id))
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
    () => interviewDateOptions.map((d) => ({ date: d.date, weekday: getWeekday(d.date), theme: d.sampleTitle, count: d.count })),
    [],
  )
  const moduleCounts = useMemo(() => buildModuleCounts(allInterviewEntries), [])
  const normalizedQuery = query.trim().toLowerCase()

  const filteredEntries = useMemo(
    () => filterInterviewEntries(allInterviewEntries, { dateFilter, moduleFilter, priorityFilter, onlyUnchecked, checkedIds, normalizedQuery }),
    [checkedIds, dateFilter, moduleFilter, normalizedQuery, onlyUnchecked, priorityFilter],
  )
  const groupedSections = useMemo(() => buildInterviewSections(filteredEntries, viewMode), [filteredEntries, viewMode])

  const checkedCount = checkedIds.filter((id) => allInterviewEntries.some((e) => e.id === id)).length
  const progressPercent = Math.round((checkedCount / allInterviewEntries.length) * 100)
  const allExpanded = filteredEntries.length > 0 && filteredEntries.every((e) => expandedIds.includes(e.id))

  const activeHeading =
    moduleFilter === '全部模块'
      ? { title: '面试沉淀与项目复盘', desc: '汇总全工作区 AI/全栈项目、7 年履历深挖、简历排雷与语雀全量八股文。零废话大白话直出，按日期与模块双维检索。' }
      : moduleFilter === '项目与简历'
        ? { title: '项目经历与简历深挖', desc: '覆盖明峰科技四大核心产品、全部工作区实战项目、2018-2026 完整履历与技术经理排雷话术。' }
        : moduleFilter === '语雀八股文'
          ? { title: '语雀全量八股文库', desc: '已提取语雀知识库全部 23 篇有效文档，补全原截图代码并标注面试易踩坑纠偏。' }
          : {
              title: moduleMetaMap.get(moduleFilter as InterviewModuleId)?.label ?? '面试沉淀',
              desc: moduleMetaMap.get(moduleFilter as InterviewModuleId)?.description ?? '',
            }

  const toggleExpand = (id: string) => setExpandedIds((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]))
  const toggleExpandAll = () =>
    setExpandedIds((curr) => (allExpanded ? curr.filter((id) => !filteredEntries.some((e) => e.id === id)) : Array.from(new Set([...curr, ...filteredEntries.map((e) => e.id)]))))
  const resetFilters = () => { setDateFilter('全部日期'); setModuleFilter('全部模块'); setPriorityFilter('全部级别'); setQuery(''); setOnlyUnchecked(false) }

  return (
    <InterviewShell
      activeModule={moduleFilter}
      modules={interviewModules}
      moduleCounts={moduleCounts}
      totalCount={allInterviewEntries.length}
      checkedCount={checkedCount}
      progressPercent={progressPercent}
      onSelectModule={setModuleFilter}
      onResetProgress={resetProgress}
      onOpenSearch={() => onOpenSearch?.()}
    >
      <div className="ih-container">
        <header className="ih-hero">
          <div className="ih-hero-eyebrow">INTERVIEW WORKSPACE · 独立面试库</div>
          <h1>{activeHeading.title}</h1>
          <p>{activeHeading.desc}</p>
        </header>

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
          onQueryChange={setQuery}
          onDateChange={setDateFilter}
          onModuleChange={setModuleFilter}
          onPriorityChange={setPriorityFilter}
          onViewModeChange={setViewMode}
          onToggleUnchecked={() => setOnlyUnchecked((v) => !v)}
          onToggleFlashcard={() => setFlashcardMode((v) => !v)}
          onToggleExpandAll={toggleExpandAll}
          onResetFilters={resetFilters}
        />

        <div className="ih-sections">
          {groupedSections.map((section) => (
            <section className="ih-group" key={section.key}>
              <header className="ih-group-head">
                <div className="ih-group-left">
                  <span className="ih-group-badge">{section.badge}</span>
                  <h2>{section.title}</h2>
                  {section.subtitle && <span className="ih-group-sub">{section.subtitle}</span>}
                </div>
                <span className="ih-group-count">{section.entries.length} 条</span>
              </header>

              <div className="ih-card-list">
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
            <div className="ih-empty">
              <Search size={20} />
              <div>
                <strong>没有匹配的面试条目</strong>
                <p>试试清空搜索词，或点击上方「清空全部筛选」。</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </InterviewShell>
  )
}
