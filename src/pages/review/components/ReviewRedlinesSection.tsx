import { AlertTriangle, ArrowDownRight, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { ReviewRedline } from '../../../data/study-review'

interface ReviewRedlinesSectionProps {
  redlines: ReviewRedline[]
  activeDate: string
  onJumpToTopic: (topicId: string) => void
}

export function ReviewRedlinesSection({ redlines, activeDate, onJumpToTopic }: ReviewRedlinesSectionProps) {
  const [open, setOpen] = useState(false)
  const scoped = activeDate === '全部日期' ? redlines : redlines.filter((item) => item.date === activeDate)
  const displayItems = scoped.length > 0 ? scoped : redlines

  return (
    <section className={`review-redlines${open ? ' is-open' : ''}`} id="section-0">
      <div className="review-redlines-bar" onClick={() => setOpen((value) => !value)}>
        <div className="review-redlines-summary">
          <span className="review-redlines-kicker"><AlertTriangle size={13} /> 考前速刷</span>
          <strong>
            {activeDate === '全部日期'
              ? `12 条高频易混「排雷红线」`
              : `${activeDate} 当天重点排雷（${displayItems.length} 条）`}
          </strong>
          <small>点击展开核对最容易说反的直觉误区，支持一键定位正文</small>
        </div>
        <button
          type="button"
          className="review-redlines-toggle"
          aria-expanded={open}
          onClick={(event) => {
            event.stopPropagation()
            setOpen((value) => !value)
          }}
        >
          <span>{open ? '收起' : `展开 ${displayItems.length} 条`}</span>
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {open && (
        <div className="review-redlines-grid">
          {displayItems.map((item, index) => (
            <button
              type="button"
              className="review-redline-card"
              key={item.id}
              onClick={() => onJumpToTopic(item.topicId)}
            >
              <div className="review-redline-meta">
                <span>#{String(index + 1).padStart(2, '0')}</span>
                <time>{item.date}</time>
                <ArrowDownRight size={14} />
              </div>
              <p className="review-redline-wrong"><strong>×</strong> {item.wrong}</p>
              <p className="review-redline-right"><strong>✓</strong> {item.right}</p>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
