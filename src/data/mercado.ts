import dados from './mercado.json'

export type Alerta = 'acucar' | 'gordura-saturada' | 'sodio'
export type Selo = 'simples' | 'proteina' | 'fibras' | 'edulcorante'
export interface Nutrientes {
  kcal: number | null
  carboidratos: number | null
  acucares: number | null
  acucaresAdicionados: number | null
  proteinas: number | null
  gorduras: number | null
  saturadas: number | null
  trans: number | null
  fibras: number | null
  sodioMg: number | null
}
export interface Produto {
  codigo: string
  id: string
  nome: string
  marca: string
  quantidade: string
  porcao: string
  liquido: boolean
  por100: Nutrientes | null
  porPorcao: Nutrientes | null
  alertas: Alerta[]
  selos: Selo[]
  nutriscore: 'a' | 'b' | 'c' | 'd' | 'e' | null
  nova: 1 | 2 | 3 | 4 | null
  aditivos: number | null
  ingredientes: string
  atualizadoEm: string
  foto: string
  origemDados: string
}
export interface CategoriaMercado { id: string; nome: string; liquido: boolean; totalAnalisados: number; produtos: Produto[] }

const base = dados as unknown as { atualizadoEm: string; fonte: string; fonteSelecao: string; licenca: string; categorias: CategoriaMercado[] }
export const MERCADO = { ...base, total: base.categorias.reduce((s, c) => s + c.produtos.length, 0) }
