import type { Metadata } from "next"
import { AuthProvider } from "@/features/auth/auth-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: "TaskFlow | Gerenciamento de tarefas",
  description: "Organize projetos, tarefas, prazos e entregas em um só lugar.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body><AuthProvider>{children}</AuthProvider></body></html>
}
