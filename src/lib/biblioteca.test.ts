import { describe, it, expect } from 'vitest'
import { BASE_ARTIGOS } from '../data/artigos'
import { CONSULTA } from '../data/consulta'
import { validarArtigo, pontuar, novidadesDaSemana, textoResumoSemanal, AREAS, type Artigo } from './biblioteca'

// Também é o validador da base: `npm run biblioteca:validar` roda este arquivo.
describe('base da biblioteca científica (artigos.json)', () => {
  it('todos os artigos são válidos', () => {
    for (const a of BASE_ARTIGOS.artigos) expect([a.id, validarArtigo(a)]).toEqual([a.id, []])
  })
  it('ids e DOIs únicos', () => {
    const ids = BASE_ARTIGOS.artigos.map(a => a.id), dois = BASE_ARTIGOS.artigos.map(a => a.doi.toLowerCase())
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(dois).size).toBe(dois.length)
  })
  it('todas as áreas têm ao menos um artigo', () => {
    for (const area of Object.keys(AREAS)) expect([area, BASE_ARTIGOS.artigos.some(a => a.area === area)]).toEqual([area, true])
  })
  it('nada é marcado como validado sem responsável', () => {
    for (const a of BASE_ARTIGOS.artigos) if (a.validacao.status === 'validado') expect(a.validacao.por).toBeTruthy()
  })
})

describe('consulta rápida', () => {
  it('todo material tem fonte, data de atualização e conteúdo', () => {
    for (const m of CONSULTA) {
      expect(m.fontes.length, m.id).toBeGreaterThan(0)
      expect(m.atualizadoEm, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(m.blocos.length, m.id).toBeGreaterThan(0)
      for (const b of m.blocos) if (b.tabela) for (const l of b.tabela.linhas) expect(l.length, `${m.id} ${b.titulo}`).toBe(b.tabela.colunas.length)
    }
  })
  it('ids únicos com prefixo cr-', () => {
    expect(new Set(CONSULTA.map(m => m.id)).size).toBe(CONSULTA.length)
    for (const m of CONSULTA) expect(m.id.startsWith('cr-')).toBe(true)
  })
})

describe('busca e resumo', () => {
  it('ignora acentos, exige todos os termos e usa sinônimos', () => {
    expect(pontuar('proteina idosos', 'Proteína em pessoas idosas', 'idosos sarcopenia')).toBeGreaterThan(0)
    expect(pontuar('proteina gestante', 'Proteína em idosos', 'sarcopenia')).toBe(0)
    expect(pontuar('sop', 'Diretriz de 2023', 'síndrome dos ovários policísticos')).toBeGreaterThan(0)
    expect(pontuar('ozempic', 'STEP 1', 'semaglutida obesidade')).toBeGreaterThan(0)
  })
  it('título pesa mais que o texto', () => {
    expect(pontuar('creatina', 'Creatina', '')).toBeGreaterThan(pontuar('creatina', 'Suplementos', 'creatina'))
  })
  it('novidades da semana e texto do resumo', () => {
    const base = BASE_ARTIGOS.artigos[0]
    const lista: Artigo[] = [{ ...base, id: 'a', adicionadoEm: '2027-01-10' }, { ...base, id: 'b', adicionadoEm: '2027-01-03' }]
    expect(novidadesDaSemana(lista, '2027-01-10').map(a => a.id)).toEqual(['a'])
    const t = textoResumoSemanal([lista[0]], '2027-01-10')
    expect(t).toContain('10/01/2027')
    expect(t).toContain('https://doi.org/')
    expect(t).toContain('aguardando validação')
  })
})
