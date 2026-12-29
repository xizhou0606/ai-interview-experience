import { ArrowUpRight, Briefcase, Code2, Menu, Search } from 'lucide-react'
import { NAV_ITEMS } from '../../../app/navigation'
import { navigateTo } from '../../../app/router'
import { AppLogo } from '../../brand/AppLogo/AppLogo'
import { ThemeToggle } from '../../ui/ThemeToggle/ThemeToggle'

interface HeaderProps {
  active?: string
  onSearch: () => void
  onMenu: () => void
}

export function Header({ active, onSearch, onMenu }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <AppLogo />
        <nav className="top-nav" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.hash.slice(1)
            return (
              <button
                key={item.hash}
                className={isActive ? 'is-active' : undefined}
                onClick={() => navigateTo(item.hash)}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="header-actions">
          <button className="header-interview-pill" onClick={() => navigateTo('#interview')} aria-label="打开独立面试沉淀工作台">
            <Briefcase size={14} /><span>面试沉淀</span><ArrowUpRight size={13} />
          </button>
          <button className="search-trigger" onClick={onSearch} aria-label="搜索复习笔记、技术栈或 API ⌘ K">
            <Search size={15} /><span>搜索复习笔记、技术栈、API…</span><kbd>⌘K</kbd>
          </button>
          <ThemeToggle />
          <a className="icon-button desktop-only" href="https://github.com/xizhou0606/ai-interview-experience" target="_blank" rel="noreferrer" aria-label="查看 GitHub 仓库"><Code2 size={17} /></a>
          <button className="icon-button mobile-only" onClick={onMenu} aria-label="打开菜单"><Menu size={19} /></button>
        </div>
      </div>
    </header>
  )
}
