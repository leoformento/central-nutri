import { CONTEUDOS } from './clinica'
import { EXAMES } from './exames'
import { TRILHAS, TODAS_AULAS } from './academy'
import { CASOS } from './casos'
import { ROTEIROS } from './modelos'
import { EVENTOS } from './eventos'
import { ARTIGOS } from './artigos'
import { CONSULTA } from './consulta'
import { AREAS } from '../lib/biblioteca'
import type { ItemCatalogo, TipoItem, ViewId } from './types'

export const CALCULADORAS = [
  { id: 'calc-energia', titulo: 'Gasto energético', resumo: 'TMB e GET por Mifflin-St Jeor, Harris-Benedict, FAO/OMS, Cunningham e Katch-McArdle.' },
  { id: 'calc-macros', titulo: 'Macronutrientes', resumo: 'Distribuição por percentual, gramas ou g/kg, com atualização automática.' },
  { id: 'calc-comparar', titulo: 'Comparar distribuições', resumo: 'Teste e compare até três estratégias de macronutrientes lado a lado.' },
  { id: 'calc-imc', titulo: 'IMC', resumo: 'Índice de massa corporal com classificação para adultos ou pessoas idosas.' },
  { id: 'calc-composicao', titulo: 'Composição corporal', resumo: 'Jackson & Pollock 3 dobras + Siri, relação cintura-estatura e cintura-quadril.' },
  { id: 'calc-conversao', titulo: 'Conversão de medidas', resumo: 'Gramas, mililitros, xícaras e colheres, com densidade por alimento.' },
] as const

export const FERRAMENTAS = [
  { id: 'fer-precificacao', titulo: 'Precificação de consultas', resumo: 'Calcule faturamento necessário e preço médio por consulta.', view: 'carreira' as ViewId, param: 'precificacao' },
  { id: 'fer-financas', titulo: 'Planejamento financeiro', resumo: 'Receitas, despesas, meta mensal e lucro estimado.', view: 'carreira' as ViewId, param: 'financas' },
  { id: 'fer-metas', titulo: 'Metas e tarefas profissionais', resumo: 'Organize objetivos e acompanhe resultados.', view: 'carreira' as ViewId, param: 'metas' },
  { id: 'fer-interpretar', titulo: 'Interpretar resultados de exames', resumo: 'Digite o resultado e veja se está baixo, normal ou alto: ferritina, B12, vitamina D, ferro, vitaminas A, E e C, TGO, TGP, creatinina, TSH, T3 e T4 livres.', view: 'clinica' as ViewId, param: 'interpretar' },
  { id: 'fer-agenda', titulo: 'Agenda de atendimentos', resumo: 'Calendário por dia e hora para anotar atendimentos e compromissos, com cores.', view: 'consultorio' as ViewId, param: 'agenda' },
  { id: 'fer-checklist-dia', titulo: 'Checklist do dia', resumo: 'Lista de tarefas antes da consulta, separada por dia.', view: 'consultorio' as ViewId, param: 'checklist' },
  { id: 'fer-calendario', titulo: 'Calendário editorial', resumo: 'Planeje publicações por mês ou semana.', view: 'studio' as ViewId, param: 'calendario' },
  { id: 'fer-ideias', titulo: 'Banco de ideias', resumo: 'Ideias de conteúdo por formato e objetivo.', view: 'studio' as ViewId, param: 'ideias' },
  { id: 'fer-templates', titulo: 'Links de templates', resumo: 'Organize seus links de templates do Canva.', view: 'studio' as ViewId, param: 'templates' },
]

export const ROTULO_TIPO: Record<TipoItem, string> = {
  conteudo: 'Conteúdos',
  exame: 'Exames',
  calculadora: 'Calculadoras',
  trilha: 'Trilhas',
  aula: 'Aulas',
  caso: 'Casos clínicos',
  modelo: 'Modelos',
  checklist: 'Checklists',
  ferramenta: 'Ferramentas',
  material: 'Materiais',
  evento: 'Eventos',
  artigo: 'Artigos científicos',
  consulta: 'Consulta rápida',
}

export const CATALOGO: ItemCatalogo[] = [
  ...CALCULADORAS.map(c => ({ id: c.id, tipo: 'calculadora' as const, titulo: c.titulo, resumo: c.resumo, categoria: 'Calculadoras', view: 'calculadoras' as ViewId, param: c.id })),
  ...FERRAMENTAS.map(f => ({ id: f.id, tipo: 'ferramenta' as const, titulo: f.titulo, resumo: f.resumo, categoria: ({ carreira: 'Minha Carreira', studio: 'Studio Criativo', clinica: 'Central Clínica', consultorio: 'Meu Consultório' } as Record<string, string>)[f.view] ?? 'Ferramentas', view: f.view, param: f.param })),
  ...CONTEUDOS.map(c => ({ id: c.id, tipo: 'conteudo' as const, titulo: c.titulo, resumo: c.resumo + ' ' + c.tags.join(' '), categoria: c.categoria, view: 'clinica' as ViewId, param: c.id })),
  ...EXAMES.map(e => ({ id: 'ex-' + e.id, tipo: 'exame' as const, titulo: e.nome + (e.sigla ? ` (${e.sigla})` : ''), resumo: e.avalia + ' ' + [...e.nutrientes, ...e.patologias].join(' '), categoria: 'Exames laboratoriais', view: 'clinica' as ViewId, param: 'ex-' + e.id })),
  ...TRILHAS.map(t => ({ id: 'tr-' + t.id, tipo: 'trilha' as const, titulo: t.titulo, resumo: t.descricao, categoria: 'Nutri Academy', view: 'academy' as ViewId, param: 'tr-' + t.id })),
  ...TODAS_AULAS.map(au => ({ id: 'au-' + au.id, tipo: 'aula' as const, titulo: au.titulo, resumo: au.resumo, categoria: au.trilha, view: 'academy' as ViewId, param: 'au-' + au.id })),
  ...CASOS.map(c => ({ id: c.id, tipo: 'caso' as const, titulo: c.titulo, resumo: `${c.area} · ${c.nivel}. ${c.objetivo}`, categoria: 'Casos clínicos', view: 'academy' as ViewId, param: c.id })),
  ...ARTIGOS.map(a => ({ id: 'art-' + a.id, tipo: 'artigo' as const, titulo: a.tituloPT, resumo: `${a.revista} · ${a.tituloOriginal} · ${a.tags.join(' ')}`, categoria: AREAS[a.area], view: 'biblioteca' as ViewId, param: 'art-' + a.id })),
  ...CONSULTA.map(m => ({ id: m.id, tipo: 'consulta' as const, titulo: m.titulo, resumo: m.resumo + ' ' + m.tags.join(' '), categoria: m.categoria, view: 'biblioteca' as ViewId, param: m.id })),
  ...EVENTOS.map(e => ({ id: 'ev-' + e.id, tipo: 'evento' as const, titulo: e.nome, resumo: `${e.cidade}/${e.uf} · ${e.areas.join(', ')} · ${e.dataInicio.split('-').reverse().join('/')}`, categoria: 'Eventos da Nutrição', view: 'eventos' as ViewId, param: 'ev-' + e.id })),
  ...ROTEIROS.map(m => ({ id: m.id, tipo: 'material' as const, titulo: m.titulo, resumo: m.descricao, categoria: 'Studio Criativo', view: 'studio' as ViewId, param: m.id })),
]

export const porId = new Map(CATALOGO.map(i => [i.id, i]))
