"use client"

import { useState, type FormEvent } from "react"
import { Plus, UserRoundMinus, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { api, payload } from "@/lib/api"
import type { User } from "@/lib/types"

export function MemberPanel({ projectId, members, isOwner, ownerId, onChanged }: { projectId: number; members: User[]; isOwner: boolean; ownerId: number; onChanged: () => void }) {
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await api<User>(`/projects/${projectId}/members`, payload({ email }))
      setEmail("")
      onChanged()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao adicionar membro")
    } finally {
      setBusy(false)
    }
  }

  async function remove(memberId: number) {
    if (!window.confirm("Remover este membro do projeto?")) return
    setBusy(true)
    setError("")
    try {
      await api<void>(`/projects/${projectId}/members/${memberId}`, { method: "DELETE" })
      onChanged()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao remover membro")
    } finally {
      setBusy(false)
    }
  }

  return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users className="size-4" /> Membros <span className="ml-auto text-sm font-normal text-muted-foreground">{members.length}</span></CardTitle></CardHeader><CardContent className="space-y-4">{isOwner && <form onSubmit={(event) => void add(event)} className="flex gap-2"><Input type="email" aria-label="E-mail do novo membro" placeholder="membro@exemplo.com" value={email} required onChange={(event) => setEmail(event.target.value)}/><Button disabled={busy} size="icon" title="Adicionar membro"><Plus /></Button></form>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<div className="space-y-3">{members.map((member) => <div key={member.id} className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">{member.name[0]?.toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{member.name}{member.id === ownerId ? " · Criador" : ""}</p><p className="truncate text-xs text-muted-foreground">{member.email}</p></div>{isOwner && member.id !== ownerId && <Button variant="ghost" size="icon" disabled={busy} aria-label={`Remover ${member.name}`} onClick={() => void remove(member.id)}><UserRoundMinus className="text-muted-foreground" /></Button>}</div>)}</div></CardContent></Card>
}
