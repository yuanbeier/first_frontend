export interface Note {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface NoteInput {
  title: string
  content: string
}

export interface PageQuery {
  page: number
  size: number
}

export interface Page<T> {
  items: T[]
  page: number
  size: number
  total: number
}

export interface ApiErrorBody {
  code: string
  message: string
  fieldErrors?: Record<string, string>
}
