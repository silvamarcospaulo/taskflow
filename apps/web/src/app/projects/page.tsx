"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, CalendarDays, FolderKanban, Plus } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ProjectForm } from "@/features/projects/project-form"
import { api } from "@/lib/api"
import { formatDate, toISODate } from "@/lib/date"
import type { Project } from "@/lib/types"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    try { setProjects(await api<Project[]>("/projects")); setError("") }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Erro ao carregar projetos") }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])

  return <><PageHeader eyebrow="Visão geral" title="Seus projetos" description="Um lugar para planejar, organizar tarefas e acompanhar cada entrega." action={<Button onClick={() => setCreating(true)}><Plus /> Novo projeto</Button>} /><div className="mb-7 grid gap-4 sm:grid-cols-2"><Card className="border-indigo-100 bg-indigo-50/60"><CardContent className="flex items-center gap-4 p-5"><span className="rounded-xl bg-white p-3 text-primary"><FolderKanban /></span><div><p className="text-sm text-muted-foreground">Projetos em acompanhamento</p><p className="text-3xl font-bold">{projects.length}</p></div></CardContent></Card><Card><CardContent className="flex items-center gap-4 p-5"><span className="rounded-xl bg-muted p-3 text-foreground"><CalendarDays /></span><div><p className="text-sm text-muted-foreground">Próximas entregas</p><p className="text-3xl font-bold">{projects.filter((project) => project.due_date >= toISODate(new Date())).length}</p></div></CardContent></Card></div>{error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{loading ? <p className="text-sm text-muted-foreground">Carregando projetos...</p> : projects.length === 0 ? <Card className="border-dashed"><CardContent className="flex flex-col items-center justify-center gap-4 py-16 text-center"><FolderKanban className="size-11 text-primary/50"/><div><h2 className="text-lg font-semibold">Seu primeiro projeto começa aqui</h2><p className="mt-1 text-sm text-muted-foreground">Crie um projeto para organizar tarefas e pessoas.</p></div><Button onClick={() => setCreating(true)}><Plus/> Criar projeto</Button></CardContent></Card> : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{projects.map((project) => <Link href={`/projects/${project.id}`} key={project.id} className="group"><Card className="h-full transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"><CardHeader><div className="mb-3 flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-primary"><FolderKanban className="size-5"/></span><ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary"/></div><CardTitle className="line-clamp-2">{project.name}</CardTitle><CardDescription className="line-clamp-2 min-h-10">{project.description || "Projeto sem descrição"}</CardDescription></CardHeader><CardContent className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="size-4"/>{formatDate(project.due_date)}</span><Badge variant="secondary">Projeto</Badge></CardContent></Card></Link>)}</div>}<ProjectForm open={creating} onOpenChange={setCreating} onSaved={() => void load()} /></>
}
