import { ArrowLeft, BookMarked, Briefcase, FolderGit2, Layers, Menu, RotateCcw, Search, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { navigateTo } from '../../../app/router'
import { ThemeToggle } from '../../../components/ui/ThemeToggle/ThemeToggle'
import type { InterviewModuleMeta } from '../../../data/interview-hub'
import type { ModuleFilter } from './InterviewToolbar'

interface InterviewShellProps {
  activeModule: ModuleFilter
  modules: InterviewModuleMeta[]
  moduleCounts: Record<string, number>
  totalCount: number
  checkedCount: number
  progressPercent: number
  onSelectModule: (mod: ModuleFilter) => void
  onResetProgress: () => void
  onOpenSearch: () => void
  children: ReactNode
}

export function InterviewShell({
  activeModule,
  modules,
  moduleCounts,
  totalCount,
  checkedCount,
  progressPercent,
  onSelectModule,
  onResetProgress,
  onOpenSearch,
  children,
}: InterviewShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const projectMods = modules.filter((m) => m.group === '项目与简历')
  const baguMods = modules.filter((m) => m.group === '语雀八股文')

  const pick = (mod: ModuleFilter) => {
    onSelectModule(mod)
    setDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sidebarBody = (
    <div className="ih-sidebar-inner">
      <div className="ih-progress-card">
        <div className="ih-progress-head">
          <span>刷题掌握进度</span>
          <strong>{progressPercent}%</strong>
        </div>
        <div className="ih-progress-track">
          <div className="ih-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="ih-progress-foot">
          <span>已掌握 {checkedCount} / {totalCount} 条</span>
          {checkedCount > 0 && (
            <button type="button" className="ih-reset-link" onClick={onResetProgress}>
              <RotateCcw size={12} />重置
            </button>
          )}
        </div>
      </div>

      <div className="ih-nav-section">
        <h3>总览视图</h3>
        <button type="button" className={activeModule === '全部模块' ? 'active' : ''} onClick={() => pick('全部模块')}>
          <Layers size={15} /><span>全部面试沉淀</span><em>{totalCount}</em>
        </button>
        <button type="button" className={activeModule === '项目与简历' ? 'active' : ''} onClick={() => pick('项目与简历')}>
          <FolderGit2 size={15} /><span>项目经历与简历</span><em>{moduleCounts['项目与简历'] ?? 0}</em>
        </button>
        <button type="button" className={activeModule === '语雀八股文' ? 'active' : ''} onClick={() => pick('语雀八股文')}>
          <BookMarked size={15} /><span>语雀全量八股文</span><em>{moduleCounts['语雀八股文'] ?? 0}</em>
        </button>
      </div>

      <div className="ih-nav-section">
        <h3>项目与简历深挖</h3>
        {projectMods.map((mod) => (
          <button key={mod.id} type="button" className={activeModule === mod.id ? 'active' : ''} onClick={() => pick(mod.id)}>
            <span>{mod.shortLabel}</span><em>{moduleCounts[mod.id] ?? 0}</em>
          </button>
        ))}
      </div>

      <div className="ih-nav-section">
        <h3>语雀八股文模块</h3>
        {baguMods.map((mod) => (
          <button key={mod.id} type="button" className={activeModule === mod.id ? 'active' : ''} onClick={() => pick(mod.id)}>
            <span>{mod.shortLabel}</span><em>{moduleCounts[mod.id] ?? 0}</em>
          </button>
        ))}
      </div>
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
            aria-label="打开面试模块导航"
          >
            <Menu size={18} />
          </button>
          <button type="button" className="ih-brand" onClick={() => pick('全部模块')}>
            <span className="ih-brand-mark"><Briefcase size={15} /></span>
            <span className="ih-brand-text">
              <strong>面试沉淀工作台</strong>
              <small>独立专题 · 2018 – 2026</small>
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
        <aside className="ih-sidebar" aria-label="面试模块导航">
          {sidebarBody}
        </aside>

        <main className="ih-main">{children}</main>
      </div>

      {drawerOpen && (
        <div className="ih-drawer-backdrop" onMouseDown={() => setDrawerOpen(false)} role="presentation">
          <aside className="ih-drawer" onMouseDown={(e) => e.stopPropagation()} aria-label="移动端面试模块导航">
            <div className="ih-drawer-head">
              <strong>面试沉淀模块</strong>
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
