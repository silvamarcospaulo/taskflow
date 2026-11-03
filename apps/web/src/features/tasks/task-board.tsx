"use client"

import { useState } from "react"
import { CalendarDays, GripVertical, Pencil, Plus, UserRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TaskForm } from "@/features/tasks/task-form"
import { api, patch } from "@/lib/api"
import { formatDate } from "@/lib/date"
import { TaskStatus, type Task, type User } from "@/lib/types"

const COLUMNS = [
  { status: TaskStatus.TODO, title: "A fazer", tone: "bg-slate-400" },
  { status: TaskStatus.IN_PROGRESS, title: "Em andamento", tone: "bg-amber-500" },
  { status: TaskStatus.DONE, title: "Concluído", tone: "bg-emerald-500" },
] as const

export function TaskBoard({ projectId, tasks, members, onChanged }: { projectId: number; tasks: Task[]; members: User[]; onChanged: () => void }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [busyTaskId, setBusyTaskId] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [draggingId, setDraggingId] = useState<number | null>(null)

  async function changeStatus(taskId: number, status: TaskStatus) {
    if (tasks.find((task) => task.id === taskId)?.status === status) return
    setBusyTaskId(taskId)
    setError("")
    try {
      await api<Task>(`/tasks/${taskId}/status`, patch({ status }))
      onChanged()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao mudar status")
    } finally {
      setBusyTaskId(null)
    }
  }

  function openNew() { setEditing(null); setOpen(true) }
  function openEdit(task: Task) { setEditing(task); setOpen(true) }

  return <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Quadro de tarefas</h2><p className="text-sm text-muted-foreground">Arraste os cartões ou selecione o status para atualizar.</p></div><Button onClick={openNew}><Plus /> Nova tarefa</Button></div>{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<div className="grid items-start gap-4 md:grid-cols-3">{COLUMNS.map((column) => { const columnTasks = tasks.filter((task) => task.status === column.status); return <div key={column.status} className="min-h-80 rounded-xl border bg-slate-50/80 p-3" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (draggingId !== null) void changeStatus(draggingId, column.status); setDraggingId(null) }}><div className="mb-4 flex items-center gap-2 px-1"><span className={`size-2.5 rounded-full ${column.tone}`} /><h3 className="text-sm font-semibold">{column.title}</h3><Badge variant="secondary" className="ml-auto">{columnTasks.length}</Badge></div><div className="space-y-3">{columnTasks.map((task) => <Card key={task.id} draggable onDragStart={(event) => { event.dataTransfer.setData("text/plain", String(task.id)); setDraggingId(task.id) }} onDragEnd={() => setDraggingId(null)} className="cursor-grab space-y-3 p-4 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"><div className="flex items-start justify-between gap-2"><div className="flex items-start gap-1"><GripVertical className="mt-1 size-4 shrink-0 text-slate-300"/><p className="text-sm font-semibold leading-6">{task.title}</p></div><Button variant="ghost" size="icon" className="size-7 shrink-0" aria-label={`Editar ${task.title}`} onClick={() => openEdit(task)}><Pencil className="size-3.5" /></Button></div>{task.description && <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">{task.description}</p>}<div className="flex flex-wrap gap-2 text-xs text-muted-foreground"><span className="flex items-center gap-1"><CalendarDays className="size-3.5" /> {formatDate(task.due_date)}</span><span className="flex items-center gap-1"><UserRound className="size-3.5" /> {members.find((member) => member.id === task.assigned_to_id)?.name ?? "Sem responsável"}</span></div><Select value={task.status} disabled={busyTaskId === task.id} onValueChange={(value) => void changeStatus(task.id, value as TaskStatus)}><SelectTrigger aria-label={`Status de ${task.title}`} className="h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent>{COLUMNS.map((item) => <SelectItem key={item.status} value={item.status}>{item.title}</SelectItem>)}</SelectContent></Select></Card>)}{columnTasks.length === 0 && <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">Nenhuma tarefa nesta etapa</div>}</div></div> })}</div><TaskForm projectId={projectId} members={members} task={editing} open={open} onOpenChange={setOpen} onSaved={onChanged} /></section>
}
