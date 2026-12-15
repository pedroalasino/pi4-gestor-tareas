/** Validates the request body and builds the summary email. Pure functions: easy to test. */
import type { TaskPriority, TaskSummaryItem } from '../src/types/task.js'

export const MAX_TASKS = 200
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high']
const PRIORITY_LABEL: Record<TaskPriority, string> = { high: 'Alta', medium: 'Media', low: 'Baja' }

/** Never trust the client: check every field before using it. */
export function parseTasks(body: unknown): TaskSummaryItem[] {
  const tasks = (body as { tasks?: unknown } | null)?.tasks
  if (!Array.isArray(tasks)) throw new Error('El cuerpo debe incluir "tasks" como lista.')
  if (tasks.length === 0) throw new Error('No hay tareas para resumir.')
  if (tasks.length > MAX_TASKS) throw new Error(`Máximo ${MAX_TASKS} tareas por resumen.`)
  return tasks.map((t, i) => {
    const x = t as Partial<TaskSummaryItem>
    const ok =
      typeof x.title === 'string' && x.title.trim().length > 0 && x.title.length <= 100 &&
      typeof x.completed === 'boolean' &&
      PRIORITIES.includes(x.priority as TaskPriority) &&
      (x.dueDate === null || (typeof x.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.dueDate)))
    if (!ok) throw new Error(`La tarea ${i + 1} tiene datos inválidos.`)
    return { title: x.title!.trim(), completed: x.completed!, priority: x.priority!, dueDate: x.dueDate ?? null }
  })
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const fmtDate = (iso: string) => iso.split('-').reverse().join('/')

export function buildSummaryEmail(tasks: TaskSummaryItem[], now = new Date()) {
  const pending = tasks.filter((t) => !t.completed)
  const done = tasks.filter((t) => t.completed)
  const date = now.toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })
  const subject = `Resumen de tus tareas: ${pending.length} pendientes, ${done.length} completadas`

  const line = (t: TaskSummaryItem) =>
    `${t.completed ? '[x]' : '[ ]'} ${t.title} (prioridad ${PRIORITY_LABEL[t.priority]}${t.dueDate ? `, vence ${fmtDate(t.dueDate)}` : ''})`

  const text = [
    `Resumen de tus tareas al ${date}`,
    `Total: ${tasks.length} · Pendientes: ${pending.length} · Completadas: ${done.length}`,
    '',
    'PENDIENTES',
    ...(pending.length ? pending.map(line) : ['(ninguna)']),
    '',
    'COMPLETADAS',
    ...(done.length ? done.map(line) : ['(ninguna)']),
  ].join('\n')

  const li = (t: TaskSummaryItem) =>
    `<li style="margin:6px 0">${t.completed ? '✅' : '⬜'} <strong>${escapeHtml(t.title)}</strong>` +
    ` <span style="color:#5d6b64">· ${PRIORITY_LABEL[t.priority]}${t.dueDate ? ` · vence ${fmtDate(t.dueDate)}` : ''}</span></li>`

  const section = (title: string, list: TaskSummaryItem[]) =>
    `<h3 style="margin:20px 0 6px">${title} (${list.length})</h3>` +
    (list.length ? `<ul style="padding-left:18px;margin:0">${list.map(li).join('')}</ul>` : '<p style="color:#5d6b64">Ninguna.</p>')

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#17251e;max-width:560px;margin:0 auto;padding:16px">
<h2 style="color:#24543f;margin:0 0 4px">Resumen de tus tareas</h2>
<p style="margin:0;color:#5d6b64">Al ${date} · ${tasks.length} en total</p>
${section('Pendientes', pending)}
${section('Completadas', done)}
<p style="margin-top:24px;font-size:12px;color:#5d6b64">Enviado por MateCode Tareas porque lo pediste desde la app.</p>
</body></html>`

  return { subject, text, html }
}
