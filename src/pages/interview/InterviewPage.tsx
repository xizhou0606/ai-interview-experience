import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { DatePickerDayItem } from '../../components/ui/DatePicker/DatePicker'
import {
  allInterviewEntries,
  antigravityQaEntries,
  baguTopicGroups,
  buildDateOptions,
  groupEntriesByDate,
  introHooks,
  resumeDefenses,
  yuqueBaguEntries,
  type InterviewMenuTab,
} from '../../data/interview-hub'
import { InterviewCard } from './components/InterviewCard'
import { InterviewOutline, type OutlineGroup } from './components/InterviewOutline'
import { InterviewShell } from './components/InterviewShell'
import { InterviewToolbar, type SideFilter } from './components/InterviewToolbar'
import { SelfIntroView } from './components/SelfIntroView'
import { countSides, filterInterviewEntries, getWeekday, parseTabParam, readHashParam } from './interviewFilters'
import { useInterviewProgress } from './useInterviewProgress'

function scrollToDomId(id: string) {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 30)
}

export function InterviewPage({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const [activeTab, setActiveTab] = useState<InterviewMenuTab>(() => {
    const tabParam = parseTabParam(readHashParam('tab'))
    if (tabParam) return tabParam
    const item = readHashParam('item')
    if (item && yuqueBaguEntries.some((e) => e.id === item)) return 'bagu'
    if (item && antigravityQaEntries.some((e) => e.id === item)) return 'qa'
    return 'intro'
  })
  const [dateFilter, setDateFilter] = useState('全部日期')
  const [sideFilter, setSideFilter] = useState<SideFilter>('全部')
  const [topicFilter, setTopicFilter] = useState('全部专题')
  const [query, setQuery] = useState('')
  const [onlyUnchecked, setOnlyUnchecked] = useState(false)
  const [flashcardMode, setFlashcardMode] = useState(false)
  const [highlightedId, setHighlightedId] = useState<string | null>(() => readHashParam('item'))
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    [...antigravityQaEntries.slice(0, 4), ...yuqueBaguEntries.slice(0, 4)].map((e) => e.id),
  )
  const { checkedIds, toggleChecked, resetProgress } = useInterviewProgress()

  useEffect(() => {
    const syncFromHash = () => {
      const tabParam = parseTabParam(readHashParam('tab'))
      const targetItem = readHashParam('item')
      if (tabParam) setActiveTab(tabParam)
      if (!targetItem) return
      if (yuqueBaguEntries.some((e) => e.id === targetItem)) setActiveTab('bagu')
      else if (antigravityQaEntries.some((e) => e.id === targetItem)) setActiveTab('qa')
      setDateFilter('全部日期'); setSideFilter('全部'); setTopicFilter('全部专题'); setOnlyUnchecked(false); setQuery('')
      setHighlightedId(targetItem)
      setExpandedIds((curr) => (curr.includes(targetItem) ? curr : [...curr, targetItem]))
      scrollToDomId(`interview-${targetItem}`)
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const handleSelectTab = (tab: InterviewMenuTab) => {
    setActiveTab(tab); setDateFilter('全部日期'); setSideFilter('全部'); setTopicFilter('全部专题'); setQuery(''); setOnlyUnchecked(false)
  }

  const currentSource = activeTab === 'bagu' ? yuqueBaguEntries : antigravityQaEntries
  const sideCounts = useMemo(() => countSides(currentSource), [currentSource])
  const dateItems = useMemo<DatePickerDayItem[]>(
    () => buildDateOptions(currentSource).map((d) => ({ date: d.date, weekday: getWeekday(d.date), theme: d.sampleTitle, count: d.count })),
    [currentSource],
  )
  const filteredEntries = useMemo(
    () => filterInterviewEntries(currentSource, { dateFilter, sideFilter, topicFilter: activeTab === 'bagu' ? topicFilter : '全部专题', onlyUnchecked, checkedIds, normalizedQuery: query.trim().toLowerCase() }),
    [activeTab, checkedIds, currentSource, dateFilter, onlyUnchecked, query, sideFilter, topicFilter],
  )
  const dateGroups = useMemo(() => groupEntriesByDate(filteredEntries), [filteredEntries])
  const checkedCount = checkedIds.filter((id) => allInterviewEntries.some((e) => e.id === id)).length
  const progressPercent = Math.round((checkedCount / allInterviewEntries.length) * 100)
  const allExpanded = filteredEntries.length > 0 && filteredEntries.every((e) => expandedIds.includes(e.id))

  const outlineGroups = useMemo<OutlineGroup[]>(() => {
    if (activeTab === 'intro') {
      return [
        { id: 'intro-script', label: '一、自我介绍口语稿', children: [{ id: 'intro-script', label: '版本切换与完整口语' }, { id: 'intro-tips', label: '临场怎么说更有底气' }] },
        { id: 'intro-hooks', label: '二、3 个面试高分钩子', count: introHooks.length, children: introHooks.map((h, i) => ({ id: `intro-hook-${i}`, label: h.hook })) },
        { id: 'intro-defenses', label: '三、4 个常见质疑底牌', count: resumeDefenses.length, children: resumeDefenses.map((d, i) => ({ id: `intro-defense-${i}`, label: d.risk })) },
      ]
    }
    return dateGroups.map((grp) => ({
      id: `group-${grp.dateKey}`,
      label: `${grp.dateKey} · ${getWeekday(grp.dateKey)}`,
      count: grp.entries.length,
      children: grp.entries.map((entry) => ({
        id: `interview-${entry.id}`,
        label: entry.title,
        tag: entry.side === '前端' ? '前' : '后',
        tagTone: entry.side === '前端' ? 'fe' : 'be',
      })),
    }))
  }, [activeTab, dateGroups])

  const jumpToChild = (domId: string) => {
    if (domId.startsWith('interview-')) {
      const entryId = domId.slice('interview-'.length)
      setHighlightedId(entryId)
      setExpandedIds((curr) => (curr.includes(entryId) ? curr : [...curr, entryId]))
    }
    scrollToDomId(domId)
  }

  const toggleExpand = (id: string) => setExpandedIds((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]))
  const toggleExpandAll = () =>
    setExpandedIds((curr) => (allExpanded ? curr.filter((id) => !filteredEntries.some((e) => e.id === id)) : Array.from(new Set([...curr, ...filteredEntries.map((e) => e.id)]))))
  const resetFilters = () => { setDateFilter('全部日期'); setSideFilter('全部'); setTopicFilter('全部专题'); setQuery(''); setOnlyUnchecked(false) }

  const headerMeta =
    activeTab === 'intro'
      ? { kicker: '01 · SELF INTRODUCTION', title: '自我介绍', desc: '贴合 7 年全栈与前端技术经理真实履历（极光矩阵），去 AI 味、稳重自信、可直接脱口而出。' }
      : activeTab === 'qa'
        ? { kicker: '02 · ANTIGRAVITY Q&A BY DATE', title: '面试题汇总（按日期）', desc: '完整收录 2026-12-24 至 12-29 在反重力问过的全部问题无遗漏，每题标明前端/后端与提问日期。' }
        : { kicker: '03 · YUQUE KNOWLEDGE BASE', title: '八股文（语雀同步）', desc: '已同步语雀知识库全部 23 篇有效文档，统一标明「语雀渠道」与前端/后端，补全手写代码与排雷纠偏。' }

  return (
    <InterviewShell
      activeTab={activeTab}
      qaCount={antigravityQaEntries.length}
      baguCount={yuqueBaguEntries.length}
      checkedCount={checkedCount}
      totalCount={allInterviewEntries.length}
      progressPercent={progressPercent}
      onSelectTab={handleSelectTab}
      onResetProgress={resetProgress}
      onOpenSearch={() => onOpenSearch?.()}
      outline={<InterviewOutline title={activeTab === 'intro' ? '本页目录' : '日期与题目大纲'} groups={outlineGroups} activeId={highlightedId ? `interview-${highlightedId}` : null} onJumpGroup={scrollToDomId} onJumpChild={jumpToChild} />}
    >
      <div className="ih-container">
        <header className="ih-hero">
          <div className="ih-hero-eyebrow">{headerMeta.kicker}</div>
          <h1>{headerMeta.title}</h1>
          <p>{headerMeta.desc}</p>
        </header>

        {activeTab === 'intro' ? <SelfIntroView /> : (
          <>
            <InterviewToolbar
              query={query} dateFilter={dateFilter} sideFilter={sideFilter} topicFilter={topicFilter}
              topicOptions={activeTab === 'bagu' ? baguTopicGroups : undefined}
              onlyUnchecked={onlyUnchecked} flashcardMode={flashcardMode} allExpanded={allExpanded}
              dateItems={dateItems} sideCounts={sideCounts} visibleCount={filteredEntries.length}
              onQueryChange={setQuery} onDateChange={setDateFilter} onSideChange={setSideFilter}
              onTopicChange={setTopicFilter} onToggleUnchecked={() => setOnlyUnchecked((v) => !v)}
              onToggleFlashcard={() => setFlashcardMode((v) => !v)} onToggleExpandAll={toggleExpandAll} onResetFilters={resetFilters}
            />
            <div className="ih-sections">
              {dateGroups.map((group) => (
                <section className="ih-group" id={`group-${group.dateKey}`} key={group.dateKey}>
                  <header className="ih-group-head">
                    <div className="ih-group-left">
                      <span className="ih-group-badge">{group.dateKey} · {getWeekday(group.dateKey)}</span>
                      <h2>{group.label}</h2>
                    </div>
                    <span className="ih-group-count">{group.entries.length} 题</span>
                  </header>
                  <div className="ih-card-list">
                    {group.entries.map((entry, idx) => (
                      <InterviewCard key={entry.id} index={idx} entry={entry} expanded={expandedIds.includes(entry.id)} flashcardMode={flashcardMode} checked={checkedIds.includes(entry.id)} highlighted={highlightedId === entry.id} onToggleExpand={toggleExpand} onToggleChecked={toggleChecked} />
                    ))}
                  </div>
                </section>
              ))}
              {dateGroups.length === 0 && (
                <div className="ih-empty"><Search size={20} /><div><strong>没有匹配的题目</strong><p>试试清空搜索词，或点击上方「清空全部筛选」。</p></div></div>
              )}
            </div>
          </>
        )}
      </div>
    </InterviewShell>
  )
}
