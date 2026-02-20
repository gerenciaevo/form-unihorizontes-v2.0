"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useAdmin } from "@/lib/admin-context"
import { clearAdminSession } from "@/lib/auth"
import { CustomQuestion } from "@/lib/types"

export default function AdminDashboard() {
  const { isAdmin } = useAdmin()
  const router = useRouter()
  const [questions, setQuestions] = useState<CustomQuestion[]>([])
  const [newQuestionTitle, setNewQuestionTitle] = useState("")
  const [newQuestionOptions, setNewQuestionOptions] = useState("")
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!isAdmin) {
      router.push("/admin/login")
      return
    }

    // Load questions from localStorage
    const saved = localStorage.getItem("customQuestions")
    if (saved) {
      try {
        setQuestions(JSON.parse(saved))
      } catch {
        setQuestions([])
      }
    }
  }, [isAdmin, router])

  const handleAddQuestion = () => {
    if (!newQuestionTitle.trim() || !newQuestionOptions.trim()) {
      alert("Preencha o título e as opções da pergunta")
      return
    }

    const options = newQuestionOptions
      .split("\n")
      .map((opt) => opt.trim())
      .filter((opt) => opt)

    if (options.length === 0) {
      alert("Adicione pelo menos uma opção")
      return
    }

    const newQuestion: CustomQuestion = {
      id: Date.now().toString(),
      title: newQuestionTitle,
      options,
    }

    setQuestions([...questions, newQuestion])
    setNewQuestionTitle("")
    setNewQuestionOptions("")
  }

  const handleRemoveQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const handleSave = async () => {
    setLoading(true)
    localStorage.setItem("customQuestions", JSON.stringify(questions))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    setLoading(false)
  }

  const handleLogout = () => {
    clearAdminSession()
    router.push("/admin/login")
  }

  if (!isAdmin) {
    return null
  }

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Painel de Administração</h1>
            <p className="text-muted-foreground">
              Personalize o formulário de inscrição
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
          >
            Sair
          </Button>
        </div>

        {/* Add New Question */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Adicionar Nova Pergunta</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título da Pergunta</Label>
              <Input
                id="title"
                type="text"
                placeholder="Ex: Qual seu interesse?"
                value={newQuestionTitle}
                onChange={(e) => setNewQuestionTitle(e.target.value)}
                className="h-10 w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="options">
                Opções (uma por linha)
              </Label>
              <Textarea
                id="options"
                placeholder={"Opção 1\nOpção 2\nOpção 3"}
                value={newQuestionOptions}
                onChange={(e) => setNewQuestionOptions(e.target.value)}
                className="min-h-20"
              />
            </div>

            <Button
              onClick={handleAddQuestion}
              className="w-full h-10"
            >
              Adicionar Pergunta
            </Button>
          </div>
        </Card>

        {/* Existing Questions */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            Perguntas Personalizadas ({questions.length})
          </h2>

          {questions.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              Nenhuma pergunta personalizada adicionada ainda
            </p>
          ) : (
            <div className="space-y-4">
              {questions.map((question) => (
                <div
                  key={question.id}
                  className="border rounded-lg p-4 space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{question.title}</h3>
                      <div className="text-sm text-muted-foreground mt-2 space-y-1">
                        {question.options.map((opt) => (
                          <div key={opt}>• {opt}</div>
                        ))}
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemoveQuestion(question.id)}
                    >
                      Remover
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Save Button */}
        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={loading}
            className="h-10 flex-1"
          >
            {loading ? "Salvando..." : "Salvar Alterações"}
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/")}
            className="h-10"
          >
            Ver Formulário
          </Button>
        </div>

        {saved && (
          <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-md text-sm">
            ✓ Alterações salvas com sucesso!
          </div>
        )}
      </div>
    </main>
  )
}
