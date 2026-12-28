import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Filter,
  Minimize2,
  RotateCcw,
  Search,
} from 'lucide-react'
import { REVIEW_DOMAINS, type ReviewDay, type ReviewDomain } from '../../../data/study-review'

export type DateFilter = '全部日期' | string
export type DomainFilter = '全部领域' | ReviewDomain

interface ReviewToolbarProps {
  query: string
  dateFilter: DateFilter
  domainFilter: DomainFilter
  onlyUnreviewed: boolean
  days: ReviewDay[]
  totalTopics: number
  visibleTopicCount: number
  reviewedCount: number
  progressPercent: number
  allExpanded: boolean
  onQueryChange: (value: string) => void
  onDateChange: (value: DateFilter) => void
  onDomainChange: (value: DomainFilter) => void
  onToggleUnreviewed: () => void
  onToggleExpandAll: () => void
  onResetProgress: () => void
}

export function ReviewToolbar({
  query,
  dateFilter,
  domainFilter,
  onlyUnreviewed,
  days,
  totalTopics,
  visibleTopicCount,
  reviewedCount,
  progressPercent,
  allExpanded,
  onQueryChange,
  onDateChange,
  onDomainChange,
  onToggleUnreviewed,
  onToggleExpandAll,
  onResetProgress,
}: ReviewToolbarProps) {
  const currentIndex = days.findIndex((day) => day.date === dateFilter)
  const canStepNewer = currentIndex > 0
  const canStepOlder = currentIndex >= 0 && currentIndex < days.length - 1

  const stepOlder = () => {
    if (dateFilter === '全部日期') onDateChange(days[0].date)
    else if (canStepOlder) onDateChange(days[currentIndex + 1].date)
  }

  const stepNewer = () => {
    if (canStepNewer) onDateChange(days[currentIndex - 1].date)
  }

  return (
    <section className="review-control-deck" aria-label="日期选择与筛选">
      <div className="review-control-grid">
        <div className="review-field review-date-field">
          <label htmlFor="review-date-select">
            <CalendarDays size={14} />
            <span>选择复习日期</span>
          </label>
          <div className="review-date-picker-row">
            <button
              type="button"
              className="review-step-btn"
              onClick={stepOlder}
              disabled={dateFilter !== '全部日期' && !canStepOlder}
              title="前一天（更早）"
              aria-label="切换到前一天"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="review-select-wrap">
              <select
                id="review-date-select"
                className="review-select"
                value={dateFilter}
                onChange={(event) => onDateChange(event.target.value)}
              >
                <option value="全部日期">
                  全部日期（{days[days.length - 1]?.date} ~ {days[0]?.date} · 共 {totalTopics} 专题）
                </option>
                {days.map((day) => (
                  <option key={day.date} value={day.date}>
                    {day.date}（{day.weekday}）· {day.topics.length} 专题 · {day.theme}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="review-step-btn"
              onClick={stepNewer}
              disabled={!canStepNewer}
              title="后一天（更新）"
              aria-label="切换到后一天"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="review-field review-domain-field">
          <label htmlFor="review-domain-select">
            <Filter size={14} />
            <span>按领域筛选</span>
          </label>
          <div className="review-select-wrap">
            <select
              id="review-domain-select"
              className="review-select"
              value={domainFilter}
              onChange={(event) => onDomainChange(event.target.value as DomainFilter)}
            >
              <option value="全部领域">全部领域</option>
              {REVIEW_DOMAINS.map((domain) => (
                <option key={domain} value={domain}>{domain}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="review-field review-search-field">
          <label htmlFor="review-search-input">
            <Search size={14} />
            <span>页内检索</span>
          </label>
          <div className="review-search-input">
            <input
              id="review-search-input"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="搜 CAS / SSE / Fiber / F5 / RAG…"
            />
            {query && <button type="button" onClick={() => onQueryChange('')}>清空</button>}
          </div>
        </div>
      </div>

      <div className="review-status-bar">
        <div className="review-status-left">
          <span className="review-status-count">当前显示 <strong>{visibleTopicCount}</strong> 个专题</span>
          <span className="review-status-sep" aria-hidden="true" />
          <span className="review-status-progress">
            <CheckCircle2 size={14} />
            <span>已复习 <strong>{reviewedCount}/{totalTopics}</strong>（{progressPercent}%）</span>
            <i className="review-mini-track"><b style={{ width: `${progressPercent}%` }} /></i>
          </span>
          {reviewedCount > 0 && (
            <button type="button" className="review-inline-action" onClick={onResetProgress}>
              <RotateCcw size={12} />重置
            </button>
          )}
        </div>

        <div className="review-status-actions">
          <button
            type="button"
            className={`review-inline-action${onlyUnreviewed ? ' active' : ''}`}
            onClick={onToggleUnreviewed}
          >
            仅看未复习
          </button>
          <button type="button" className="review-inline-action" onClick={onToggleExpandAll}>
            {allExpanded ? <Minimize2 size={13} /> : <Expand size={13} />}
            <span>{allExpanded ? '全部折叠' : '全部展开'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
