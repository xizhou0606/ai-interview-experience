import { AlertTriangle, BookOpen, CheckCircle2, ChevronDown, ChevronRight, Circle, MessageSquareQuote } from 'lucide-react'
import type { InterviewEntry } from '../../../data/interview-hub'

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

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code className="ih-inline-code" key={i}>{part.slice(1, -1)}</code>
    }
    return part
  })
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
  const priorityClass =
    entry.priority === '必考' ? 'is-must' : entry.priority === '高频' ? 'is-high' : 'is-bonus'
  const sideClass = entry.side === '前端' ? 'is-fe' : 'is-be'
  const isYuque = entry.channel === '语雀渠道'

  return (
    <article
      id={`interview-${entry.id}`}
      className={`ih-card${checked ? ' is-checked' : ''}${highlighted ? ' is-highlighted' : ''}`}
    >
      <div className="ih-card-head">
        <div className="ih-card-meta">
          <span className="ih-index">{String(index + 1).padStart(2, '0')}</span>
          <span className={`ih-side-badge ${sideClass}`}>{entry.side}</span>
          <span className={`ih-channel-badge${isYuque ? ' is-yuque' : ''}`}>
            {isYuque && <BookOpen size={11} />}
            {entry.channel}
          </span>
          <span className={`ih-priority ${priorityClass}`}>{entry.priority}</span>
          <span className="ih-subcat">{entry.topicGroup}</span>
          <span className="ih-period">{entry.date}</span>
        </div>

        <div className="ih-card-actions">
          <button
            type="button"
            className={`ih-btn-check${checked ? ' active' : ''}`}
            onClick={() => onToggleChecked(entry.id)}
          >
            {checked ? <CheckCircle2 size={14} /> : <Circle size={14} />}
            <span>{checked ? '已掌握' : '标记掌握'}</span>
          </button>
          <button
            type="button"
            className="ih-btn-expand"
            onClick={() => onToggleExpand(entry.id)}
            aria-expanded={expanded}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>{expanded ? '收起' : '展开详情'}</span>
          </button>
        </div>
      </div>

      <h3 className="ih-card-title" onClick={() => onToggleExpand(entry.id)}>
        {renderInline(entry.title)}
      </h3>

      <p className="ih-tldr">
        <strong>一句话说清：</strong>
        {renderInline(entry.tldr)}
      </p>

      <div className="ih-spoken">
        <div className="ih-spoken-head">
          <MessageSquareQuote size={14} />
          <span>面试直接怎么说（30 秒大白话版）</span>
        </div>
        <p>{renderInline(entry.spokenAnswer)}</p>
      </div>

      {entry.pitfall && (
        <div className="ih-pitfall">
          <AlertTriangle size={15} />
          <div>
            <strong>排雷 / 纠偏：</strong>
            <span>{renderInline(entry.pitfall)}</span>
          </div>
        </div>
      )}

      {expanded && !flashcardMode && (
        <div className="ih-card-body">
          <div className="ih-points">
            <h4>核心大白话拆解</h4>
            <ul>
              {entry.points.map((pt) => (
                <li key={pt}>{renderInline(pt)}</li>
              ))}
            </ul>
          </div>

          {entry.table && (
            <div className="ih-table-wrap">
              <table className="ih-table">
                <thead>
                  <tr>
                    {entry.table.headers.map((h) => <th key={h}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {entry.table.rows.map((row, rIdx) => (
                    <tr key={`${entry.id}-row-${rIdx}`}>
                      {row.map((cell, cIdx) => <td key={`${entry.id}-cell-${rIdx}-${cIdx}`}>{renderInline(cell)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {entry.code && (
            <div className="ih-code">
              <div className="ih-code-head">{entry.code.title}</div>
              <pre><code>{entry.code.snippet}</code></pre>
            </div>
          )}

          {entry.followUps && entry.followUps.length > 0 && (
            <div className="ih-followups">
              <h4>面试官追问 Q&A</h4>
              {entry.followUps.map((qa) => (
                <div className="ih-qa" key={qa.q}>
                  <strong>问：{qa.q}</strong>
                  <p>答：{qa.a}</p>
                </div>
              ))}
            </div>
          )}

          <div className="ih-card-foot">
            <span className="ih-source">入库来源：{entry.source}</span>
            <div className="ih-tags">
              {entry.tags.map((tag) => <span key={tag}>#{tag}</span>)}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
