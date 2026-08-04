export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface Course {
  id: string
  name: string
  code: string | null
  lecturer: string | null
  credits: number
  semester: string | null
  color: string
  createdAt: string
  _count?: { tasks: number }
  tasks?: { status: string; score: number | null }[]
}

export type TaskStatus = 'pending' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  courseId: string
  title: string
  description: string | null
  dueDate: string | null
  status: TaskStatus
  priority: TaskPriority
  score: number | null
  createdAt: string
  updatedAt: string
  course?: { id: string; name: string; color: string }
}
