"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Layers3 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/features/auth/auth-provider"
import { AUTH_ROUTES, DEFAULT_ERROR_MESSAGE } from "@/lib/constants"

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter()
  const auth = useAuth()
  const isRegister = mode === "register"
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      if (isRegister) await auth.register(name, email, password)
      else await auth.login(email, password)
      router.replace(AUTH_ROUTES.PROJECTS)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : DEFAULT_ERROR_MESSAGE)
    } finally {
      setBusy(false)
    }
  }

  return <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top_right,#e8ebff,transparent_45%),#f8f9fc] p-5"><div className="w-full max-w-md"><div className="mb-8 flex items-center justify-center gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-primary text-white"><Layers3 className="size-6" /></span><span className="text-2xl font-bold tracking-tight">TaskFlow</span></div><Card className="border-slate-200 shadow-xl shadow-slate-200/50"><CardHeader><CardTitle className="text-2xl">{isRegister ? "Crie sua conta" : "Bem-vindo de volta"}</CardTitle><CardDescription>{isRegister ? "Comece a organizar seus projetos em minutos." : "Entre para acompanhar seus projetos e tarefas."}</CardDescription></CardHeader><CardContent><form onSubmit={(event) => void onSubmit(event)} className="space-y-5">{isRegister && <div className="space-y-2"><Label htmlFor="name">Nome completo</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={120} autoComplete="name" placeholder="Seu nome" /></div>}<div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="voce@exemplo.com" /></div><div className="space-y-2"><Label htmlFor="password">Senha</Label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} placeholder="Sua senha" /></div>{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<Button type="submit" className="w-full" disabled={busy}>{busy ? "Processando..." : isRegister ? "Criar conta" : "Entrar"}<ArrowRight /></Button></form><p className="mt-6 text-center text-sm text-muted-foreground">{isRegister ? "Já tem uma conta?" : "Ainda não tem uma conta?"} <Link className="font-semibold text-primary hover:underline" href={isRegister ? AUTH_ROUTES.LOGIN : AUTH_ROUTES.REGISTER}>{isRegister ? "Fazer login" : "Cadastre-se"}</Link></p></CardContent></Card><p className="mt-6 text-center text-xs text-muted-foreground">Gerenciamento simples. Projetos organizados.</p></div></div>
}
