import { CalendarDays, CheckCircle2, ChevronsDownUp, ChevronsUpDown, Layers, RotateCcw, Search, Sparkles } from 'lucide-react'
import { DatePicker, type DatePickerDayItem } from '../../../components/ui/DatePicker/DatePicker'
import { ShadcnSelect, type SelectOption } from '../../../components/ui/ShadcnSelect/ShadcnSelect'
import type { InterviewModuleId, InterviewModuleMeta, InterviewPriority } from '../../../data/interview-hub'

export type ModuleFilter = '全部模块' | '项目与简历' | '语雀八股文' | InterviewModuleId
export type PriorityFilter = '全部级别' | InterviewPriority
export type ViewMode = 'date' | 'module'

interface InterviewToolbarProps {
  query: string
  dateFilter: string
  moduleFilter: ModuleFilter
  priorityFilter: PriorityFilter
  viewMode: ViewMode
  onlyUnchecked: boolean
  flashcardMode: boolean
  allExpanded: boolean
  dateItems: DatePickerDayItem[]
  modules: InterviewModuleMeta[]
  moduleCounts: Record<string, number>
  totalCount: number
  visibleCount: number
  checkedCount: number
  progressPercent: number
  onQueryChange: (v: string) => void
  onDateChange: (v: string) => void
  onModuleChange: (v: ModuleFilter) => void
  onPriorityChange: (v: PriorityFilter) => void
  onViewModeChange: (v: ViewMode) => void
  onToggleUnchecked: () => void
  onToggleFlashcard: () => void
  onToggleExpandAll: () => void
  onResetProgress: () => void
}

export function InterviewToolbar(props: InterviewToolbarProps) {
  const {
    query, dateFilter, moduleFilter, priorityFilter, viewMode, onlyUnchecked, flashcardMode, allExpanded,
    dateItems, modules, moduleCounts, totalCount, visibleCount, checkedCount, progressPercent,
    onQueryChange, onDateChange, onModuleChange, onPriorityChange, onViewModeChange,
    onToggleUnchecked, onToggleFlashcard, onToggleExpandAll, onResetProgress,
  } = props

  const moduleOptions: SelectOption[] = [
    { value: '全部模块', label: '全部模块', meta: `${totalCount} 条` },
    { value: '项目与简历', label: '全部 · 项目经历与简历', meta: `${moduleCounts['项目与简历'] ?? 0} 条` },
    { value: '语雀八股文', label: '全部 · 语雀八股文', meta: `${moduleCounts['语雀八股文'] ?? 0} 条` },
    ...modules.map((m) => ({
      value: m.id,
      label: m.label,
      meta: `${moduleCounts[m.id] ?? 0} 条`,
    })),
  ]

  const priorityOptions: SelectOption[] = [
    { value: '全部级别', label: '全部重要度' },
    { value: '必考', label: '只看「必考」核心' },
    { value: '高频', label: '只看「高频」考点' },
    { value: '加分', label: '只看「加分」亮点' },
  ]

  return (
    <section className="interview-toolbar" aria-label="面试沉淀筛选工具栏">
      <div className="interview-module-strip" role="tablist" aria-label="按模块快捷筛选">
        <button
          type="button"
          className={`interview-mod-pill${moduleFilter === '全部模块' ? ' active' : ''}`}
          onClick={() => onModuleChange('全部模块')}
        >
          全部 <span>{totalCount}</span>
        </button>
        <button
          type="button"
          className={`interview-mod-pill is-group${moduleFilter === '项目与简历' ? ' active' : ''}`}
          onClick={() => onModuleChange('项目与简历')}
        >
          项目与简历 <span>{moduleCounts['项目与简历'] ?? 0}</span>
        </button>
        <button
          type="button"
          className={`interview-mod-pill is-group${moduleFilter === '语雀八股文' ? ' active' : ''}`}
          onClick={() => onModuleChange('语雀八股文')}
        >
          语雀八股文 <span>{moduleCounts['语雀八股文'] ?? 0}</span>
        </button>
        <span className="interview-strip-divider" aria-hidden="true" />
        {modules.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`interview-mod-pill${moduleFilter === m.id ? ' active' : ''}`}
            onClick={() => onModuleChange(m.id)}
            title={m.description}
          >
            {m.shortLabel} <span>{moduleCounts[m.id] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="interview-select-row">
        <div className="review-select-field">
          <span className="review-select-label">按日期选</span>
          <DatePicker
            value={dateFilter}
            allValue="全部日期"
            totalTopics={totalCount}
            days={dateItems}
            onChange={onDateChange}
          />
        </div>

        <div className="review-select-field">
          <span className="review-select-label">按模块选</span>
          <ShadcnSelect
            value={moduleFilter}
            options={moduleOptions}
            onValueChange={(val) => onModuleChange(val as ModuleFilter)}
            ariaLabel="按模块筛选面试内容"
            placeholder="选择模块"
          />
        </div>

        <div className="review-select-field interview-select-narrow">
          <span className="review-select-label">重要度</span>
          <ShadcnSelect
            value={priorityFilter}
            options={priorityOptions}
            onValueChange={(val) => onPriorityChange(val as PriorityFilter)}
            ariaLabel="按重要度筛选"
            placeholder="全部重要度"
          />
        </div>
      </div>

      <div className="review-controls-row">
        <label className="review-search-box">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="搜索项目名、Fiber、HLS、CAS、缓存、手写题、Pushy…"
          />
        </label>

        <div className="interview-view-switch" role="group" aria-label="排序视图">
          <button type="button" className={viewMode === 'date' ? 'active' : ''} onClick={() => onViewModeChange('date')}>
            <CalendarDays size={13} />按日期排列
          </button>
          <button type="button" className={viewMode === 'module' ? 'active' : ''} onClick={() => onViewModeChange('module')}>
            <Layers size={13} />按模块分组
          </button>
        </div>

        <div className="review-action-buttons">
          <button type="button" className={`review-chip-btn${flashcardMode ? ' active' : ''}`} onClick={onToggleFlashcard}>
            <Sparkles size={13} />{flashcardMode ? '闪卡速背：开' : '闪卡速背'}
          </button>
          <button type="button" className={`review-chip-btn${onlyUnchecked ? ' active' : ''}`} onClick={onToggleUnchecked}>
            <CheckCircle2 size={13} />仅未掌握
          </button>
          <button type="button" className="review-chip-btn" onClick={onToggleExpandAll}>
            {allExpanded ? <ChevronsDownUp size={13} /> : <ChevronsUpDown size={13} />}
            {allExpanded ? '全收起' : '全展开'}
          </button>
          {checkedCount > 0 && (
            <button type="button" className="review-chip-btn" onClick={onResetProgress}>
              <RotateCcw size={13} />重置
            </button>
          )}
        </div>
      </div>

      <div className="review-progress-bar">
        <div className="review-progress-meta">
          <strong>当前 {visibleCount} / {totalCount} 条</strong>
          <span>已掌握 {checkedCount} 条（{progressPercent}%）</span>
        </div>
        <div className="review-progress-track">
          <div className="review-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>
    </section>
  )
}
