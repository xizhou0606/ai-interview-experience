import { ArrowLeft, BookOpen, Briefcase, CalendarDays, Menu, RotateCcw, Search, UserRound, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { navigateTo } from '../../../app/router'
import { ThemeToggle } from '../../../components/ui/ThemeToggle/ThemeToggle'
import type { InterviewMenuTab } from '../../../data/interview-hub'

interface InterviewShellProps {
  activeTab: InterviewMenuTab
  qaCount: number
  baguCount: number
  checkedCount: number
  totalCount: number
  progressPercent: number
  onSelectTab: (tab: InterviewMenuTab) => void
  onResetProgress: () => void
  onOpenSearch: () => void
  children: ReactNode
}

export function InterviewShell({
  activeTab,
  qaCount,
  baguCount,
  checkedCount,
  totalCount,
  progressPercent,
  onSelectTab,
  onResetProgress,
  onOpenSearch,
  children,
}: InterviewShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  const pick = (tab: InterviewMenuTab) => {
    onSelectTab(tab)
    setDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const menuItems: Array<{
    id: InterviewMenuTab
    num: string
    label: string
    sub: string
    count?: number
    icon: typeof UserRound
  }> = [
    { id: 'intro', num: '01', label: '自我介绍', sub: '自信去 AI 味 · 多版本', icon: UserRound },
    { id: 'qa', num: '02', label: '面试题汇总', sub: '反重力提问 · 按日期/前后端', count: qaCount, icon: CalendarDays },
    { id: 'bagu', num: '03', label: '八股文', sub: '语雀渠道同步 · 按日期/前后端', count: baguCount, icon: BookOpen },
  ]

  const sidebarBody = (
    <div className="ih-sidebar-inner">
      <div className="ih-progress-card">
        <div className="ih-progress-head">
          <span>面试掌握进度</span>
          <strong>{progressPercent}%</strong>
        </div>
        <div className="ih-progress-track">
          <div className="ih-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="ih-progress-foot">
          <span>已掌握 {checkedCount} / {totalCount} 题</span>
          {checkedCount > 0 && (
            <button type="button" className="ih-reset-link" onClick={onResetProgress}>
              <RotateCcw size={12} />重置
            </button>
          )}
        </div>
      </div>

      <nav className="ih-menu-list" aria-label="面试沉淀菜单">
        {menuItems.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`ih-menu-card${active ? ' active' : ''}`}
              onClick={() => pick(item.id)}
            >
              <span className="ih-menu-icon"><Icon size={16} /></span>
              <span className="ih-menu-copy">
                <strong>{item.num} · {item.label}</strong>
                <small>{item.sub}</small>
              </span>
              {typeof item.count === 'number' && <em className="ih-menu-count">{item.count}</em>}
            </button>
          )
        })}
      </nav>
    </div>
  )

  return (
    <div className="ih-app">
      <header className="ih-topbar">
        <div className="ih-topbar-left">
          <button
            type="button"
            className="ih-icon-btn ih-mobile-only"
            onClick={() => setDrawerOpen(true)}
            aria-label="打开面试菜单"
          >
            <Menu size={18} />
          </button>
          <button type="button" className="ih-brand" onClick={() => pick('intro')}>
            <span className="ih-brand-mark"><Briefcase size={15} /></span>
            <span className="ih-brand-text">
              <strong>面试沉淀工作台</strong>
              <small>自我介绍 · 反重力问答 · 语雀八股文</small>
            </span>
          </button>
        </div>

        <div className="ih-topbar-right">
          <button type="button" className="ih-search-btn" onClick={onOpenSearch}>
            <Search size={14} /><span>全站快速搜索</span><kbd>⌘K</kbd>
          </button>
          <ThemeToggle />
          <button type="button" className="ih-back-btn" onClick={() => navigateTo('#')}>
            <ArrowLeft size={14} /><span>返回学习主站</span>
          </button>
        </div>
      </header>

      <div className="ih-workspace">
        <aside className="ih-sidebar" aria-label="面试左侧导航">
          {sidebarBody}
        </aside>
        <main className="ih-main">{children}</main>
      </div>

      {drawerOpen && (
        <div className="ih-drawer-backdrop" onMouseDown={() => setDrawerOpen(false)} role="presentation">
          <aside className="ih-drawer" onMouseDown={(e) => e.stopPropagation()} aria-label="移动端面试导航">
            <div className="ih-drawer-head">
              <strong>面试沉淀菜单</strong>
              <button type="button" className="ih-icon-btn" onClick={() => setDrawerOpen(false)} aria-label="关闭导航">
                <X size={16} />
              </button>
            </div>
            {sidebarBody}
          </aside>
        </div>
      )}
    </div>
  )
}
