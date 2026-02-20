"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { validateAdminPassword, setAdminSession } from "@/lib/auth"
import { useAdmin } from "@/lib/admin-context"

export default function AdminLogin() {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { setIsAdmin } = useAdmin()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (validateAdminPassword(password)) {
      setAdminSession()
      setIsAdmin(true)
      router.push("/admin/dashboard")
    } else {
      setError("Senha de administrador incorreta")
    }

    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center py-8 px-4">
      <Card className="w-full max-w-md p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2">Painel de Admin</h1>
          <p className="text-sm text-muted-foreground">
            Faça login para personalizar o formulário
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Senha de Administrador</Label>
            <Input
              id="password"
              type="password"
              placeholder="Digite a senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-10"
          >
            {loading ? "Autenticando..." : "Entrar"}
          </Button>
        </form>

        <div className="mt-4 p-3 bg-muted rounded text-xs text-muted-foreground">
          <p className="font-semibold mb-1">Demo:</p>
          <p>Senha padrão: admin123</p>
        </div>
      </Card>
    </main>
  )
}
