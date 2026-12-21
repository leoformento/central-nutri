// Biblioteca científica e técnica — tipos e regras puras (busca, validação, resumo semanal).
import { normalizar } from './format'

export type AreaId =
  | 'clinica' | 'esportiva' | 'comportamento' | 'mulher' | 'materno-infantil'
  | 'intestinal' | 'envelhecimento' | 'emagrecimento' | 'saude-publica'

export const AREAS: Record<AreaId, string> = {
  clinica: 'Nutrição clínica',
  esportiva: 'Nutrição esportiva',
  comportamento: 'Comportamento alimentar',
  mulher: 'Saúde da mulher',
  'materno-infantil': 'Nutrição materno-infantil',
  intestinal: 'Saúde intestinal',
  envelhecimento: 'Nutrição e envelhecimento',
  emagrecimento: 'Emagrecimento e metabolismo',
  'saude-publica': 'Saúde pública',
}

/** Desenho do estudo, em ordem aproximada da hierarquia de evidência. */
export type Desenho = 'diretriz' | 'umbrella' | 'rs-ma' | 'ecr' | 'coorte' | 'transversal' | 'modelagem' | 'preprint'
export const DESENHOS: Record<Desenho, { rotulo: string; nivel: string; explicacao: string }> = {
  diretriz: { rotulo: 'Diretriz / consenso', nivel: 'Síntese de especialistas', explicacao: 'Recomendações de sociedades ou grupos de especialistas. A força de cada recomendação depende da evidência que a apoia.' },
  umbrella: { rotulo: 'Revisão guarda-chuva', nivel: 'Síntese de revisões', explicacao: 'Reúne várias revisões sistemáticas. Herda as limitações dos estudos originais.' },
  'rs-ma': { rotulo: 'Revisão sistemática com metanálise', nivel: 'Alto (depende dos estudos incluídos)', explicacao: 'Combina estatisticamente estudos selecionados de forma sistemática.' },
  ecr: { rotulo: 'Ensaio clínico randomizado', nivel: 'Alto para causa e efeito', explicacao: 'Sorteia os participantes entre os grupos, o que reduz vieses de confusão.' },
  coorte: { rotulo: 'Estudo de coorte', nivel: 'Moderado (associação)', explicacao: 'Acompanha pessoas ao longo do tempo. Mostra associação, não prova causa.' },
  transversal: { rotulo: 'Estudo transversal', nivel: 'Baixo (associação)', explicacao: 'Avalia exposição e desfecho no mesmo momento.' },
  modelagem: { rotulo: 'Estudo de carga de doença (modelagem)', nivel: 'Estimativa populacional', explicacao: 'Estima impacto populacional combinando dados de várias fontes.' },
  preprint: { rotulo: 'Preprint', nivel: 'Ainda não revisado por pares', explicacao: 'Versão divulgada antes da revisão por pares. Pode mudar ou não ser publicada.' },
}

export type Situacao = 'publicado' | 'online-first' | 'preprint'
export const SITUACOES: Record<Situacao, string> = {
  publicado: 'Publicado',
  'online-first': 'Publicação antecipada (online first)',
  preprint: 'Preprint — sem revisão por pares',
}

export interface Validacao { status: 'rascunho' | 'validado'; por: string | null; em: string | null }

export interface Artigo {
  id: string
  tituloOriginal: string
  tituloPT: string
  autores: string
  revista: string
  /** AAAA-MM */
  publicadoEm: string
  citacao: string
  doi: string
  area: AreaId
  desenho: Desenho
  situacao: Situacao
  resumo: string
  achados: string[]
  limitacoes: string[]
  aplicacoes: string[]
  tags: string[]
  validacao: Validacao
  adicionadoEm: string
  verificadoEm: string
}

export interface BaseArtigos { versao: number; atualizadoEm: string; metodo: string; artigos: Artigo[] }

export const linkDoi = (doi: string) => `https://doi.org/${doi}`

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const fmtMesAno = (ym: string) => { const [a, m] = ym.split('-').map(Number); return m ? `${MESES[m - 1]}/${a}` : String(a) }

/** Sinônimos e abreviações comuns na rotina: a busca expande cada termo. */
const SINONIMOS: Record<string, string[]> = {
  'vit': ['vitamina'],
  'b12': ['cobalamina', 'vitamina b12'],
  'hipertrofia': ['massa muscular', 'treino resistido'],
  'emagrecimento': ['perda de peso', 'obesidade'],
  'obesidade': ['perda de peso', 'emagrecimento'],
  'dm2': ['diabetes'],
  'diabetes': ['dm2', 'glicemia'],
  'sop': ['ovarios policisticos'],
  'microbiota': ['intestino', 'intestinal', 'microbioma'],
  'intestino': ['microbiota', 'intestinal'],
  'idoso': ['idosos', 'envelhecimento', 'sarcopenia'],
  'idosos': ['envelhecimento', 'sarcopenia'],
  'gestante': ['gestacao', 'gravidez', 'materno'],
  'gestacao': ['gestante', 'gravidez'],
  'bebe': ['lactente', 'introducao alimentar', 'infantil'],
  'amamentacao': ['aleitamento'],
  'aleitamento': ['amamentacao'],
  'ultraprocessado': ['ultraprocessados', 'nova'],
  'ultraprocessados': ['nova'],
  'atleta': ['esportiva', 'esporte'],
  'suplemento': ['suplementacao', 'suplementos'],
  'suplementos': ['suplementacao', 'suplemento'],
  'remedio': ['medicamento', 'medicamentos'],
  'medicamento': ['farmaco', 'medicamentos', 'interacao'],
  'tabela': ['composicao'],
  'imc': ['indice de massa corporal', 'antropometria'],
  'dri': ['dris', 'recomendacoes', 'rda'],
  'dris': ['dri', 'rda', 'ear'],
  'cfn': ['conselho federal', 'resolucao', 'legislacao'],
  'whey': ['proteina'],
  'glp-1': ['semaglutida'],
  'ozempic': ['semaglutida'],
}

