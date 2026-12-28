import { ArrowUpDown, CalendarDays, Expand, Minimize2, Search } from 'lucide-react'
import { REVIEW_DOMAINS, type ReviewDay, type ReviewDomain } from '../../../data/study-review'

export type DateFilter = '全部日期' | string
export type DomainFilter = '全部领域' | ReviewDomain

interface ReviewToolbarProps {
  query: string
  dateFilter: DateFilter
  domainFilter: DomainFilter
  onlyUnreviewed: boolean
  oldestFirst: boolean
  orderedDays: ReviewDay[]
  visibleTopicCount: number
  onQueryChange: (value: string) => void
  onDateChange: (value: DateFilter) => void
  onDomainChange: (value: DomainFilter) => void
  onToggleUnreviewed: () => void
  onToggleOrder: () => void
  onExpandAll: () => void
  onCollapseAll: () => void
}

export function ReviewToolbar({
  query,
  dateFilter,
  domainFilter,
  onlyUnreviewed,
  oldestFirst,
  orderedDays,
  visibleTopicCount,
  onQueryChange,
  onDateChange,
  onDomainChange,
  onToggleUnreviewed,
  onToggleOrder,
  onExpandAll,
  onCollapseAll,
}: ReviewToolbarProps) {
  return (
    <section className="review-toolbar" aria-label="复习筛选栏">
      <div className="review-search-box">
        <Search size={15} />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="页内搜索知识点，如：CAS、SSE、Kafka、Fiber、F5、RAG、ONNX、CNGDB…"
        />
        {query && <button type="button" onClick={() => onQueryChange('')}>清空</button>}
      </div>

      <div className="review-filter-group">
        <span className="review-filter-label"><CalendarDays size={13} /> 按日期</span>
        <div className="review-chip-row">
          <button type="button" className={dateFilter === '全部日期' ? 'active' : ''} onClick={() => onDateChange('全部日期')}>
            全部 5 天
          </button>
          {orderedDays.map((day) => (
            <button
              key={day.date}
              type="button"
              className={dateFilter === day.date ? 'active' : ''}
              onClick={() => onDateChange(day.date)}
            >
              {day.date.slice(5)} {day.weekday} · {day.topics.length}
            </button>
          ))}
        </div>
      </div>

      <div className="review-filter-group">
        <span className="review-filter-label">按领域</span>
        <div className="review-chip-row">
          {(['全部领域', ...REVIEW_DOMAINS] as DomainFilter[]).map((domain) => (
            <button
              key={domain}
              type="button"
              className={domainFilter === domain ? 'active' : ''}
              onClick={() => onDomainChange(domain)}
            >
              {domain}
            </button>
          ))}
        </div>
      </div>

      <div className="review-utility-row">
        <span>当前展示 <strong>{visibleTopicCount}</strong> 个专题</span>
        <div className="review-utility-actions">
          <button type="button" className={onlyUnreviewed ? 'active' : ''} onClick={onToggleUnreviewed}>
            仅看未复习
          </button>
          <button type="button" onClick={onToggleOrder}>
            <ArrowUpDown size={13} />{oldestFirst ? '当前：正序（24→28）' : '当前：倒序（28→24）'}
          </button>
          <button type="button" onClick={onExpandAll}><Expand size={13} />全部展开</button>
          <button type="button" onClick={onCollapseAll}><Minimize2 size={13} />全部折叠</button>
        </div>
      </div>
    </section>
  )
}
