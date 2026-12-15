import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { moveId } from '../features/tasks/taskLogic'
import type { Task } from '../types/task'
import { TodoItem, type TodoItemProps } from './TodoItem'

type Handlers = Omit<TodoItemProps, 'task' | 'drag'>

interface Props extends Handlers {
  tasks: Task[]
  /** Enables drag & drop (only makes sense in manual order with no filter). */
  sortable?: boolean
  onReorder?: (orderedIds: string[]) => Promise<void>
  emptyMessage?: string
}

function SortableTodo({ task, ...handlers }: Handlers & { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  return (
    <TodoItem
      task={task}
      {...handlers}
      drag={{
        setNodeRef,
        style: { transform: CSS.Transform.toString(transform), transition },
        handleProps: { ...attributes, ...listeners },
        isDragging,
      }}
    />
  )
}

export function TodoList({ tasks, sortable = false, onReorder, emptyMessage = 'No hay tareas para mostrar.', ...handlers }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  if (tasks.length === 0) {
    return <p className="empty">{emptyMessage}</p>
  }

  if (!sortable || !onReorder) {
    return (
      <ul className="todo-list">
        {tasks.map((t) => (
          <TodoItem key={t.id} task={t} {...handlers} />
        ))}
      </ul>
    )
  }

  const ids = tasks.map((t) => t.id)
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    onReorder(moveId(ids, String(active.id), String(over.id))).catch(() => {})
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="todo-list">
          {tasks.map((t) => (
            <SortableTodo key={t.id} task={t} {...handlers} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}
