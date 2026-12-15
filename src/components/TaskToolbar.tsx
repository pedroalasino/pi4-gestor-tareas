import type { TaskFilter, TaskSort } from '../types/task'

interface Props {
  filter: TaskFilter
  sort: TaskSort
  counts: { total: number; pending: number; completed: number }
  onFilterChange: (f: TaskFilter) => void
  onSortChange: (s: TaskSort) => void
}

const FILTERS: { value: TaskFilter; label: string; count: keyof Props['counts'] }[] = [
  { value: 'all', label: 'Todas', count: 'total' },
  { value: 'pending', label: 'Pendientes', count: 'pending' },
  { value: 'completed', label: 'Completadas', count: 'completed' },
]

export function TaskToolbar({ filter, sort, counts, onFilterChange, onSortChange }: Props) {
  return (
    <div className="toolbar">
      <div className="segmented" role="group" aria-label="Filtrar tareas">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`segmented__btn${filter === f.value ? ' is-active' : ''}`}
            aria-pressed={filter === f.value}
            onClick={() => onFilterChange(f.value)}
          >
            {f.label} <span className="segmented__count">{counts[f.count]}</span>
          </button>
        ))}
      </div>
      <label className="toolbar__sort">
        <span>Ordenar por</span>
        <select value={sort} onChange={(e) => onSortChange(e.target.value as TaskSort)}>
          <option value="manual">Mi orden (arrastrar)</option>
          <option value="priority">Prioridad</option>
          <option value="dueDate">Vencimiento</option>
        </select>
      </label>
    </div>
  )
}
