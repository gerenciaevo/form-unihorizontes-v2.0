"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { graduationTypes, coursesByType, type GraduationType } from "@/lib/courses-data"
import type { CustomQuestion, FormData, UTMParams } from "@/lib/types"
import { CheckCircle2, Loader2 } from "lucide-react"

const WEBHOOK_URL = "https://unihorizontes.atenderbem.com/webhookcapture/capture/e5dcfe080dda4ecfbbb222daf5e9830c"

export function EnrollmentForm() {
  const [formData, setFormData] = useState<FormData>({
    nome: "",
    telefone: "",
    email: "",
    tipoGraduacao: "",
    curso: "",
    ensinoMedio: "",
    customAnswers: {},
  })
  const [customQuestions, setCustomQuestions] = useState<CustomQuestion[]>([])
  const [utmParams, setUtmParams] = useState<UTMParams>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState("")
  const [newQuestion, setNewQuestion] = useState("")
  const [newOptions, setNewOptions] = useState([""])
  const [showAddQuestion, setShowAddQuestion] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Load UTM parameters
      const params = new URLSearchParams(window.location.search)
      setUtmParams({
        utm_source: params.get("utm_source") || undefined,
        utm_medium: params.get("utm_medium") || undefined,
        utm_campaign: params.get("utm_campaign") || undefined,
        utm_term: params.get("utm_term") || undefined,
        utm_content: params.get("utm_content") || undefined,
      })

      // Load custom questions configured by admin
      const savedQuestions = localStorage.getItem("customQuestions")
      if (savedQuestions) {
        try {
          setCustomQuestions(JSON.parse(savedQuestions))
        } catch {
          setCustomQuestions([])
        }
      }
    }
  }, [])

  const availableCourses = formData.tipoGraduacao
    ? coursesByType[formData.tipoGraduacao as GraduationType]
    : []

  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const cleaned = value.replace(/\D/g, "")

    // Apply format (XX) XXXXX-XXXX or (XX) XXXX-XXXX
    if (cleaned.length <= 2) {
      return cleaned
    } else if (cleaned.length <= 6) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`
    } else if (cleaned.length <= 10) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`
    } else {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`
    }
  }

  const isValidBrazilianPhone = (phone: string): boolean => {
    const cleaned = phone.replace(/\D/g, "")
    // Brazilian mobile must have 11 digits with 9 as the 9th digit (after area code)
    if (cleaned.length === 11) {
      return cleaned[2] === "9"
    }
    // Landline has 10 digits
    return cleaned.length === 10
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    let formattedValue = value
    if (field === "telefone") {
      formattedValue = formatPhoneNumber(value)
    }
    setFormData((prev) => ({
      ...prev,
      [field]: formattedValue,
      ...(field === "tipoGraduacao" ? { curso: "" } : {}),
    }))
  }

  const handleCustomAnswerChange = (questionId: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      customAnswers: {
        ...prev.customAnswers,
        [questionId]: value,
      },
    }))
  }

  const removeCustomQuestion = (questionId: string) => {
    setCustomQuestions((prev) => prev.filter((q) => q.id !== questionId))
  }

  const updateOption = (index: number, value: string) => {
    setNewOptions((prev) => {
      const updatedOptions = [...prev]
      updatedOptions[index] = value
      return updatedOptions
    })
  }

  const removeOption = (index: number) => {
    setNewOptions((prev) => prev.filter((_, i) => i !== index))
  }

  const addOption = () => {
    setNewOptions((prev) => [...prev, ""])
  }

  const addCustomQuestion = () => {
    const newQuestionData: CustomQuestion = {
      id: Date.now().toString(),
      title: newQuestion,
      options: newOptions.filter((opt) => opt.trim()).map((opt) => opt.trim()),
    }
    setCustomQuestions((prev) => [...prev, newQuestionData])
    setShowAddQuestion(false)
    setNewQuestion("")
    setNewOptions([""])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    const customQuestionsData: Record<string, { title: string; answer: string }> = {}
    customQuestions.forEach((q) => {
      customQuestionsData[q.id] = {
        title: q.title,
        answer: formData.customAnswers[q.id] || "",
      }
    })

    const payload = {
      nome: formData.nome,
      telefone: formData.telefone,
      email: formData.email,
      tipo_graduacao: formData.tipoGraduacao,
      curso: formData.curso,
      ensino_medio: formData.ensinoMedio,
      perguntas_personalizadas: customQuestionsData,
      utm: utmParams,
      data_envio: new Date().toISOString(),
    }

    console.log("[v0] Enviando payload para webhook:", payload)

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      console.log("[v0] Status da resposta:", response.status)
      console.log("[v0] Resposta do webhook:", response)

      if (response.ok) {
        console.log("[v0] Inscrição enviada com sucesso!")
        setIsSuccess(true)
        setFormData({
          nome: "",
          telefone: "",
          email: "",
          tipoGraduacao: "",
          curso: "",
          ensinoMedio: "",
          customAnswers: {},
        })
      } else {
        const errorData = await response.text()
        console.log("[v0] Erro na resposta:", errorData)
        setError("Ocorreu um erro ao enviar o formulário. Por favor, tente novamente.")
      }
    } catch (err) {
      console.log("[v0] Erro ao enviar:", err)
      setError("Erro de conexão. Por favor, verifique sua internet e tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const isFormValid =
    formData.nome.trim() &&
    isValidBrazilianPhone(formData.telefone) &&
    formData.email.trim() &&
    formData.tipoGraduacao &&
    formData.curso &&
    formData.ensinoMedio === "Sim"

  if (isSuccess) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardContent className="pt-10 pb-10 text-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-foreground mb-2">Inscrição Enviada!</h2>
          <p className="text-muted-foreground mb-6">
            Obrigado pelo seu interesse! Em breve entraremos em contato.
          </p>
          <Button onClick={() => setIsSuccess(false)} variant="outline">
            Fazer nova inscrição
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Inscrição para Graduação</CardTitle>
        <CardDescription>
          Preencha seus dados e escolha o curso de seu interesse
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Personal Information */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome completo</Label>
              <Input
                id="nome"
                type="text"
                placeholder="Seu nome completo"
                value={formData.nome}
                onChange={(e) => handleInputChange("nome", e.target.value)}
                className="h-10 w-full"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">WhatsApp</Label>
              <Input
                id="telefone"
                type="tel"
                placeholder="(00) 90000-0000"
                value={formData.telefone}
                onChange={(e) => handleInputChange("telefone", e.target.value)}
                maxLength={15}
                className="h-10 w-full"
                required
              />
              {formData.telefone && !isValidBrazilianPhone(formData.telefone) && (
                <p className="text-xs text-destructive">
                  WhatsApp inválido. Use um número brasileiro válido com 9 como nono dígito
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="h-10 w-full"
                required
              />
            </div>
          </div>

          {/* Graduation Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="tipoGraduacao">Tipo de Graduação</Label>
            <Select
              value={formData.tipoGraduacao}
              onValueChange={(value) => handleInputChange("tipoGraduacao", value)}
            >
              <SelectTrigger id="tipoGraduacao" className="h-10 w-full">
                <SelectValue placeholder="Selecione o tipo de graduação" />
              </SelectTrigger>
              <SelectContent>
                {graduationTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Course Selection */}
          {formData.tipoGraduacao && (
            <div className="space-y-2">
              <Label htmlFor="curso">Curso</Label>
              <Select
                value={formData.curso}
                onValueChange={(value) => handleInputChange("curso", value)}
              >
                <SelectTrigger id="curso" className="h-10 w-full">
                  <SelectValue placeholder="Selecione o curso" />
                </SelectTrigger>
                <SelectContent>
                  {availableCourses.map((course) => (
                    <SelectItem key={course} value={course}>
                      {course}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* High School Question */}
          <div className="space-y-2">
            <Label htmlFor="ensinoMedio">Já concluiu o ensino médio?</Label>
            <Select
              value={formData.ensinoMedio}
              onValueChange={(value) => handleInputChange("ensinoMedio", value)}
            >
              <SelectTrigger id="ensinoMedio" className="h-10 w-full">
                <SelectValue placeholder="Selecione uma opção" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Sim">Sim</SelectItem>
                <SelectItem value="Não">Não</SelectItem>
              </SelectContent>
            </Select>
            {formData.ensinoMedio === "Não" && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
                <p className="text-sm text-amber-800 font-medium">
                  Aviso: É necessário ter o ensino médio completo para se matricular em um curso de graduação.
                </p>
              </div>
            )}
          </div>

          {/* Custom Questions */}
          {customQuestions.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="text-sm font-medium text-muted-foreground">
                Perguntas adicionais
              </div>
              {customQuestions.map((q) => (
                <div key={q.id} className="space-y-2">
                  <Label htmlFor={q.id}>{q.title}</Label>
                  <Select
                    value={formData.customAnswers[q.id] || ""}
                    onValueChange={(value) => handleCustomAnswerChange(q.id, value)}
                  >
                    <SelectTrigger id={q.id} className="h-10 w-full">
                      <SelectValue placeholder="Selecione uma opção" />
                    </SelectTrigger>
                    <SelectContent>
                      {q.options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive text-center">{error}</p>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={!isFormValid || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              "Enviar Inscrição"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
