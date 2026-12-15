import { formatDate, todayISO } from '../../src/utils/format'

describe('format', () => {
  it('returns the local date as YYYY-MM-DD', () => {
    expect(todayISO(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
  it('formats ISO dates for Argentina', () => {
    expect(formatDate('2026-12-20')).toBe('20/12/2026')
  })
})
