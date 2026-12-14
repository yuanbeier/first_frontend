import { flushPromises, mount } from '@vue/test-utils'
import ElementPlus, { ElMessageBox } from 'element-plus'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const api = vi.hoisted(() => ({
  listNotes: vi.fn(),
  createNote: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
}))

vi.mock('../api/notes', () => api)

import NotesView from './NotesView.vue'

describe('NotesView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.listNotes.mockResolvedValue({
      items: [
        {
          id: 1,
          title: '第一条笔记',
          content: '内容一',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 2,
          title: '第二条笔记',
          content: '内容二',
          createdAt: '2026-01-02T00:00:00Z',
          updatedAt: '2026-01-02T00:00:00Z',
        },
      ],
      page: 1,
      size: 10,
      total: 2,
    })
  })

  it('渲染笔记标题与操作按钮', async () => {
    const wrapper = mount(NotesView, {
      global: {
        plugins: [createPinia(), ElementPlus],
      },
    })
    await flushPromises()

    expect(api.listNotes).toHaveBeenCalled()
    expect(wrapper.text()).toContain('第一条笔记')
    expect(wrapper.text()).toContain('第二条笔记')

    const buttonTexts = wrapper.findAll('button').map((button) => button.text())
    expect(buttonTexts).toEqual(expect.arrayContaining(['编辑', '删除']))
  })

  it('提交新增表单后创建笔记并刷新列表', async () => {
    const wrapper = mount(NotesView, {
      global: {
        plugins: [createPinia(), ElementPlus],
        stubs: { teleport: true },
      },
    })
    await flushPromises()

    await wrapper.get('[data-test="create-note"]').trigger('click')
    await flushPromises()

    await wrapper.get('input[data-test="note-title"]').setValue('新笔记')
    await wrapper.get('textarea[data-test="note-content"]').setValue('新内容')
    await wrapper.get('[data-test="save-note"]').trigger('click')
    await flushPromises()

    expect(api.createNote).toHaveBeenCalledWith({ title: '新笔记', content: '新内容' })
    expect(api.listNotes).toHaveBeenCalledTimes(2)
  })

  it('编辑时回填数据并提交更新', async () => {
    const wrapper = mount(NotesView, {
      global: {
        plugins: [createPinia(), ElementPlus],
        stubs: { teleport: true },
      },
    })
    await flushPromises()

    const editButton = wrapper.findAll('button').find((button) => button.text() === '编辑')
    expect(editButton).toBeDefined()
    await editButton!.trigger('click')
    await flushPromises()

    const titleInput = wrapper.get('input[data-test="note-title"]')
    await flushPromises()
    expect((titleInput.element as HTMLInputElement).value).toBe('第一条笔记')
    expect((wrapper.get('textarea[data-test="note-content"]').element as HTMLTextAreaElement).value).toBe(
      '内容一',
    )

    await titleInput.setValue('更新后的标题')
    await wrapper.get('[data-test="save-note"]').trigger('click')
    await flushPromises()

    expect(api.updateNote).toHaveBeenCalledWith(1, { title: '更新后的标题', content: '内容一' })
    expect(api.listNotes).toHaveBeenCalledTimes(2)
  })

  it('删除确认后调用删除并刷新列表', async () => {
    const confirmSpy = vi.spyOn(ElMessageBox, 'confirm').mockResolvedValue('confirm' as never)

    const wrapper = mount(NotesView, {
      global: {
        plugins: [createPinia(), ElementPlus],
        stubs: { teleport: true },
      },
    })
    await flushPromises()

    const deleteButton = wrapper.findAll('button').find((button) => button.text() === '删除')
    expect(deleteButton).toBeDefined()
    await deleteButton!.trigger('click')
    await flushPromises()

    expect(confirmSpy).toHaveBeenCalled()
    expect(api.deleteNote).toHaveBeenCalledWith(1)
    expect(api.listNotes).toHaveBeenCalledTimes(2)

    confirmSpy.mockRestore()
  })
})
