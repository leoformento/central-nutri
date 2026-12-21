// Calendário de eventos da Nutrição — tipos e regras puras (sem React),
// usadas pela página e pelo script de validação da rotina semanal.
import { normalizar } from './format'

export type TipoEvento = 'congresso' | 'simposio' | 'feira' | 'curso'
export type Modalidade = 'presencial' | 'online' | 'hibrida' | 'nao-informada'
export type StatusEvento = 'confirmado' | 'a-confirmar' | 'adiado' | 'cancelado'

export interface Lote { nome: string; ate: string; valor: number | null }
export interface Fonte { titulo: string; url: string }

export interface Evento {
  id: string
  nome: string
  tipo: TipoEvento
  areas: string[]
  dataInicio: string
  dataFim: string
  cidade: string
  uf: string
  modalidade: Modalidade
  /** texto livre com o valor divulgado; null = não verificado */
  valor: string | null
  lotes: Lote[]
  prazoInscricao: string | null
  linkOficial: string
  status: StatusEvento
  /** de onde veio a data: site oficial do evento ou calendário de terceiros */
  origem: 'site-oficial' | 'terceiros' | 'usuario'
  fontes: Fonte[]
  observacao?: string
  verificadoEm: string
}

export interface BaseEventos { versao: number; atualizadoEm: string; metodo: string; eventos: Evento[] }

export const TIPOS_EVENTO: Record<TipoEvento, string> = {
  congresso: 'Congresso',
  simposio: 'Simpósio / jornada',
  feira: 'Feira',
  curso: 'Workshop / curso',
}
export const MODALIDADES: Record<Modalidade, string> = {
  presencial: 'Presencial',
  online: 'Online',
  hibrida: 'Híbrida',
  'nao-informada': 'Modalidade a confirmar',
}
export const STATUS: Record<StatusEvento, string> = {
  confirmado: 'Confirmado no site oficial',
  'a-confirmar': 'A confirmar',
  adiado: 'Adiado',
  cancelado: 'Cancelado',
}
export const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO']

const DIA = 86_400_000
const toDate = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d) }

/** Diferença em dias inteiros entre duas datas ISO (b − a). */
export function diasEntre(a: string, b: string) {
  return Math.round((toDate(b).getTime() - toDate(a).getTime()) / DIA)
}

export type SituacaoPrazo =
  | { tipo: 'sem-prazo' }
  | { tipo: 'encerrado' }
  | { tipo: 'hoje' }
  | { tipo: 'aberto'; dias: number; urgente: boolean }

/** Situação das inscrições em relação ao prazo (urgente = 7 dias ou menos). */
export function situacaoPrazo(e: Pick<Evento, 'prazoInscricao'>, hoje: string): SituacaoPrazo {
  if (!e.prazoInscricao) return { tipo: 'sem-prazo' }
  const d = diasEntre(hoje, e.prazoInscricao)
  if (d < 0) return { tipo: 'encerrado' }
  if (d === 0) return { tipo: 'hoje' }
  return { tipo: 'aberto', dias: d, urgente: d <= 7 }
}

/** Lote vigente (primeiro cujo "ate" ainda não passou) e se algum lote já virou. */
export function loteAtual(e: Pick<Evento, 'lotes'>, hoje: string) {
  const ordenados = [...e.lotes].sort((a, b) => a.ate.localeCompare(b.ate))
  const vigente = ordenados.find(l => l.ate >= hoje) ?? null
  const virados = ordenados.filter(l => l.ate < hoje)
  const diasParaVirar = vigente ? diasEntre(hoje, vigente.ate) : null
  return { vigente, virouRecentemente: virados.length > 0, diasParaVirar }
}

export const jaPassou = (e: Pick<Evento, 'dataFim'>, hoje: string) => e.dataFim < hoje

