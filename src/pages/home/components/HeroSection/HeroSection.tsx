import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, CheckCircle2, Play } from 'lucide-react'
import { navigateTo } from '../../../../app/router'
import { allReviewTopics, studyReviewDays } from '../../../../data/study-review'
import { frameworkApiCatalogs, frameworkApiReferenceCount } from '../../../../data/framework-apis/catalogs'

function getReviewedCount() {
  try {
    const raw = localStorage.getItem('ai-guide-review-checked-v1')
    if (!raw) return 0
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return 0
    return parsed.filter((id): id is string => typeof id === 'string' && allReviewTopics.some((t) => t.id === id)).length
  } catch {
    return 0
  }
}

export function HeroSection() {
  const reviewed = getReviewedCount()
  const total = allReviewTopics.length
  const percent = total ? Math.round((reviewed / total) * 100) : 0
  const latestDay = studyReviewDays[0]

  return (
    <section className="hero-section">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="live-dot" />
          <span>{studyReviewDays.length} 天面试复习已归档 · {frameworkApiCatalogs.length} 大技术栈 · {frameworkApiReferenceCount} 官方 API</span>
        </div>
        <h1>全栈与 AI 工程，<br /><em>结构化</em> 复习工作台</h1>
        <p>把每日深度学习的高并发、分布式、Cloudflare、K8s、RAG/Agent 与 React 底层知识按日期沉淀成零废话闪卡，并与真实项目源码和官方 API 相互印证。</p>
        <div className="hero-actions">
          <button className="button button-primary" onClick={() => navigateTo('#review')}>
            <Play size={15} fill="currentColor" />打开按日复习笔记
          </button>
          <button className="button button-quiet" onClick={() => navigateTo('#technologies')}>
            浏览技术栈与 API<ArrowRight size={15} />
          </button>
        </div>
        <div className="hero-proof">
          <span><BadgeCheck size={15} />shadcn 日历按天切题</span>
          <span><BadgeCheck size={15} />一键闪卡速背模式</span>
          <span><BadgeCheck size={15} />30 秒面试口语答法</span>
        </div>
      </div>

      <aside className="continue-card">
        <div className="continue-top">
          <span>个人复习工作台</span>
          <span className="status-pill">{studyReviewDays.length} 天 · {total} 专题</span>
        </div>
        <div className="progress-visual">
          <div className="progress-ring" style={{ '--progress': `${percent}deg` } as React.CSSProperties}>
            <strong>{reviewed}</strong>
            <small>/ {total}</small>
          </div>
          <div>
            <span className="mini-label">最近更新 · {latestDay?.date}</span>
            <h2>按日刷完高频考点</h2>
            <p>支持日历选日期、按领域过滤、考前 12 条排雷红线与本地进度保存。</p>
          </div>
        </div>
        <div className="lesson-preview">
          <span className="lesson-number"><CalendarDays size={16} /></span>
          <div>
            <small>最新一天 · {latestDay?.date}（{latestDay?.weekday}）</small>
            <strong>{latestDay?.theme}</strong>
          </div>
          <button onClick={() => navigateTo(`#review?date=${latestDay?.date}`)} aria-label="打开最新复习笔记">
            <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="continue-foot">
          <span><CheckCircle2 size={15} />手机与电脑均可本地记录掌握进度</span>
        </div>
      </aside>
    </section>
  )
}
