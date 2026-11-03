export enum TaskStatus {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  DONE = "DONE",
}

export enum CalendarEventType {
  PROJECT_DUE = "PROJECT_DUE",
  TASK_DUE = "TASK_DUE",
}

export interface User {
  id: number
  name: string
  email: string
  created_at: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  due_date: string
  created_by_id: number
  created_at: string
}

export interface Task {
  id: number
  project_id: number
  assigned_to_id: number | null
  title: string
  description: string | null
  due_date: string
  status: TaskStatus
  created_at: string
  updated_at: string
}

export interface CalendarEvent {
  id: string
  title: string
  date: string
  event_type: CalendarEventType
  project_id: number
  task_id: number | null
}

export interface ProjectInput {
  name: string
  description: string
  due_date: string
}

export interface TaskInput {
  title: string
  description: string
  due_date: string
  assigned_to_id: number | null
}
