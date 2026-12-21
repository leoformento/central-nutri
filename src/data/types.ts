export type ViewId =
  | 'inicio' | 'clinica' | 'calculadoras' | 'academy' | 'carreira'
  | 'studio' | 'consultorio' | 'eventos' | 'biblioteca' | 'favoritos' | 'perfil'

export type TipoItem =
  | 'conteudo' | 'exame' | 'calculadora' | 'trilha' | 'aula' | 'caso'
  | 'modelo' | 'checklist' | 'ferramenta' | 'material' | 'evento' | 'artigo' | 'consulta'

export interface Revisao {
  /** data do rascunho/revisão (AAAA-MM-DD) */
  data: string
  responsavel: string
  status: 'rascunho' | 'revisado'
}

export interface Conteudo {
  id: string
  titulo: string
  categoria: string
  resumo: string
  secoes: { titulo: string; texto: string[] }[]
  referencias: string[]
  limitacoes: string
  revisao: Revisao
  tags: string[]
}

export interface Exame {
  id: string
  nome: string
  sigla?: string
  avalia: string
  serve: string
  relacao: string
  nutrientes: string[]
  patologias: string[]
  especialidades: string[]
  interferentes: string[]
  cuidados: string[]
  referencias: string[]
}

export interface Questao {
  id: string
  enunciado: string
  opcoes: string[]
  correta: number
  explicacao: string
  justificativa?: string
  referencia?: string
}

export interface Aula {
  id: string
  titulo: string
  duracao: number
  resumo: string
  conteudo: string[]
  materiais?: string[]
}

export interface Trilha {
  id: string
  titulo: string
  descricao: string
  publico: string
  tom: 'oliva' | 'rosa' | 'manteiga' | 'salvia'
  modulos: { id: string; titulo: string; aulas: Aula[] }[]
  quiz: Questao[]
}

export interface Caso {
  id: string
  titulo: string
  area: string
  nivel: 'Iniciante' | 'Intermediário' | 'Avançado'
  identificacao: string
  idade: string
  historico: string
  anamnese: string[]
  alimentar: string[]
  exames: { nome: string; resultado: string }[]
  objetivo: string
  perguntas: Questao[]
  limitacoes: string
}

export interface Modelo {
  id: string
  titulo: string
  categoria: string
  descricao: string
  texto: string
}

export interface ItemCatalogo {
  id: string
  tipo: TipoItem
  titulo: string
  resumo: string
  categoria: string
  view: ViewId
  /** parâmetro opcional para abrir um item específico dentro da área */
  param?: string
}
