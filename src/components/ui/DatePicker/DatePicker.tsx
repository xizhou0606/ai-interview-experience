import * as Popover from '@radix-ui/react-popover'
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Layers } from 'lucide-react'
import { useMemo, useState } from 'react'

export interface DatePickerDayItem {
  date: string
  weekday: string
  theme: string
  count: number
}

interface DatePickerProps {
  value: string
  allValue?: string
  totalTopics: number
  days: DatePickerDayItem[]
  onChange: (value: string) => void
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function parseYearMonth(dateStr: string) {
  const [year, month] = dateStr.split('-').map(Number)
  return { year: year || 2026, month: month || 12 }
}

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month - 1, 1).getDay()
  const daysInMonth = new Date(year, month, 0).getDate()
  const cells: Array<{ day: number | null; iso: string | null }> = []
  for (let i = 0; i < firstDay; i += 1) cells.push({ day: null, iso: null })
  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    cells.push({ day, iso })
  }
  return cells
}

export function DatePicker({
  value,
  allValue = '全部日期',
  totalTopics,
  days,
  onChange,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const initialAnchor = value !== allValue ? value : (days[0]?.date ?? '2026-12-28')
  const [cursor, setCursor] = useState(() => parseYearMonth(initialAnchor))

  const dayMap = useMemo(() => new Map(days.map((item) => [item.date, item])), [days])
  const cells = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor.month, cursor.year])
  const activeDay = value !== allValue ? dayMap.get(value) : undefined

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const nextDate = new Date(prev.year, prev.month - 1 + delta, 1)
      return { year: nextDate.getFullYear(), month: nextDate.getMonth() + 1 }
    })
  }

  const pick = (nextValue: string) => {
    onChange(nextValue)
    if (nextValue !== allValue) setCursor(parseYearMonth(nextValue))
    setOpen(false)
  }

  const triggerLabel = activeDay
    ? `${activeDay.date}（${activeDay.weekday}）· ${activeDay.count} 专题`
    : `全部日期（${days[days.length - 1]?.date.slice(5)} ~ ${days[0]?.date.slice(5)} · ${totalTopics} 专题）`

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button type="button" className="ui-datepicker-trigger" aria-label="选择复习日期">
          <CalendarDays size={15} className="ui-datepicker-lead" />
          <span className="ui-datepicker-label">{triggerLabel}</span>
          <ChevronDown size={15} className="ui-datepicker-caret" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content className="ui-datepicker-popover" sideOffset={8} align="start">
          <div className="ui-datepicker-layout">
            <div className="ui-calendar-pane">
              <div className="ui-calendar-head">
                <button type="button" onClick={() => shiftMonth(-1)} aria-label="上个月">
                  <ChevronLeft size={15} />
                </button>
                <strong>{cursor.year} 年 {cursor.month} 月</strong>
                <button type="button" onClick={() => shiftMonth(1)} aria-label="下个月">
                  <ChevronRight size={15} />
                </button>
              </div>
              <div className="ui-calendar-weekdays">
                {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
              </div>
              <div className="ui-calendar-grid">
                {cells.map((cell, idx) => {
                  if (!cell.day || !cell.iso) return <span key={`empty-${idx}`} className="ui-calendar-empty" />
                  const entry = dayMap.get(cell.iso)
                  const isSelected = value === cell.iso
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={!entry}
                      className={`ui-calendar-day${entry ? ' has-notes' : ''}${isSelected ? ' is-selected' : ''}`}
                      onClick={() => entry && pick(cell.iso!)}
                      title={entry ? `${entry.date} · ${entry.count} 个专题 · ${entry.theme}` : '当天无学习记录'}
                    >
                      <span>{cell.day}</span>
                      {entry && <i className="ui-calendar-dot" />}
                    </button>
                  )
                })}
              </div>
              <div className="ui-calendar-legend">
                <span><i className="ui-calendar-dot" />有学习笔记的日期</span>
              </div>
            </div>

            <div className="ui-datepicker-list">
              <div className="ui-datepicker-list-head">按学习日期直达</div>
              <button
                type="button"
                className={`ui-datepicker-option${value === allValue ? ' active' : ''}`}
                onClick={() => pick(allValue)}
              >
                <Layers size={14} />
                <div>
                  <strong>全部 {days.length} 天汇总</strong>
                  <small>共 {totalTopics} 个专题</small>
                </div>
                {value === allValue && <Check size={14} className="ui-datepicker-check" />}
              </button>
              {days.map((item) => (
                <button
                  key={item.date}
                  type="button"
                  className={`ui-datepicker-option${value === item.date ? ' active' : ''}`}
                  onClick={() => pick(item.date)}
                >
                  <span className="ui-datepicker-date-chip">{item.date.slice(5)}</span>
                  <div>
                    <strong>{item.date} · {item.weekday}</strong>
                    <small>{item.count} 专题 · {item.theme}</small>
                  </div>
                  {value === item.date && <Check size={14} className="ui-datepicker-check" />}
                </button>
              ))}
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
