import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Circle, MessageSquareQuote } from 'lucide-react'
import { moduleMetaMap, type InterviewEntry } from '../../../data/interview-hub'

interface InterviewCardProps {
  index: number
  entry: InterviewEntry
  expanded: boolean
  flashcardMode: boolean
  checked: boolean
  highlighted: boolean
  onToggleExpand: (id: string) => void
  onToggleChecked: (id: string) => void
}

export function InterviewCard({
  index,
  entry,
  expanded,
  flashcardMode,
  checked,
  highlighted,
  onToggleExpand,
  onToggleChecked,
}: InterviewCardProps) {
  const modMeta = moduleMetaMap.get(entry.module)
  const priorityClass =
    entry.priority === '必考' ? 'is-must' : entry.priority === '高频' ? 'is-high' : 'is-bonus'

  return (
    <article
      id={`interview-${entry.id}`}
      className={`interview-card${checked ? ' is-checked' : ''}${highlighted ? ' is-highlighted' : ''}`}
    >
      <div className="interview-card-head">
        <div className="interview-card-meta">
          <span className="review-topic-index">{String(index + 1).padStart(2, '0')}</span>
          <span className={`interview-priority ${priorityClass}`}>{entry.priority}</span>
          <span className="review-domain-badge">{modMeta?.shortLabel ?? entry.module}</span>
          <span className="interview-subcat">{entry.subCategory}</span>
          <span className="interview-period-tag">{entry.period}</span>
        </div>

        <div className="review-card-actions">
          <button
            type="button"
            className={`review-check-btn${checked ? ' checked' : ''}`}
            onClick={() => onToggleChecked(entry.id)}
          >
            {checked ? <CheckCircle2 size={14} /> : <Circle size={14} />}
            <span>{checked ? '已掌握' : '标记掌握'}</span>
          </button>
          <button
            type="button"
            className="review-expand-btn"
            onClick={() => onToggleExpand(entry.id)}
            aria-expanded={expanded}
          >
            {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            <span>{expanded ? '收起' : '展开'}</span>
          </button>
        </div>
      </div>

      <h3 className="interview-card-title" onClick={() => onToggleExpand(entry.id)}>
        {entry.title}
      </h3>

      <p className="review-one-liner">
        <strong>一句话说清：</strong>
        {entry.tldr}
      </p>

      <div className="interview-spoken-box">
        <div className="interview-spoken-head">
          <MessageSquareQuote size={14} />
          <span>面试直接怎么说（30 秒大白话版）</span>
        </div>
        <p>{entry.spokenAnswer}</p>
      </div>

      {entry.pitfall && (
        <div className="interview-pitfall-box">
          <AlertTriangle size={14} />
          <div>
            <strong>排雷 / 纠偏：</strong>
            <span>{entry.pitfall}</span>
          </div>
        </div>
      )}

      {expanded && !flashcardMode && (
        <div className="interview-card-body">
          <div className="interview-points-block">
            <h4>核心大白话拆解</h4>
            <ul>
              {entry.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>

          {entry.table && (
            <div className="review-table-wrap">
              <table className="review-table">
                <thead>
                  <tr>
                    {entry.table.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entry.table.rows.map((row, rIdx) => (
                    <tr key={`${entry.id}-row-${rIdx}`}>
                      {row.map((cell, cIdx) => (
                        <td key={`${entry.id}-cell-${rIdx}-${cIdx}`}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {entry.code && (
            <div className="review-code-block">
              <div className="review-code-title">{entry.code.title}</div>
              <pre>
                <code>{entry.code.snippet}</code>
              </pre>
            </div>
          )}

          {entry.followUps && entry.followUps.length > 0 && (
            <div className="interview-followups">
              <h4>面试官必追问 Q&A</h4>
              {entry.followUps.map((qa) => (
                <div className="interview-qa-item" key={qa.q}>
                  <strong>问：{qa.q}</strong>
                  <p>答：{qa.a}</p>
                </div>
              ))}
            </div>
          )}

          <div className="interview-card-foot">
            <span className="interview-source">来源：{entry.source}</span>
            <div className="review-tag-row">
              {entry.tags.map((tag) => (
                <span key={tag} className="review-tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
