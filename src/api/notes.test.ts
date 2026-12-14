import { beforeEach, describe, expect, it, vi } from 'vitest'

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('./http', () => ({ default: http }))

import { createNote, listNotes } from './notes'

describe('notes api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('listNotes 使用 GET /notes 并携带分页参数', async () => {
    http.get.mockResolvedValue({ data: { items: [], page: 2, size: 10, total: 0 } })

    const result = await listNotes({ page: 2, size: 10 })

    expect(http.get).toHaveBeenCalledWith('/notes', { params: { page: 2, size: 10 } })
    expect(result.total).toBe(0)
  })

  it('createNote 使用 POST /notes 提交内容', async () => {
    http.post.mockResolvedValue({ data: { id: 1 } })

    await createNote({ title: '标题', content: '正文' })

    expect(http.post).toHaveBeenCalledWith('/notes', { title: '标题', content: '正文' })
  })
})
