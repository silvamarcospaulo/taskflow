"use client"

import { use, useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, CalendarDays, CheckCheck, CircleDot, Clock3, Pencil } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/features/auth/auth-provider"
import { ProjectForm } from "@/features/projects/project-form"
import { MemberPanel } from "@/features/projects/member-panel"
import { TaskBoard } from "@/features/tasks/task-board"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/date"
import { TaskStatus, type Project, type Task, type User } from "@/lib/types"

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const projectId = Number(id)
  const { user } = useAuth()
  const [project, setProject] = useState<Project | null>(null)
  const [members, setMembers] = useState<User[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)

  const load = useCallback(async () => {
    try {
      const [projectResponse, memberResponse, taskResponse] = await Promise.all([api<Project>(`/projects/${projectId}`), api<User[]>(`/projects/${projectId}/members`), api<Task[]>(`/projects/${projectId}/tasks`)])
      setProject(projectResponse)
      setMembers(memberResponse)
      setTasks(taskResponse)
      setError("")
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao carregar projeto") }
    finally { setLoading(false) }
  }, [projectId])

  useEffect(() => { if (Number.isInteger(projectId) && projectId > 0) void load(); else { setError("Identificador de projeto inválido"); setLoading(false) } }, [load, projectId])

  if (loading) return <p className="text-sm text-muted-foreground">Carregando projeto...</p>
  if (!project) return <div className="space-y-3"><p role="alert" className="text-sm text-red-700">{error || "Projeto não encontrado"}</p><Link href="/projects" className="text-sm font-semibold text-primary">Voltar para projetos</Link></div>

  const isOwner = user?.id === project.created_by_id
  const counts = { total: tasks.length, inProgress: tasks.filter((task) => task.status === TaskStatus.IN_PROGRESS).length, done: tasks.filter((task) => task.status === TaskStatus.DONE).length }

  return <><Link href="/projects" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Todos os projetos</Link><PageHeader eyebrow="Projeto" title={project.name} description={project.description || "Organize entregas, responsáveis e prazos em um só lugar."} action={isOwner ? <Button variant="outline" onClick={() => setEditing(true)}><Pencil /> Editar projeto</Button> : undefined} /><div className="mb-7 flex flex-wrap items-center gap-3"><Badge variant="outline" className="gap-2 px-3 py-1.5"><CalendarDays className="size-3.5" /> Entrega: {formatDate(project.due_date)}</Badge><Badge variant="secondary">{members.length} membro(s)</Badge></div><div className="mb-8 grid gap-4 sm:grid-cols-3"><Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-lg bg-indigo-50 p-3 text-primary"><CircleDot /></div><div><p className="text-sm text-muted-foreground">Tarefas totais</p><p className="text-2xl font-bold">{counts.total}</p></div></CardContent></Card><Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-lg bg-amber-50 p-3 text-amber-600"><Clock3 /></div><div><p className="text-sm text-muted-foreground">Em andamento</p><p className="text-2xl font-bold">{counts.inProgress}</p></div></CardContent></Card><Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-lg bg-emerald-50 p-3 text-emerald-600"><CheckCheck /></div><div><p className="text-sm text-muted-foreground">Concluídas</p><p className="text-2xl font-bold">{counts.done}</p></div></CardContent></Card></div><div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_270px]"><TaskBoard projectId={projectId} tasks={tasks} members={members} onChanged={() => void load()} /><div><MemberPanel projectId={projectId} members={members} isOwner={isOwner} ownerId={project.created_by_id} onChanged={() => void load()} /></div></div><ProjectForm open={editing} onOpenChange={setEditing} project={project} onSaved={() => void load()} /></>
}
