import { DATE_LOCALE } from "@/lib/constants"

export function dateFromISO(value: string): Date {
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function toISODate(value: Date): string {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, "0")
  const day = String(value.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function formatDate(value: string): string {
  return dateFromISO(value).toLocaleDateString(DATE_LOCALE)
}

export function monthLabel(value: Date): string {
  return value.toLocaleDateString(DATE_LOCALE, { month: "long", year: "numeric" })
}