/**
 * Busca por palavras-chave: sem acento, cada termo precisa aparecer (ou um sinônimo).
 * Retorna uma pontuação (0 = não corresponde); o título vale mais que o texto.
 */
export function pontuar(consulta: string, titulo: string, texto: string) {
  const termos = normalizar(consulta).split(/\s+/).filter(t => t.length > 1)
  if (!termos.length) return 1
  const t = normalizar(titulo), x = normalizar(texto)
  let pontos = 0
  for (const termo of termos) {
    const variantes = [termo, ...(SINONIMOS[termo] ?? [])]
    if (variantes.some(v => t.includes(v))) pontos += 3
    else if (variantes.some(v => x.includes(v))) pontos += 1
    else return 0
  }
  return pontos
}

export const textoArtigo = (a: Artigo) =>
  [a.tituloOriginal, a.autores, a.revista, a.resumo, ...a.achados, ...a.aplicacoes, ...a.tags, AREAS[a.area], DESENHOS[a.desenho].rotulo].join(' ')

/** Artigos adicionados nos 7 dias que terminam na data informada. */
export function novidadesDaSemana(artigos: Artigo[], ate: string) {
  const fim = new Date(ate + 'T12:00:00')
  const ini = new Date(fim); ini.setDate(ini.getDate() - 6)
  const iniISO = `${ini.getFullYear()}-${String(ini.getMonth() + 1).padStart(2, '0')}-${String(ini.getDate()).padStart(2, '0')}`
  return artigos.filter(a => a.adicionadoEm >= iniISO && a.adicionadoEm <= ate)
}

/** Texto do resumo semanal, pronto para copiar (e-mail, WhatsApp, newsletter). */
export function textoResumoSemanal(artigos: Artigo[], ate: string) {
  const porArea = new Map<AreaId, Artigo[]>()
  for (const a of artigos) porArea.set(a.area, [...(porArea.get(a.area) ?? []), a])
  const linhas = [`Central Nutri — novidades científicas até ${ate.split('-').reverse().join('/')}`, '']
  for (const [area, lista] of porArea) {
    linhas.push(AREAS[area].toUpperCase())
    for (const a of lista) {
      linhas.push(`• ${a.tituloPT} (${a.revista}, ${fmtMesAno(a.publicadoEm)})`)
      if (a.achados[0]) linhas.push(`  ${a.achados[0]}`)
      linhas.push(`  ${linkDoi(a.doi)}${a.validacao.status === 'rascunho' ? ' — resumo aguardando validação' : ''}`)
    }
    linhas.push('')
  }
  linhas.push('Material educativo. Não substitui a leitura do artigo original nem a avaliação profissional.')
  return linhas.join('\n')
}

/** Validação mínima de um artigo (usada nos testes e pela rotina de atualização). */
export function validarArtigo(a: Partial<Artigo>): string[] {
  const e: string[] = []
  if (!a.id) e.push('id ausente')
  if (!a.tituloOriginal) e.push('título original ausente')
  if (!a.tituloPT) e.push('título traduzido ausente')
  if (!a.revista) e.push('revista ausente')
  if (!a.publicadoEm || !/^\d{4}-\d{2}$/.test(a.publicadoEm)) e.push('publicadoEm deve ser AAAA-MM')
  if (!a.doi || !/^10\.\d{4,9}\/\S+$/.test(a.doi)) e.push('DOI inválido')
  if (!a.area || !(a.area in AREAS)) e.push('área inválida')
  if (!a.desenho || !(a.desenho in DESENHOS)) e.push('desenho inválido')
  if (!a.situacao || !(a.situacao in SITUACOES)) e.push('situação inválida')
  if (a.situacao === 'preprint' && a.desenho !== 'preprint') e.push('preprint deve usar desenho "preprint"')
  if (!a.resumo) e.push('resumo ausente')
  if (!a.achados?.length) e.push('informe os principais achados')
  if (!a.limitacoes?.length) e.push('informe as limitações')
  if (!a.validacao || (a.validacao.status === 'validado' && (!a.validacao.por || !a.validacao.em))) e.push('validação sem responsável ou data')
  return e
}
