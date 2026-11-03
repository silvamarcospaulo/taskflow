"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { CalendarDays, CheckCircle2, FolderKanban, LogOut, Layers3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/auth-provider"
import { AUTH_ROUTES } from "@/lib/constants"
import { cn } from "@/lib/utils"

const LINKS = [
  { label: "Projetos", href: AUTH_ROUTES.PROJECTS, icon: FolderKanban },
  { label: "Calendário", href: AUTH_ROUTES.CALENDAR, icon: CalendarDays },
] as const

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => { if (!loading && !user) router.replace(AUTH_ROUTES.LOGIN) }, [loading, user, router])

  async function signOut() {
    try { await logout() } finally { router.replace(AUTH_ROUTES.LOGIN) }
  }

  if (loading || !user) return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Carregando TaskFlow...</div>

  return <div className="min-h-screen lg:flex">
    <aside className="sticky top-0 z-20 flex w-full shrink-0 items-center justify-between border-b bg-white px-5 py-4 lg:h-screen lg:w-64 lg:flex-col lg:items-stretch lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
      <div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-primary text-white"><Layers3 className="size-5" /></div><div><div className="text-lg font-bold tracking-tight">TaskFlow</div><div className="text-xs text-muted-foreground">Gerencie com clareza</div></div></div>
      <nav aria-label="Navegação principal" className="ml-4 flex items-center gap-1 lg:ml-0 lg:mt-10 lg:w-full lg:flex-1 lg:flex-col lg:items-stretch">
        {LINKS.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", pathname.startsWith(href) ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}><Icon className="size-4" /><span className="hidden sm:inline">{label}</span></Link>)}
      </nav>
      <div className="hidden space-y-3 border-t pt-5 lg:block"><div className="flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-full bg-secondary font-semibold text-primary">{user.name[0]?.toUpperCase()}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{user.name}</div><div className="truncate text-xs text-muted-foreground">{user.email}</div></div></div><Button className="w-full justify-start" variant="ghost" size="sm" onClick={() => void signOut()}><LogOut /> Sair da conta</Button></div>
      <Button aria-label="Sair" title="Sair" className="lg:hidden" size="icon" variant="ghost" onClick={() => void signOut()}><LogOut /></Button>
    </aside>
    <main className="min-w-0 flex-1"><header className="hidden items-center justify-between border-b bg-white px-8 py-4 lg:flex"><span className="text-sm text-muted-foreground">Seu espaço de trabalho</span><span className="flex items-center gap-2 text-xs text-muted-foreground"><CheckCircle2 className="size-4 text-emerald-500"/> Área de projetos</span></header><div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">{children}</div></main>
  </div>
}
