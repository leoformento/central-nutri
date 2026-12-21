import { describe, it, expect } from 'vitest'
import { BASE_EVENTOS } from '../data/eventos'
import { situacaoPrazo, loteAtual, linkGoogleAgenda, acharDuplicatas, validarEvento, assinatura, descreverMudancas, type Evento } from './eventos'

const base: Evento = {
  id: 'x', nome: 'Congresso Teste 2027', tipo: 'congresso', areas: ['Clínica'], dataInicio: '2027-05-06', dataFim: '2027-05-08',
  cidade: 'São Paulo', uf: 'SP', modalidade: 'presencial', valor: null, lotes: [], prazoInscricao: null,
  linkOficial: 'https://exemplo.org/', status: 'a-confirmar', origem: 'site-oficial', fontes: [{ titulo: 'x', url: 'https://exemplo.org/' }], verificadoEm: '2026-12-21',
}

// Também é o validador da base: `npm run eventos:validar` roda este arquivo.
describe('base de eventos (eventos.json)', () => {
  it('todos os registros são válidos', () => {
    for (const e of BASE_EVENTOS.eventos) expect([e.id, validarEvento(e)]).toEqual([e.id, []])
  })
  it('ids únicos e sem duplicatas', () => {
    const ids = BASE_EVENTOS.eventos.map(e => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(acharDuplicatas(BASE_EVENTOS.eventos)).toEqual([])
  })
})

describe('regras do calendário de eventos', () => {
  it('situação do prazo de inscrição', () => {
    expect(situacaoPrazo(base, '2027-01-01')).toEqual({ tipo: 'sem-prazo' })
    const e = { ...base, prazoInscricao: '2027-07-05' }
    expect(situacaoPrazo(e, '2027-07-06')).toEqual({ tipo: 'encerrado' })
    expect(situacaoPrazo(e, '2027-07-05')).toEqual({ tipo: 'hoje' })
    expect(situacaoPrazo(e, '2027-06-28')).toEqual({ tipo: 'aberto', dias: 7, urgente: true })
    expect(situacaoPrazo(e, '2027-06-01')).toEqual({ tipo: 'aberto', dias: 34, urgente: false })
  })
  it('lote vigente e virada de lote', () => {
    const e = { ...base, lotes: [{ nome: '2º lote', ate: '2027-03-31', valor: 500 }, { nome: '1º lote', ate: '2027-01-31', valor: 400 }] }
    expect(loteAtual(e, '2027-01-10').vigente?.nome).toBe('1º lote')
    expect(loteAtual(e, '2027-02-01')).toMatchObject({ vigente: { nome: '2º lote' }, virouRecentemente: true, diasParaVirar: 58 })
    expect(loteAtual(e, '2027-04-01').vigente).toBeNull()
  })
  it('link do Google Agenda usa dia inteiro com data final exclusiva', () => {
    const u = new URL(linkGoogleAgenda({ ...base, dataFim: '2027-05-31', dataInicio: '2027-05-30' }))
    expect(u.hostname).toBe('calendar.google.com')
    expect(u.searchParams.get('dates')).toBe('20270530/20270601')
    expect(u.searchParams.get('location')).toBe('São Paulo - SP')
  })
  it('detecta duplicatas com nome parecido e mesmo mês/UF', () => {
    const b = { ...base, id: 'y', nome: 'Congresso  teste' }
    expect(acharDuplicatas([base, b])).toEqual([['x', 'y']])
    expect(acharDuplicatas([base, { ...b, uf: 'RJ' }])).toEqual([])
  })
  it('validação aponta campos inválidos', () => {
    expect(validarEvento({ ...base, uf: 'XX', linkOficial: 'http://a', dataFim: '2027-05-01' })).toEqual(['dataFim antes de dataInicio', 'UF inválida', 'linkOficial deve começar com https://'])
  })
  it('descreve mudanças entre versões', () => {
    const antes = assinatura(base)
    expect(descreverMudancas(antes, { ...base, status: 'cancelado', valor: 'R$ 500' })).toEqual(['situação agora: cancelado', 'valor alterado'])
  })
})
