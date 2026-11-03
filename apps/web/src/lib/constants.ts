export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"
export const AUTH_ROUTES = { LOGIN: "/login", REGISTER: "/register", PROJECTS: "/projects", CALENDAR: "/calendar" } as const
export const DEFAULT_ERROR_MESSAGE = "Não foi possível concluir a operação."
export const UNASSIGNED_VALUE = "unassigned"
export const DATE_LOCALE = "pt-BR"
export const CALENDAR_WEEK_DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const
