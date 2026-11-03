import { API_URL, DEFAULT_ERROR_MESSAGE } from "@/lib/constants"

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = "ApiError"
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...options.headers },
  })

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    const detail = result?.detail
    const message = typeof detail === "string" ? detail : DEFAULT_ERROR_MESSAGE
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export function payload(data: unknown): RequestInit {
  return { method: "POST", body: JSON.stringify(data) }
}

export function patch(data: unknown): RequestInit {
  return { method: "PATCH", body: JSON.stringify(data) }
}
