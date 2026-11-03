"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api, patch, payload } from "@/lib/api"
import { UNASSIGNED_VALUE } from "@/lib/constants"
import type { Task, TaskInput, User } from "@/lib/types"

const EMPTY_FORM: TaskInput = { title: "", description: "", due_date: "", assigned_to_id: null }

export function TaskForm({ projectId, members, task, open, onOpenChange, onSaved }: { projectId: number; members: User[]; task?: Task | null; open: boolean; onOpenChange: (open: boolean) => void; onSaved: () => void }) {
  const [form, setForm] = useState<TaskInput>(EMPTY_FORM)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(task ? { title: task.title, description: task.description ?? "", due_date: task.due_date, assigned_to_id: task.assigned_to_id } : EMPTY_FORM)
      setError("")
    }
  }, [open, task])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      if (task) await api<Task>(`/tasks/${task.id}`, patch(form))
      else await api<Task>(`/projects/${projectId}/tasks`, payload(form))
      onOpenChange(false)
      onSaved()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao salvar tarefa")
    } finally {
      setBusy(false)
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>{task ? "Editar tarefa" : "Nova tarefa"}</DialogTitle><DialogDescription>Organize as informações e defina um responsável.</DialogDescription></DialogHeader><form onSubmit={(event) => void save(event)} className="space-y-4"><div className="space-y-2"><Label htmlFor="task-title">Título</Label><Input id="task-title" required minLength={2} maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Ex.: Criar tela de cadastro" /></div><div className="space-y-2"><Label htmlFor="task-description">Descrição</Label><Textarea id="task-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Detalhes sobre a entrega" /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="task-due">Prazo</Label><Input id="task-due" type="date" required value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></div><div className="space-y-2"><Label>Responsável</Label><Select value={form.assigned_to_id === null ? UNASSIGNED_VALUE : String(form.assigned_to_id)} onValueChange={(value) => setForm({ ...form, assigned_to_id: value === UNASSIGNED_VALUE ? null : Number(value) })}><SelectTrigger><SelectValue placeholder="Selecionar membro" /></SelectTrigger><SelectContent><SelectItem value={UNASSIGNED_VALUE}>Sem responsável</SelectItem>{members.map((member) => <SelectItem key={member.id} value={String(member.id)}>{member.name}</SelectItem>)}</SelectContent></Select></div></div>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button disabled={busy}>{busy ? "Salvando..." : "Salvar tarefa"}</Button></DialogFooter></form></DialogContent></Dialog>
}
