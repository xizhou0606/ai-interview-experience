import { CalendarDays, CheckCircle2, ChevronsDownUp, ChevronsUpDown, Layers, Search, Sparkles, X } from 'lucide-react'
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
  onQueryChange: (v: string) => void
  onDateChange: (v: string) => void
  onModuleChange: (v: ModuleFilter) => void
  onPriorityChange: (v: PriorityFilter) => void
  onViewModeChange: (v: ViewMode) => void
  onToggleUnchecked: () => void
  onToggleFlashcard: () => void
  onToggleExpandAll: () => void
  onResetFilters: () => void
}

export function InterviewToolbar(props: InterviewToolbarProps) {
  const {
    query, dateFilter, moduleFilter, priorityFilter, viewMode, onlyUnchecked, flashcardMode, allExpanded,
    dateItems, modules, moduleCounts, totalCount, visibleCount,
    onQueryChange, onDateChange, onModuleChange, onPriorityChange, onViewModeChange,
    onToggleUnchecked, onToggleFlashcard, onToggleExpandAll, onResetFilters,
  } = props

  const moduleOptions: SelectOption[] = [
    { value: '全部模块', label: '全部模块', meta: `${totalCount} 条` },
    { value: '项目与简历', label: '项目经历与简历', meta: `${moduleCounts['项目与简历'] ?? 0} 条` },
    { value: '语雀八股文', label: '语雀全量八股文', meta: `${moduleCounts['语雀八股文'] ?? 0} 条` },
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

  const hasActiveFilter =
    dateFilter !== '全部日期' || moduleFilter !== '全部模块' || priorityFilter !== '全部级别' || Boolean(query.trim()) || onlyUnchecked

  return (
    <section className="ih-toolbar" aria-label="筛选与视图工具栏">
      <div className="ih-toolbar-grid">
        <div className="ih-field">
          <span className="ih-field-label">按日期筛选</span>
          <DatePicker
            value={dateFilter}
            allValue="全部日期"
            totalTopics={totalCount}
            days={dateItems}
            onChange={onDateChange}
          />
        </div>

        <div className="ih-field">
          <span className="ih-field-label">按模块筛选</span>
          <ShadcnSelect
            value={moduleFilter}
            options={moduleOptions}
            onValueChange={(val) => onModuleChange(val as ModuleFilter)}
            ariaLabel="按模块筛选"
            placeholder="选择模块"
          />
        </div>

        <div className="ih-field">
          <span className="ih-field-label">重要度</span>
          <ShadcnSelect
            value={priorityFilter}
            options={priorityOptions}
            onValueChange={(val) => onPriorityChange(val as PriorityFilter)}
            ariaLabel="按重要度筛选"
            placeholder="全部重要度"
          />
        </div>
      </div>

      <div className="ih-toolbar-bottom">
        <label className="ih-search-field">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="搜索项目名、Fiber、HLS、CAS、缓存、手写题…"
          />
          {query && (
            <button type="button" className="ih-clear-input" onClick={() => onQueryChange('')} aria-label="清空搜索">
              <X size={13} />
            </button>
          )}
        </label>

        <div className="ih-toolbar-actions">
          <div className="ih-segmented" role="group" aria-label="排列方式">
            <button type="button" className={viewMode === 'date' ? 'active' : ''} onClick={() => onViewModeChange('date')}>
              <CalendarDays size={13} />按日期
            </button>
            <button type="button" className={viewMode === 'module' ? 'active' : ''} onClick={() => onViewModeChange('module')}>
              <Layers size={13} />按模块
            </button>
          </div>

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
        <span>当前显示 <strong>{visibleCount}</strong> / {totalCount} 条</span>
        {hasActiveFilter && (
          <button type="button" className="ih-reset-filter-btn" onClick={onResetFilters}>
            清空全部筛选
          </button>
        )}
      </div>
    </section>
  )
}