/** Link "adicionar ao Google Agenda" (evento de dia inteiro; data final é exclusiva). */
export function linkGoogleAgenda(e: Pick<Evento, 'nome' | 'dataInicio' | 'dataFim' | 'cidade' | 'uf' | 'linkOficial' | 'status'>) {
  const fim = toDate(e.dataFim)
  fim.setDate(fim.getDate() + 1)
  const p = (n: number) => String(n).padStart(2, '0')
  const fimStr = `${fim.getFullYear()}${p(fim.getMonth() + 1)}${p(fim.getDate())}`
  const ini = e.dataInicio.replaceAll('-', '')
  const detalhes = `${e.linkOficial ? `Site oficial: ${e.linkOficial}\n` : ''}${e.status === 'confirmado' ? '' : 'Datas a confirmar no site oficial. '}Salvo pela Central Nutri.`
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.nome,
    dates: `${ini}/${fimStr}`,
    details: detalhes,
    location: `${e.cidade} - ${e.uf}`,
  })
  return `https://calendar.google.com/calendar/render?${q.toString()}`
}

/** Chave para detectar duplicatas: nome sem números/acentos + mês de início + UF. */
export function chaveDuplicata(e: Pick<Evento, 'nome' | 'dataInicio' | 'uf'>) {
  const nome = normalizar(e.nome).replace(/\b(19|20)\d{2}\b/g, '').replace(/[^a-z]+/g, ' ').trim()
  return `${nome}|${e.dataInicio.slice(0, 7)}|${e.uf}`
}

export function acharDuplicatas(lista: Evento[]) {
  const vistos = new Map<string, string>()
  const dup: [string, string][] = []
  for (const e of lista) {
    const k = chaveDuplicata(e)
    const ja = vistos.get(k)
    if (ja) dup.push([ja, e.id]); else vistos.set(k, e.id)
  }
  return dup
}

/** "Impressão digital" dos campos que importam para avisar mudanças à usuária. */
export function assinatura(e: Evento) {
  return [e.dataInicio, e.dataFim, e.status, e.valor ?? '', e.prazoInscricao ?? '', e.modalidade, e.lotes.map(l => `${l.ate}:${l.valor ?? ''}`).join(',')].join('|')
}

/** Descreve em texto o que mudou entre duas versões de um evento. */
export function descreverMudancas(antes: string, e: Evento) {
  const [di, df, st, val, prazo, mod, lotes] = antes.split('|')
  const m: string[] = []
  if (st !== e.status) m.push(`situação agora: ${STATUS[e.status].toLowerCase()}`)
  if (di !== e.dataInicio || df !== e.dataFim) m.push('datas alteradas')
  if (val !== (e.valor ?? '')) m.push('valor alterado')
  if (prazo !== (e.prazoInscricao ?? '')) m.push('prazo de inscrição alterado')
  if (mod !== e.modalidade) m.push('modalidade alterada')
  if (lotes !== e.lotes.map(l => `${l.ate}:${l.valor ?? ''}`).join(',')) m.push('lotes alterados')
  return m
}

/** Validação mínima de um registro (usada pelo script da rotina semanal). */
export function validarEvento(e: Partial<Evento>): string[] {
  const erros: string[] = []
  const iso = /^\d{4}-\d{2}-\d{2}$/
  if (!e.id) erros.push('id ausente')
  if (!e.nome) erros.push('nome ausente')
  if (!e.dataInicio || !iso.test(e.dataInicio)) erros.push('dataInicio inválida')
  if (!e.dataFim || !iso.test(e.dataFim)) erros.push('dataFim inválida')
  if (e.dataInicio && e.dataFim && e.dataFim < e.dataInicio) erros.push('dataFim antes de dataInicio')
  if (e.prazoInscricao && !iso.test(e.prazoInscricao)) erros.push('prazoInscricao inválido')
  if (!e.uf || !UFS.includes(e.uf)) erros.push('UF inválida')
  if (!e.linkOficial || !/^https:\/\//.test(e.linkOficial)) erros.push('linkOficial deve começar com https://')
  if (!e.fontes || e.fontes.length === 0) erros.push('informe ao menos uma fonte')
  if (!e.modalidade || !(e.modalidade in MODALIDADES)) erros.push('modalidade inválida')
  if (!e.tipo || !(e.tipo in TIPOS_EVENTO)) erros.push('tipo inválido')
  if (!e.status || !(e.status in STATUS)) erros.push('status inválido')
  return erros
}
