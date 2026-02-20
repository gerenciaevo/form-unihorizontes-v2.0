export interface CustomQuestion {
  id: string
  title: string
  options: string[]
}

export interface FormData {
  nome: string
  telefone: string
  email: string
  tipoGraduacao: string
  curso: string
  ensinoMedio: string
  customAnswers: Record<string, string>
}

export interface UTMParams {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
}
