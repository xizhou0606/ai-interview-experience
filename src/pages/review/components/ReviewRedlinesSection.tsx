import { AlertTriangle, ArrowDownRight, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { ReviewRedline } from '../../../data/study-review'

interface ReviewRedlinesSectionProps {
  redlines: ReviewRedline[]
  onJumpToTopic: (topicId: string) => void
}

export function ReviewRedlinesSection({ redlines, onJumpToTopic }: ReviewRedlinesSectionProps) {
  const [open, setOpen] = useState(true)

  return (
    <section className="review-redlines" id="section-0">
      <div className="review-redlines-head">
        <div>
          <span className="review-redlines-kicker"><AlertTriangle size={14} /> 考前 1 分钟速刷</span>
          <h2>12 条高频易混「排雷红线」</h2>
          <p>汇总近 5 天复盘中最容易说反的 12 个直觉陷阱，点击任意卡片直接定位到当天详解。</p>
        </div>
        <button type="button" className="review-outline-btn" onClick={() => setOpen((value) => !value)}>
          <span>{open ? '收起排雷表' : '展开排雷表'}</span>
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {open && (
        <div className="review-redlines-grid">
          {redlines.map((item, index) => (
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
