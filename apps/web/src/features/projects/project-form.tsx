"use client"

import { useEffect, useState, type FormEvent } from "react"
import { api, patch, payload } from "@/lib/api"
import type { Project, ProjectInput } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const INITIAL_FORM: ProjectInput = { name: "", description: "", due_date: "" }

export function ProjectForm({ open, onOpenChange, onSaved, project }: { open: boolean; onOpenChange: (open: boolean) => void; onSaved: () => void; project?: Project | null }) {
  const [form, setForm] = useState<ProjectInput>(INITIAL_FORM)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => { if (open) { setForm(project ? { name: project.name, description: project.description ?? "", due_date: project.due_date } : INITIAL_FORM); setError("") } }, [open, project])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      if (project) await api<Project>(`/projects/${project.id}`, patch(form))
      else await api<Project>("/projects", payload(form))
      onOpenChange(false)
      onSaved()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao salvar projeto")
    } finally {
      setBusy(false)
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>{project ? "Editar projeto" : "Novo projeto"}</DialogTitle><DialogDescription>Defina as informações básicas para acompanhar este projeto.</DialogDescription></DialogHeader><form onSubmit={(event) => void save(event)} className="space-y-4"><div className="space-y-2"><Label htmlFor="project-name">Nome do projeto</Label><Input id="project-name" required minLength={2} maxLength={160} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ex.: Desenvolvimento do portal" /></div><div className="space-y-2"><Label htmlFor="project-description">Descrição</Label><Textarea id="project-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Qual é o objetivo deste projeto?" /></div><div className="space-y-2"><Label htmlFor="project-due">Prazo de entrega</Label><Input id="project-due" type="date" required value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></div>{error && <p className="text-sm text-red-700" role="alert">{error}</p>}<DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button disabled={busy}>{busy ? "Salvando..." : "Salvar projeto"}</Button></DialogFooter></form></DialogContent></Dialog>
}
