import { CheckCircle2, ChevronsDownUp, ChevronsUpDown, Search, Sparkles, X } from 'lucide-react'
import { DatePicker, type DatePickerDayItem } from '../../../components/ui/DatePicker/DatePicker'
import { ShadcnSelect, type SelectOption } from '../../../components/ui/ShadcnSelect/ShadcnSelect'
import type { TechSide } from '../../../data/interview-hub'

export type SideFilter = '全部' | TechSide

interface InterviewToolbarProps {
  query: string
  dateFilter: string
  sideFilter: SideFilter
  topicFilter: string
  topicOptions?: string[]
  onlyUnchecked: boolean
  flashcardMode: boolean
  allExpanded: boolean
  dateItems: DatePickerDayItem[]
  sideCounts: { all: number; frontend: number; backend: number }
  visibleCount: number
  onQueryChange: (v: string) => void
  onDateChange: (v: string) => void
  onSideChange: (v: SideFilter) => void
  onTopicChange: (v: string) => void
  onToggleUnchecked: () => void
  onToggleFlashcard: () => void
  onToggleExpandAll: () => void
  onResetFilters: () => void
}

export function InterviewToolbar(props: InterviewToolbarProps) {
  const {
    query, dateFilter, sideFilter, topicFilter, topicOptions, onlyUnchecked, flashcardMode, allExpanded,
    dateItems, sideCounts, visibleCount,
    onQueryChange, onDateChange, onSideChange, onTopicChange,
    onToggleUnchecked, onToggleFlashcard, onToggleExpandAll, onResetFilters,
  } = props

  const selectTopics: SelectOption[] = topicOptions
    ? [{ value: '全部专题', label: '全部专题' }, ...topicOptions.map((t) => ({ value: t, label: t }))]
    : []

  const hasActiveFilter =
    dateFilter !== '全部日期' || sideFilter !== '全部' || topicFilter !== '全部专题' || Boolean(query.trim()) || onlyUnchecked

  return (
    <section className="ih-toolbar" aria-label="按日期与前后端筛选">
      <div className={`ih-toolbar-grid${topicOptions ? ' has-topic' : ''}`}>
        <div className="ih-field">
          <span className="ih-field-label">按日期筛选</span>
          <DatePicker
            value={dateFilter}
            allValue="全部日期"
            totalTopics={sideCounts.all}
            days={dateItems}
            onChange={onDateChange}
          />
        </div>

        <div className="ih-field">
          <span className="ih-field-label">前端 / 后端筛选</span>
          <div className="ih-side-switch" role="group" aria-label="前端或后端筛选">
            <button type="button" className={sideFilter === '全部' ? 'active' : ''} onClick={() => onSideChange('全部')}>
              全部 <em>{sideCounts.all}</em>
            </button>
            <button type="button" className={sideFilter === '前端' ? 'active' : ''} onClick={() => onSideChange('前端')}>
              前端 <em>{sideCounts.frontend}</em>
            </button>
            <button type="button" className={sideFilter === '后端' ? 'active' : ''} onClick={() => onSideChange('后端')}>
              后端 <em>{sideCounts.backend}</em>
            </button>
          </div>
        </div>

        {topicOptions && (
          <div className="ih-field">
            <span className="ih-field-label">八股专题</span>
            <ShadcnSelect
              value={topicFilter}
              options={selectTopics}
              onValueChange={onTopicChange}
              ariaLabel="按八股专题筛选"
              placeholder="全部专题"
            />
          </div>
        )}
      </div>

      <div className="ih-toolbar-bottom">
        <label className="ih-search-field">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="搜索关键词：Redis、Fiber、CAS、ONNX、Kafka、原型链、缓存…"
          />
          {query && (
            <button type="button" className="ih-clear-input" onClick={() => onQueryChange('')} aria-label="清空搜索">
              <X size={13} />
            </button>
          )}
        </label>

        <div className="ih-toolbar-actions">
          <button type="button" className={`ih-toggle-btn${flashcardMode ? ' active' : ''}`} onClick={onToggleFlashcard}>
            <Sparkles size={13} />闪卡速背
          </button>
          <button type="button" className={`ih-toggle-btn${onlyUnchecked ? ' active' : ''}`} onClick={onToggleUnchecked}>
            <CheckCircle2 size={13} />仅未掌握
          </button>
          <button type="button" className="ih-toggle-btn" onClick={onToggleExpandAll}>
            {allExpanded ? <ChevronsDownUp size={13} /> : <ChevronsUpDown size={13} />}
            {allExpanded ? '全收起' : '全展开'}
          </button>
        </div>
      </div>

      <div className="ih-toolbar-status">
        <span>当前显示 <strong>{visibleCount}</strong> / {sideCounts.all} 题</span>
        {hasActiveFilter && (
          <button type="button" className="ih-reset-filter-btn" onClick={onResetFilters}>
            清空全部筛选
          </button>
        )}
      </div>
    </section>
  )
}
