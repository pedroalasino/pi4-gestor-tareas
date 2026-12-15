import { sendTasksSummary } from '../../src/services/emailService'

describe('sendTasksSummary', () => {
  const tasks = [{ title: 'A', completed: false, priority: 'high' as const, dueDate: null }]

  it('calls our API (never AWS) with the ID token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, sentTo: 'ana@mail.com' }) })
    vi.stubGlobal('fetch', fetchMock)
    const res = await sendTasksSummary('token-123', tasks)
    expect(res.sentTo).toBe('ana@mail.com')
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/send-summary')
    expect(init.headers.Authorization).toBe('Bearer token-123')
    expect(JSON.parse(init.body)).toEqual({ tasks })
    vi.unstubAllGlobals()
  })

  it('surfaces the server error message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({ ok: false, error: 'No pudimos enviar el email.' }) }))
    await expect(sendTasksSummary('t', tasks)).rejects.toThrow('No pudimos enviar el email.')
    vi.unstubAllGlobals()
  })

  it('explains network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(sendTasksSummary('t', tasks)).rejects.toThrow(/conexión/)
    vi.unstubAllGlobals()
  })
})
