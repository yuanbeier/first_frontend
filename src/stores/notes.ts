import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createNote, deleteNote, listNotes, updateNote } from '../api/notes'
import type { Note, NoteInput } from '../types/note'

export const useNotesStore = defineStore('notes', () => {
  const items = ref<Note[]>([])
  const total = ref(0)
  const page = ref(1)
  const size = ref(10)
  const loading = ref(false)
  const error = ref('')

  async function fetchNotes() {
    loading.value = true
    error.value = ''
    try {
      const data = await listNotes({ page: page.value, size: size.value })
      items.value = data.items
      total.value = data.total
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载笔记失败'
    } finally {
      loading.value = false
    }
  }

  async function addNote(input: NoteInput) {
    await createNote(input)
    await fetchNotes()
  }

  async function editNote(id: number, input: NoteInput) {
    await updateNote(id, input)
    await fetchNotes()
  }

  async function removeNote(id: number) {
    await deleteNote(id)
    await fetchNotes()
  }

  return {
    items,
    total,
    page,
    size,
    loading,
    error,
    fetchNotes,
    addNote,
    editNote,
    removeNote,
  }
})
