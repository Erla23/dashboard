import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDebounce } from '../hooks/useDebounce'
import { generateUsers } from '../data/users'
import { fetchUsers } from '../utils/api'

// ──────────────────────────────────────────────
// useDebounce
// ──────────────────────────────────────────────
describe('useDebounce', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300))
    expect(result.current).toBe('hello')
  })

  it('does not update before delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'hello' } }
    )
    rerender({ value: 'world' })
    vi.advanceTimersByTime(200)
    expect(result.current).toBe('hello')
  })

  it('updates after delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'hello' } }
    )
    rerender({ value: 'world' })
    act(() => { vi.advanceTimersByTime(300) })
    expect(result.current).toBe('world')
  })

  it('resets timer on rapid changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'a' } }
    )
    rerender({ value: 'ab' })
    act(() => { vi.advanceTimersByTime(200) })
    rerender({ value: 'abc' })
    act(() => { vi.advanceTimersByTime(200) })
    expect(result.current).toBe('a') // still old value

    act(() => { vi.advanceTimersByTime(100) })
    expect(result.current).toBe('abc')
  })
})

// ──────────────────────────────────────────────
// generateUsers
// ──────────────────────────────────────────────
describe('generateUsers', () => {
  it('generates the correct number of users', () => {
    expect(generateUsers(50)).toHaveLength(50)
    expect(generateUsers(1)).toHaveLength(1)
  })

  it('assigns unique ids', () => {
    const users = generateUsers(100)
    const ids = users.map(u => u.id)
    expect(new Set(ids).size).toBe(100)
  })

  it('each user has required fields', () => {
    const [user] = generateUsers(1)
    expect(user).toHaveProperty('id')
    expect(user).toHaveProperty('name')
    expect(user).toHaveProperty('email')
    expect(user).toHaveProperty('role')
    expect(user).toHaveProperty('status')
    expect(user).toHaveProperty('department')
    expect(user).toHaveProperty('country')
    expect(user).toHaveProperty('sessionsCount')
    expect(user).toHaveProperty('joinDate')
  })

  it('status values are valid', () => {
    const validStatuses = ['active', 'inactive', 'pending', 'blocked']
    generateUsers(20).forEach(u => {
      expect(validStatuses).toContain(u.status)
    })
  })
})

// ──────────────────────────────────────────────
// fetchUsers
// ──────────────────────────────────────────────
describe('fetchUsers', () => {
  it('returns paginated results', async () => {
    const result = await fetchUsers({
      filters: { search: '', status: 'all', role: 'all' },
      sort: { column: null, direction: null },
      page: 1,
      pageSize: 10,
    })
    expect(result.data).toHaveLength(10)
    expect(result.total).toBe(200)
  })

  it('filters by search term', async () => {
    const result = await fetchUsers({
      filters: { search: 'admin', status: 'all', role: 'all' },
      sort: { column: null, direction: null },
      page: 1,
      pageSize: 50,
    })
    result.data.forEach(u => {
      const matches =
        u.name.toLowerCase().includes('admin') ||
        u.email.toLowerCase().includes('admin') ||
        u.department.toLowerCase().includes('admin') ||
        u.country.toLowerCase().includes('admin')
      expect(matches).toBe(true)
    })
  })

  it('filters by status', async () => {
    const result = await fetchUsers({
      filters: { search: '', status: 'active', role: 'all' },
      sort: { column: null, direction: null },
      page: 1,
      pageSize: 50,
    })
    result.data.forEach(u => expect(u.status).toBe('active'))
  })

  it('sorts by name ascending', async () => {
    const result = await fetchUsers({
      filters: { search: '', status: 'all', role: 'all' },
      sort: { column: 'name', direction: 'asc' },
      page: 1,
      pageSize: 20,
    })
    const names = result.data.map(u => u.name)
    const sorted = [...names].sort((a, b) => a.localeCompare(b))
    expect(names).toEqual(sorted)
  })

  it('aborts when signal is fired', async () => {
    const controller = new AbortController()
    const promise = fetchUsers({
      filters: { search: '', status: 'all', role: 'all' },
      sort: { column: null, direction: null },
      page: 1,
      pageSize: 10,
      signal: controller.signal,
    })
    controller.abort()
    await expect(promise).rejects.toThrow('Aborted')
  })

  it('returns correct page 2', async () => {
    const page1 = await fetchUsers({
      filters: { search: '', status: 'all', role: 'all' },
      sort: { column: null, direction: null },
      page: 1,
      pageSize: 10,
    })
    const page2 = await fetchUsers({
      filters: { search: '', status: 'all', role: 'all' },
      sort: { column: null, direction: null },
      page: 2,
      pageSize: 10,
    })
    const page1Ids = page1.data.map(u => u.id)
    const page2Ids = page2.data.map(u => u.id)
    expect(page1Ids).not.toEqual(page2Ids)
    // No overlap
    expect(page1Ids.filter(id => page2Ids.includes(id))).toHaveLength(0)
  })
})
