import http from './http'
import type { Note, NoteInput, Page, PageQuery } from '../types/note'

export async function listNotes(query: PageQuery): Promise<Page<Note>> {
  const { data } = await http.get<Page<Note>>('/notes', { params: query })
  return data
}

export async function createNote(input: NoteInput): Promise<Note> {
  const { data } = await http.post<Note>('/notes', input)
  return data
}

export async function updateNote(id: number, input: NoteInput): Promise<Note> {
  const { data } = await http.put<Note>(`/notes/${id}`, input)
  return data
}

export async function deleteNote(id: number): Promise<void> {
  await http.delete(`/notes/${id}`)
}
