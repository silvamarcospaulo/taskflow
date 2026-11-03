"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { api, payload } from "@/lib/api"
import type { User } from "@/lib/types"

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      setUser(await api<User>("/auth/me"))
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    setUser(await api<User>("/auth/login", payload({ email, password })))
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    await api<User>("/auth/register", payload({ name, email, password }))
    setUser(await api<User>("/auth/login", payload({ email, password })))
  }, [])

  const logout = useCallback(async () => {
    await api<void>("/auth/logout", { method: "POST" })
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (context === null) throw new Error("AuthProvider indisponível")
  return context
}
