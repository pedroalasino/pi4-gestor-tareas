// @vitest-environment node
import { handleSendSummary, type HandlerDeps } from '../../functions/sendSummaryHandler'
import { buildSummaryEmail, escapeHtml, parseTasks } from '../../functions/summaryEmail'

const task = { title: 'Llamar al proveedor', completed: false, priority: 'high', dueDate: '2026-12-20' }

function deps(overrides: Partial<HandlerDeps> = {}): HandlerDeps {
  return {
    verifyToken: vi.fn().mockResolvedValue({ uid: 'u1', email: 'ana@mail.com' }),
    sendEmail: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
}

describe('POST /api/send-summary handler', () => {
  it('sends the summary to the email in the verified token', async () => {
    const d = deps()
    const res = await handleSendSummary({ method: 'POST', authorization: 'Bearer good', body: { tasks: [task] } }, d)
    expect(res).toEqual({ status: 200, body: { ok: true, sentTo: 'ana@mail.com' } })
    expect(d.verifyToken).toHaveBeenCalledWith('good')
    expect(d.sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: 'ana@mail.com', subject: expect.stringMatching(/1 pendientes/) }))
  })

  it('ignores any recipient sent by the client', async () => {
    const d = deps()
    await handleSendSummary({ method: 'POST', authorization: 'Bearer good', body: { tasks: [task], to: 'victim@spam.com' } }, d)
    expect(d.sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: 'ana@mail.com' }))
  })

  it('rejects requests without a session (401) and never calls SES', async () => {
    const d = deps()
    expect((await handleSendSummary({ method: 'POST', body: { tasks: [task] } }, d)).status).toBe(401)
    const bad = deps({ verifyToken: vi.fn().mockRejectedValue(new Error('expired')) })
    expect((await handleSendSummary({ method: 'POST', authorization: 'Bearer x', body: { tasks: [task] } }, bad)).status).toBe(401)
    expect(d.sendEmail).not.toHaveBeenCalled()
    expect(bad.sendEmail).not.toHaveBeenCalled()
  })

  it('only accepts POST', async () => {
    expect((await handleSendSummary({ method: 'GET', body: null }, deps())).status).toBe(405)
  })

  it('validates the body (400)', async () => {
    const res = await handleSendSummary({ method: 'POST', authorization: 'Bearer good', body: { tasks: [{ title: '' }] } }, deps())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/inválidos/)
  })

  it('returns a friendly 502 when SES fails, without leaking details', async () => {
    const log = vi.fn()
    const d = deps({ sendEmail: vi.fn().mockRejectedValue(Object.assign(new Error('secret detail'), { name: 'MessageRejected' })), log })
    const res = await handleSendSummary({ method: 'POST', authorization: 'Bearer good', body: { tasks: [task] } }, d)
    expect(res.status).toBe(502)
    expect(JSON.stringify(res.body)).not.toMatch(/secret detail/)
    expect(log).toHaveBeenCalledWith('SES send failed', expect.objectContaining({ error: 'MessageRejected' }))
  })
})

describe('summary email', () => {
  it('rejects empty or oversized lists', () => {
    expect(() => parseTasks({ tasks: [] })).toThrow(/No hay tareas/)
    expect(() => parseTasks({ tasks: Array(201).fill(task) })).toThrow(/Máximo/)
    expect(() => parseTasks({})).toThrow()
  })

  it('escapes HTML so a task title cannot inject markup', () => {
    const { html } = buildSummaryEmail([{ ...task, title: '<script>alert(1)</script>' } as never])
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
    expect(escapeHtml(`"'&`)).toBe('&quot;&#39;&amp;')
  })

  it('splits pending and completed tasks', () => {
    const { text, subject } = buildSummaryEmail(
      [task, { ...task, title: 'Hecha', completed: true }] as never,
      new Date('2026-12-15T12:00:00Z'),
    )
    expect(subject).toBe('Resumen de tus tareas: 1 pendientes, 1 completadas')
    expect(text).toContain('[ ] Llamar al proveedor (prioridad Alta, vence 20/12/2026)')
    expect(text).toContain('[x] Hecha')
  })
})
