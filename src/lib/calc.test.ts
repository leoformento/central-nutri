import { describe, it, expect } from 'vitest'
import { tmb, precificar, macrosPorPercentual, macrosPorGkg, imc, classificarIMC, densidadeJP3, siri, converter, round } from './calc'

describe('energia', () => {
  it('Mifflin feminino 30a 60kg 165cm', () => {
    expect(tmb('mifflin', { sexo: 'feminino', idade: 30, peso: 60, altura: 165 })).toBeCloseTo(600 + 1031.25 - 150 - 161, 6)
  })
  it('Mifflin masculino', () => {
    expect(tmb('mifflin', { sexo: 'masculino', idade: 40, peso: 80, altura: 180 })).toBeCloseTo(800 + 1125 - 200 + 5, 6)
  })
  it('HB revisada feminino', () => {
    expect(tmb('hb-revisada', { sexo: 'feminino', idade: 30, peso: 60, altura: 165 })).toBeCloseTo(447.593 + 554.82 + 511.17 - 129.9, 3)
  })
  it('FAO 30-60 feminino', () => {
    expect(tmb('fao-oms', { sexo: 'feminino', idade: 45, peso: 70, altura: 160 })).toBeCloseTo(8.7 * 70 + 829, 6)
  })
  it('Cunningham', () => {
    expect(tmb('cunningham', { sexo: 'feminino', idade: 30, peso: 60, altura: 165, mlg: 45 })).toBe(1490)
  })
})

describe('precificação (exemplo do briefing)', () => {
  it('R$5000 + R$800, 20 consultas, 10%', () => {
    const r = precificar({ remuneracao: 5000, custosFixos: 800, consultas: 20, deducoesPct: 10 })!
    expect(round(r.faturamento, 2)).toBe(6444.44)
    expect(round(r.preco, 2)).toBe(322.22)
  })
  it('dedução de 100% é inválida', () => {
    expect(precificar({ remuneracao: 1, custosFixos: 1, consultas: 1, deducoesPct: 100 })).toBeNull()
  })
})

describe('macros', () => {
  it('2000 kcal 20/50/30', () => {
    const r = macrosPorPercentual(2000, 60, { proteina: 20, carboidrato: 50, lipidio: 30 })
    expect(r.gramas.proteina).toBeCloseTo(100)
    expect(r.gramas.carboidrato).toBeCloseTo(250)
    expect(r.gramas.lipidio).toBeCloseTo(66.667, 2)
    expect(r.gkg.proteina).toBeCloseTo(1.6667, 3)
    expect(r.totalKcal).toBeCloseTo(2000)
  })
  it('g/kg', () => {
    const r = macrosPorGkg({ proteina: 2, carboidrato: 4, lipidio: 1 }, 50)
    expect(r.totalKcal).toBe(100 * 4 + 200 * 4 + 50 * 9)
  })
})

describe('IMC', () => {
  it('valor e classificação', () => {
    const v = imc(70, 175)
    expect(round(v, 1)).toBe(22.9)
    expect(classificarIMC(v, 'adulto').faixa).toMatch(/Eutrofia/)
    expect(classificarIMC(28, 'idoso').faixa).toMatch(/Sobrepeso/)
    expect(classificarIMC(24.9, 'adulto').faixa).toMatch(/Eutrofia/)
    expect(classificarIMC(25, 'adulto').faixa).toMatch(/Sobrepeso/)
  })
})

describe('composição corporal', () => {
  it('JP3 + Siri plausível', () => {
    const d = densidadeJP3('feminino', 60, 30)
    expect(d).toBeCloseTo(1.0994921 - 0.059574 + 0.00828 - 0.004176, 6)
    expect(siri(d)).toBeGreaterThan(20)
    expect(siri(d)).toBeLessThan(30)
  })
})

describe('conversão', () => {
  it('volume ↔ volume independe de densidade', () => {
    expect(converter(1, 'xicara', 'ml', NaN)).toBe(240)
    expect(converter(3, 'colherCha', 'colherSopa', NaN)).toBe(1)
  })
  it('volume → massa usa densidade', () => {
    expect(converter(1, 'xicara', 'g', 0.5)).toBe(120)
    expect(converter(100, 'ml', 'g', NaN)).toBeNull()
  })
  it('massa → massa', () => {
    expect(converter(2.5, 'kg', 'g', NaN)).toBe(2500)
  })
})

import { classificar, FAIXAS_PADRAO, textoFaixa, posicao } from '../pages/InterpretarExames'
describe('interpretador de exames', () => {
  it('classifica baixo/normal/alto com limites inclusivos', () => {
    const f = FAIXAS_PADRAO.find(x => x.id === 'b12')!
    expect(classificar(549, f.min, f.max)).toBe('baixo')
    expect(classificar(550, f.min, f.max)).toBe('normal')
    expect(classificar(1000, f.min, f.max)).toBe('normal')
    expect(classificar(1001, f.min, f.max)).toBe('alto')
  })
  it('usa a faixa por sexo e aceita faixas abertas', () => {
    const fer = FAIXAS_PADRAO.find(x => x.id === 'ferritina')!
    expect(fer.porSexo).toEqual({ feminino: [60, 100], masculino: [70, 120] })
    const hdl = FAIXAS_PADRAO.find(x => x.id === 'hdl')!
    expect(classificar(500, ...hdl.porSexo!.feminino)).toBe('normal')
    expect(classificar(59, ...hdl.porSexo!.feminino)).toBe('baixo')
    expect(textoFaixa(60, Infinity)).toBe('> 60')
    expect(textoFaixa(0, 100)).toBe('< 100')
    expect(posicao(80, 60, Infinity)).toBeGreaterThan(25)
  })
  it('tem ids únicos, unidades e faixas coerentes', () => {
    expect(new Set(FAIXAS_PADRAO.map(f => f.id)).size).toBe(FAIXAS_PADRAO.length)
    for (const f of FAIXAS_PADRAO) {
      expect(f.max).toBeGreaterThan(f.min)
      if (f.porSexo) for (const [a, b] of Object.values(f.porSexo)) expect(b).toBeGreaterThan(a)
    }
  })
})
