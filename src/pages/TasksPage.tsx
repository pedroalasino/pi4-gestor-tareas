import { useMemo, useState } from 'react'
import { ErrorMessage } from '../components/ErrorMessage'
import { Header } from '../components/Header'
import { Loader } from '../components/Loader'
import { SummaryEmailButton } from '../components/SummaryEmailButton'
import { TaskToolbar } from '../components/TaskToolbar'
import { TodoForm } from '../components/TodoForm'
import { TodoList } from '../components/TodoList'
import { countTasks, filterTasks, sortTasks, toSummaryItems } from '../features/tasks/taskLogic'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import { sendTasksSummary } from '../services/emailService'
import type { TaskFilter, TaskSort } from '../types/task'

const EMPTY_BY_FILTER: Record<TaskFilter, string> = {
  all: 'Todavía no tenés tareas. Creá la primera arriba.',
  pending: 'No tenés tareas pendientes. 🎉',
  completed: 'Todavía no completaste ninguna tarea.',
}

export default function TasksPage() {
  const { user, getIdToken } = useAuth()
  const { tasks, loading, error, createTask, updateTask, toggleTask, deleteTask, reorderTasks, clearError } = useTasks(user?.uid)
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [sort, setSort] = useState<TaskSort>('manual')

  const visible = useMemo(() => sortTasks(filterTasks(tasks, filter), sort), [tasks, filter, sort])
  const counts = useMemo(() => countTasks(tasks), [tasks])
  // Drag & drop only when the full list is shown in manual order, so positions are unambiguous.
  const canDrag = sort === 'manual' && filter === 'all'

  const handleSendSummary = async () => {
    const token = await getIdToken()
    if (!token) throw new Error('Tu sesión expiró. Volvé a iniciar sesión.')
    return sendTasksSummary(token, toSummaryItems(tasks))
  }

  return (
    <>
      <Header />
      <main className="tasks-page">
        <section className="panel" aria-labelledby="new-task">
          <h1 id="new-task" className="panel__title">Nueva tarea</h1>
          <TodoForm onSubmit={createTask} />
        </section>

        <section className="panel" aria-labelledby="my-tasks">
          <div className="panel__head">
            <h2 id="my-tasks" className="panel__title">Mis tareas</h2>
            <SummaryEmailButton disabled={loading || tasks.length === 0} onSend={handleSendSummary} />
          </div>

          <TaskToolbar filter={filter} sort={sort} counts={counts} onFilterChange={setFilter} onSortChange={setSort} />
          <ErrorMessage message={error} onDismiss={clearError} />

          {loading ? (
            <Loader label="Cargando tus tareas…" />
          ) : (
            <TodoList
              tasks={visible}
              sortable={canDrag}
              onReorder={reorderTasks}
              onToggle={toggleTask}
              onUpdate={updateTask}
              onDelete={deleteTask}
              emptyMessage={EMPTY_BY_FILTER[filter]}
            />
          )}
          {!canDrag && tasks.length > 1 && (
            <p className="hint">Para reordenar arrastrando, elegí “Todas” y “Mi orden”.</p>
          )}
        </section>
      </main>
    </>
  )
}
