import { useEffect, useState } from 'react'
import { indexedDBAvailable, loadTasks, saveTasks } from '../storage'

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`

function TasksView() {
  // 任務清單及過濾狀態
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    if (!indexedDBAvailable()) {
      setHasLoaded(true)
      return
    }

    let cancelled = false

    loadTasks().then((stored) => {
      if (!cancelled) {
        setTasks(stored)
        setHasLoaded(true)
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!indexedDBAvailable() || !hasLoaded) return
    saveTasks(tasks)
  }, [tasks, hasLoaded])

  const addTask = (event) => {
    event.preventDefault()
    const form = event.target
    const data = new FormData(form)
    const value = (data.get('task-text') ?? '').toString().trim()
    if (!value) return

    setTasks((current) => [
      ...current,
      {
        id: createId(),
        title: value,
        done: false,
        createdAt: new Date().toISOString(),
      },
    ])

    form.reset()
  }

  const toggleTask = (taskId) => {
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task)),
    )
  }

  const removeTask = (taskId) => {
    setTasks((current) => current.filter((task) => task.id !== taskId))
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.done
    if (filter === 'completed') return task.done
    return true
  })

  return (
    <section className="view-card tasks-view">
      <div className="card-header">
        <h1>代辦事項</h1>
        <p>集中管理所有靈感與工作，把焦點留給重要的事情。</p>
      </div>

      <form className="task-form" onSubmit={addTask}>
        <input type="text" name="task-text" placeholder="輸入新的待辦，例如：整理作品集" />
        <button type="submit">新增</button>
      </form>

      <div className="task-filters" role="radiogroup" aria-label="篩選代辦">
        <button
          type="button"
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          全部
        </button>
        <button
          type="button"
          className={filter === 'active' ? 'active' : ''}
          onClick={() => setFilter('active')}
        >
          未完成
        </button>
        <button
          type="button"
          className={filter === 'completed' ? 'active' : ''}
          onClick={() => setFilter('completed')}
        >
          已完成
        </button>
      </div>

      <ul className="task-list">
        {filteredTasks.length === 0 ? (
          <li className="task-empty">目前沒有符合條件的代辦事項</li>
        ) : (
          filteredTasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                />
                <span>{task.title}</span>
              </label>
              <button type="button" onClick={() => removeTask(task.id)} aria-label="刪除代辦">
                刪除
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}

export default TasksView
