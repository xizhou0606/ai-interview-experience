import { ListTree } from 'lucide-react'
import { useEffect, useState } from 'react'

export interface OutlineChild {
  id: string
  label: string
  tag?: string
  tagTone?: 'fe' | 'be' | 'default'
}

export interface OutlineGroup {
  id: string
  label: string
  count?: number
  children: OutlineChild[]
}

interface InterviewOutlineProps {
  title?: string
  groups: OutlineGroup[]
  activeId?: string | null
  onJumpGroup: (groupId: string) => void
  onJumpChild: (childId: string) => void
}

export function InterviewOutline({
  title = '目录大纲',
  groups,
  activeId,
  onJumpGroup,
  onJumpChild,
}: InterviewOutlineProps) {
  const [spyId, setSpyId] = useState<string | null>(null)

  useEffect(() => {
    const childIds = groups.flatMap((g) => g.children.map((c) => c.id))
    const els = childIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!els.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setSpyId(visible[0].target.id)
        }
      },
      { rootMargin: '-90px 0px -65% 0px', threshold: 0 },
    )

    for (const el of els) observer.observe(el)
    return () => observer.disconnect()
  }, [groups])

  const currentId = spyId || activeId || groups[0]?.children[0]?.id || null

  if (groups.length === 0) return null

  return (
    <div className="ih-outline-inner">
      <div className="ih-outline-head">
        <ListTree size={14} />
        <span>{title}</span>
      </div>

      <nav className="ih-outline-tree" aria-label={title}>
        {groups.map((group) => (
          <div className="ih-outline-group" key={group.id}>
            <button
              type="button"
              className="ih-outline-date"
              onClick={() => onJumpGroup(group.id)}
              title={group.label}
            >
              <span>{group.label}</span>
              {typeof group.count === 'number' && <em>{group.count}</em>}
            </button>

            <div className="ih-outline-children">
              {group.children.map((child) => {
                const isActive = currentId === child.id
                return (
                  <button
                    key={child.id}
                    type="button"
                    className={`ih-outline-item${isActive ? ' active' : ''}`}
                    onClick={() => onJumpChild(child.id)}
                    title={child.label}
                  >
                    {child.tag && (
                      <i className={`ih-outline-dot is-${child.tagTone ?? 'default'}`}>
                        {child.tag}
                      </i>
                    )}
                    <span>{child.label.replace(/`/g, '')}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  )
}
