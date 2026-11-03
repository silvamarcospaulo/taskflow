"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CALENDAR_WEEK_DAYS } from "@/lib/constants"
import { api } from "@/lib/api"
import { monthLabel, toISODate } from "@/lib/date"
import { CalendarEventType, type CalendarEvent } from "@/lib/types"
import { cn } from "@/lib/utils"

const DAY_CELLS = 42

export default function CalendarPage() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay())
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + DAY_CELLS - 1)
  const startDate = toISODate(start)
  const endDate = toISODate(end)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setEvents(await api<CalendarEvent[]>(`/calendar?start=${startDate}&end=${endDate}`))
      setError("")
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao carregar calendário") }
    finally { setLoading(false) }
  }, [startDate, endDate])

  useEffect(() => { void load() }, [load])
  const cells = Array.from({ length: DAY_CELLS }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))

  function changeMonth(offset: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  return <><PageHeader eyebrow="Prazos e entregas" title="Calendário" description="Todas as datas importantes dos seus projetos em uma única visão." /><Card className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b p-5"><div className="flex items-center gap-3"><CalendarDays className="size-5 text-primary"/><h2 className="text-xl font-semibold capitalize">{monthLabel(month)}</h2></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Hoje</Button><Button aria-label="Mês anterior" variant="outline" size="icon" onClick={() => changeMonth(-1)}><ChevronLeft /></Button><Button aria-label="Próximo mês" variant="outline" size="icon" onClick={() => changeMonth(1)}><ChevronRight /></Button></div></div>{error && <p role="alert" className="m-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<CardContent className="p-0"><div className="grid grid-cols-7 border-b bg-muted/50">{CALENDAR_WEEK_DAYS.map((day) => <div key={day} className="p-2 text-center text-xs font-semibold text-muted-foreground sm:p-4">{day}</div>)}</div><div className="grid grid-cols-7">{cells.map((day) => { const key = toISODate(day); const dayEvents = events.filter((event) => event.date === key); const isCurrentMonth = day.getMonth() === month.getMonth(); const isToday = key === toISODate(new Date()); return <div key={key} className={cn("min-h-25 border-b border-r p-1.5 sm:min-h-31 sm:p-2", isCurrentMonth ? "bg-white" : "bg-slate-50/70")}><div className={cn("mb-1 flex size-7 items-center justify-center rounded-full text-xs font-semibold", isToday ? "bg-primary text-white" : isCurrentMonth ? "text-foreground" : "text-slate-400")}>{day.getDate()}</div><div className="space-y-1">{dayEvents.map((event) => <Link key={event.id} title={event.title} href={`/projects/${event.project_id}`} className={cn("block truncate rounded px-1.5 py-1 text-[10px] font-medium transition-opacity hover:opacity-70 sm:text-xs", event.event_type === CalendarEventType.PROJECT_DUE ? "bg-indigo-100 text-indigo-800" : "bg-emerald-100 text-emerald-800")}>{event.title}</Link>)}</div></div> })}</div><div className="flex flex-wrap items-center justify-between gap-3 border-t p-4"><div className="flex flex-wrap gap-3"><Badge variant="secondary" className="gap-2"><span className="size-2 rounded-full bg-indigo-500" /> Projetos</Badge><Badge variant="outline" className="gap-2"><span className="size-2 rounded-full bg-emerald-500" /> Tarefas</Badge></div><span className="text-xs text-muted-foreground">{loading ? "Carregando..." : `${events.length} entrega(s) no período`}</span></div></CardContent></Card></>
}
