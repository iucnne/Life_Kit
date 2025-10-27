import { useEffect, useMemo, useState } from 'react'
import { indexedDBAvailable, loadCalendarEvents, saveCalendarEvents } from '../storage'

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

const dateKey = (date) => date.toISOString().split('T')[0]

function CalendarView() {
  // 保留視圖狀態供月曆與側欄同時使用
  const [viewDate, setViewDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [events, setEvents] = useState({})
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    if (!indexedDBAvailable()) {
      setHasLoaded(true)
      return
    }

    let cancelled = false

    loadCalendarEvents().then((stored) => {
      if (!cancelled) {
        setEvents(stored)
        setHasLoaded(true)
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!indexedDBAvailable() || !hasLoaded) return
    saveCalendarEvents(events)
  }, [events, hasLoaded])

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('zh-TW', {
        year: 'numeric',
        month: 'long',
      }).format(viewDate),
    [viewDate],
  )

  const daysOfWeek = ['日', '一', '二', '三', '四', '五', '六']

  const calendarCells = useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []

    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null)
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day))
    }

    while (cells.length % 7 !== 0) {
      cells.push(null)
    }

    return cells
  }, [viewDate])

  const selectedKey = dateKey(selectedDate)
  const selectedEvents = events[selectedKey] ?? []

  const goToPreviousMonth = () => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
  }

  const handleAddEvent = (event) => {
    event.preventDefault()
    const form = event.target
    const data = new FormData(form)
    const value = (data.get('event-text') ?? '').toString().trim()
    if (!value) return

    setEvents((current) => {
      const existing = current[selectedKey] ?? []
      return {
        ...current,
        [selectedKey]: [...existing, value],
      }
    })

    form.reset()
  }

  const handleRemoveEvent = (indexToRemove) => {
    setEvents((current) => {
      const existing = current[selectedKey]
      if (!existing) return current
      const updated = existing.filter((_, index) => index !== indexToRemove)
      const next = { ...current }
      if (updated.length === 0) {
        delete next[selectedKey]
      } else {
        next[selectedKey] = updated
      }
      return next
    })
  }

  return (
    <section className="view-card calendar-view">
      <div className="card-header">
        <h1>行事曆</h1>
        <p>規劃生活節奏，為重要的每一天留下紀錄。</p>
      </div>

      <div className="calendar-controls">
        <button type="button" onClick={goToPreviousMonth} aria-label="前一個月">
          ←
        </button>
        <span>{monthLabel}</span>
        <button type="button" onClick={goToNextMonth} aria-label="下一個月">
          →
        </button>
      </div>

      <div className="calendar-grid" role="grid" aria-label="行事曆">
        {daysOfWeek.map((day) => (
          <div key={day} className="calendar-weekday" role="columnheader">
            {day}
          </div>
        ))}
        {calendarCells.map((cellDate, index) => {
          if (!cellDate) {
            return <div key={`empty-${index}`} className="calendar-cell empty" aria-hidden />
          }

          const key = dateKey(cellDate)
          const hasEvents = (events[key] ?? []).length > 0
          const today = new Date()

          const isSelectedDay = isSameDay(cellDate, selectedDate)
          const isTodayDay = isSameDay(cellDate, today)

          return (
            <button
              type="button"
              key={key}
              className={`calendar-cell${isSelectedDay ? ' selected' : ''}${isTodayDay ? ' today' : ''}`}
              onClick={() => setSelectedDate(cellDate)}
              aria-pressed={isSelectedDay}
            >
              <span>{cellDate.getDate()}</span>
              {hasEvents && <span className="event-dot" aria-hidden />}
            </button>
          )
        })}
      </div>

      <aside className="calendar-sidebar">
        <h2>
          {new Intl.DateTimeFormat('zh-TW', {
            month: 'long',
            day: 'numeric',
            weekday: 'long',
          }).format(selectedDate)}
        </h2>

        <form className="calendar-event-form" onSubmit={handleAddEvent}>
          <label htmlFor="event-input">新增提醒</label>
          <div className="event-input-row">
            <input
              id="event-input"
              name="event-text"
              type="text"
              placeholder="輸入要記錄的事項"
            />
            <button type="submit">加入</button>
          </div>
        </form>

        <ul className="event-list">
          {selectedEvents.length === 0 ? (
            <li className="event-empty">尚未設定提醒</li>
          ) : (
            selectedEvents.map((item, index) => (
              <li key={`${selectedKey}-${index}`}>
                <span>{item}</span>
                <button type="button" onClick={() => handleRemoveEvent(index)} aria-label="移除提醒">
                  ✕
                </button>
              </li>
            ))
          )}
        </ul>
      </aside>
    </section>
  )
}

export default CalendarView
