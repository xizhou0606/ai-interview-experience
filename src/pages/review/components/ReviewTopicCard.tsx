import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Circle, Lightbulb, Mic, Sparkles } from 'lucide-react'
import type { ReviewDomain, ReviewTopic } from '../../../data/study-review'

interface ReviewTopicCardProps {
  topic: ReviewTopic
  expanded: boolean
  reviewed: boolean
  highlighted: boolean
  onToggleExpand: (id: string) => void
  onToggleReviewed: (id: string) => void
}

const DOMAIN_CLASS: Record<ReviewDomain, string> = {
  后端与并发: 'review-badge review-badge-backend',
  'AI 与 Agent': 'review-badge review-badge-ai',
  前端与端侧: 'review-badge review-badge-frontend',
  容器与运维: 'review-badge review-badge-ops',
  面试实战: 'review-badge review-badge-interview',
}

export function ReviewTopicCard({
  topic,
  expanded,
  reviewed,
  highlighted,
  onToggleExpand,
  onToggleReviewed,
}: ReviewTopicCardProps) {
  return (
    <article
      id={`topic-${topic.id}`}
      className={`review-card${reviewed ? ' is-reviewed' : ''}${highlighted ? ' is-highlighted' : ''}`}
    >
      <div className="review-card-top">
        <div className="review-card-meta">
          <span className={DOMAIN_CLASS[topic.domain]}>{topic.domain}</span>
          <time>{topic.date} · {topic.timeLabel}</time>
        </div>
        <div className="review-card-actions">
          <button
            type="button"
            className={`review-check-btn${reviewed ? ' active' : ''}`}
            onClick={() => onToggleReviewed(topic.id)}
            aria-pressed={reviewed}
          >
            {reviewed ? <CheckCircle2 size={14} /> : <Circle size={14} />}
            <span>{reviewed ? '已复习' : '标记已复习'}</span>
          </button>
          <button
            type="button"
            className="review-toggle-btn"
            onClick={() => onToggleExpand(topic.id)}
            aria-expanded={expanded}
          >
            <span>{expanded ? '收起详解' : '展开详解'}</span>
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      </div>

      <h3 className="review-card-title" onClick={() => onToggleExpand(topic.id)}>{topic.title}</h3>

      <div className="review-tags">
        {topic.tags.map((tag) => <span key={tag}>{tag}</span>)}
      </div>

      <div className="review-oneliner">
        <Sparkles size={15} />
        <div>
          <span>一句话大白话秒懂</span>
          <p>{topic.oneLiner}</p>
        </div>
      </div>

      {expanded && (
        <div className="review-card-body">
          {topic.analogy && (
            <div className="review-analogy">
              <Lightbulb size={15} />
              <div>
                <strong>生活类比画面</strong>
                <p>{topic.analogy}</p>
              </div>
            </div>
          )}

          {topic.sections.map((section) => (
            <section className="review-subsection" key={section.heading}>
              <h4>{section.heading}</h4>
              <ul>
                {section.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </section>
          ))}

          {topic.tables?.map((table) => (
            <div className="review-table-block" key={table.title}>
              <div className="review-block-label">{table.title}</div>
              <div className="review-table-scroll">
                <table className="review-table">
                  <thead>
                    <tr>{table.headers.map((header) => <th key={header}>{header}</th>)}</tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, rowIndex) => (
                      <tr key={`${table.title}-${rowIndex}`}>
                        {row.map((cell, cellIndex) => <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {topic.codeBlocks?.map((block) => (
            <div className="review-code-block" key={block.title}>
              <div className="review-code-head">
                <span>{block.title}</span>
                <code>{block.language}</code>
              </div>
              <pre><code>{block.code}</code></pre>
            </div>
          ))}

          {topic.pitfalls && topic.pitfalls.length > 0 && (
            <div className="review-pitfalls">
              <div className="review-pitfalls-head">
                <AlertTriangle size={15} />
                <strong>高频易混排雷（当天重点纠偏）</strong>
              </div>
              {topic.pitfalls.map((item) => (
                <div className="review-pitfall-item" key={item.wrong}>
                  <p className="review-pitfall-wrong"><span>误区</span>{item.wrong}</p>
                  <p className="review-pitfall-right"><span>正解</span>{item.right}</p>
                </div>
              ))}
            </div>
          )}

          <div className="review-interview-box">
            <div className="review-interview-head">
              <Mic size={15} />
              <strong>面试高分直接背诵版</strong>
            </div>
            <p>{topic.interviewAnswer}</p>
          </div>
        </div>
      )}
    </article>
  )
}
