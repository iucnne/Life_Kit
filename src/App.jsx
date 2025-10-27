import './App.css'
import CalendarView from './components/CalendarView'
import TasksView from './components/TasksView'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>生活工具包</h1>
          <p>快速掌握行程與代辦，讓每天都安排得恰到好處。</p>
        </div>
      </header>

      <main className="toolkit-grid" aria-label="生活工具包">
        <TasksView />
        <CalendarView />
      </main>
    </div>
  )
}

export default App
