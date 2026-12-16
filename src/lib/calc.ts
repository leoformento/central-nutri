/**
 * Funções de cálculo puras (sem UI) — testadas em calc.test.ts.
 * Todas retornam estimativas; a interpretação é responsabilidade profissional.
 */

export type Sexo = 'feminino' | 'masculino'

export const round = (n: number, d = 0) => {
  const f = 10 ** d
  return Math.round((n + Number.EPSILON) * f) / f
}

// ---------------------------------------------------------------- Energia

export type EquacaoId = 'mifflin' | 'hb-revisada' | 'hb-original' | 'fao-oms' | 'cunningham' | 'katch'

export interface EquacaoInfo {
  id: EquacaoId
  nome: string
  formula: Record<Sexo, string>
  populacao: string
  limitacoes: string
  referencia: string
  exigeMLG?: boolean
}

export const EQUACOES: EquacaoInfo[] = [
  {
    id: 'mifflin',
    nome: 'Mifflin-St Jeor (1990)',
    formula: {
      masculino: 'TMB = 10 × peso(kg) + 6,25 × altura(cm) − 5 × idade + 5',
      feminino: 'TMB = 10 × peso(kg) + 6,25 × altura(cm) − 5 × idade − 161',
    },
    populacao: 'Adultos saudáveis, com e sem excesso de peso (amostra original de 19 a 78 anos).',
    limitacoes: 'Desenvolvida em população norte-americana; pode subestimar ou superestimar em atletas, idosos muito longevos, pacientes hospitalizados e grupos étnicos diferentes da amostra original.',
    referencia: 'Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-7.',
  },
  {
    id: 'hb-revisada',
    nome: 'Harris-Benedict revisada (Roza & Shizgal, 1984)',
    formula: {
      masculino: 'TMB = 88,362 + 13,397 × peso + 4,799 × altura − 5,677 × idade',
      feminino: 'TMB = 447,593 + 9,247 × peso + 3,098 × altura − 4,330 × idade',
    },
    populacao: 'Adultos; revisão dos dados originais de Harris-Benedict.',
    limitacoes: 'Tende a superestimar o gasto em pessoas com obesidade e não foi desenvolvida para condições clínicas agudas.',
    referencia: 'Roza AM, Shizgal HM. The Harris Benedict equation reevaluated: resting energy requirements and the body cell mass. Am J Clin Nutr. 1984;40(1):168-82.',
  },
  {
    id: 'hb-original',
    nome: 'Harris-Benedict original (1918)',
    formula: {
      masculino: 'TMB = 66,473 + 13,7516 × peso + 5,0033 × altura − 6,755 × idade',
      feminino: 'TMB = 655,0955 + 9,5634 × peso + 1,8496 × altura − 4,6756 × idade',
    },
    populacao: 'Adultos saudáveis (amostra do início do século XX).',
    limitacoes: 'Amostra antiga e pequena; tende a superestimar a TMB em populações atuais, especialmente com obesidade.',
    referencia: 'Harris JA, Benedict FG. A biometric study of basal metabolism in man. Washington: Carnegie Institution of Washington; 1919. Publication no. 279.',
  },
  {
    id: 'fao-oms',
    nome: 'FAO/OMS/UNU (1985)',
    formula: {
      masculino: 'Por faixa etária, apenas peso. Ex.: 30–60 anos: TMB = 11,6 × peso + 879',
      feminino: 'Por faixa etária, apenas peso. Ex.: 30–60 anos: TMB = 8,7 × peso + 829',
    },
    populacao: 'Crianças a partir de 3 anos, adolescentes e adultos, por faixa etária.',
    limitacoes: 'Não considera estatura; estudos indicam superestimação em algumas populações tropicais, inclusive brasileiras.',
    referencia: 'FAO/WHO/UNU. Energy and protein requirements. Report of a Joint FAO/WHO/UNU Expert Consultation. WHO Technical Report Series 724. Geneva: WHO; 1985.',
  },
  {
    id: 'cunningham',
    nome: 'Cunningham (1980) — requer massa livre de gordura',
    formula: { masculino: 'TMB = 500 + 22 × MLG(kg)', feminino: 'TMB = 500 + 22 × MLG(kg)' },
    populacao: 'Adultos com estimativa confiável de massa livre de gordura; frequentemente usada em pessoas fisicamente ativas.',
    limitacoes: 'A precisão depende diretamente do método usado para estimar a MLG.',
    referencia: 'Cunningham JJ. A reanalysis of the factors influencing basal metabolic rate in normal adults. Am J Clin Nutr. 1980;33(11):2372-4.',
    exigeMLG: true,
  },
  {
    id: 'katch',
    nome: 'Katch-McArdle — requer massa livre de gordura',
    formula: { masculino: 'TMB = 370 + 21,6 × MLG(kg)', feminino: 'TMB = 370 + 21,6 × MLG(kg)' },
    populacao: 'Adultos com estimativa de MLG.',
    limitacoes: 'Mesma dependência da qualidade da estimativa de composição corporal.',
    referencia: 'McArdle WD, Katch FI, Katch VL. Exercise Physiology: Nutrition, Energy, and Human Performance. Philadelphia: Lippincott Williams & Wilkins (edições diversas).',
    exigeMLG: true,
  },
]

export interface EntradaEnergia {
  sexo: Sexo
  idade: number
  peso: number
  altura: number
  mlg?: number
}

/** Coeficientes FAO/OMS/UNU (1985), kcal/dia, por faixa etária: TMB = a × peso + b */
export const TABELA_FAO: Record<Sexo, [number, [number, number]][]> = {
  masculino: [[3, [60.9, -54]], [10, [22.7, 495]], [18, [17.5, 651]], [30, [15.3, 679]], [60, [11.6, 879]], [Infinity, [13.5, 487]]],
  feminino: [[3, [61.0, -51]], [10, [22.5, 499]], [18, [12.2, 746]], [30, [14.7, 496]], [60, [8.7, 829]], [Infinity, [10.5, 596]]],
}

export function coefFAO(sexo: Sexo, idade: number): [number, number] {
  const tabela = TABELA_FAO[sexo]
  for (const [lim, c] of tabela) if (idade < lim) return c
  return tabela[tabela.length - 1][1]
}

export function tmb(eq: EquacaoId, e: EntradaEnergia): number {
  const { sexo, idade, peso, altura } = e
  const masc = sexo === 'masculino'
  switch (eq) {
    case 'mifflin':
      return 10 * peso + 6.25 * altura - 5 * idade + (masc ? 5 : -161)
    case 'hb-revisada':
      return masc
        ? 88.362 + 13.397 * peso + 4.799 * altura - 5.677 * idade
        : 447.593 + 9.247 * peso + 3.098 * altura - 4.33 * idade
    case 'hb-original':
      return masc
        ? 66.473 + 13.7516 * peso + 5.0033 * altura - 6.755 * idade
        : 655.0955 + 9.5634 * peso + 1.8496 * altura - 4.6756 * idade
    case 'fao-oms': {
      const [a, b] = coefFAO(sexo, idade)
      return a * peso + b
    }
    case 'cunningham':
      return 500 + 22 * (e.mlg ?? NaN)
    case 'katch':
      return 370 + 21.6 * (e.mlg ?? NaN)
  }
}

export const NIVEIS_ATIVIDADE = [
  { id: 'sedentario', nome: 'Sedentário', fator: 1.2, desc: 'Pouca ou nenhuma atividade física planejada' },
  { id: 'leve', nome: 'Levemente ativo', fator: 1.375, desc: 'Exercício leve 1–3 dias/semana' },
  { id: 'moderado', nome: 'Moderadamente ativo', fator: 1.55, desc: 'Exercício moderado 3–5 dias/semana' },
  { id: 'intenso', nome: 'Muito ativo', fator: 1.725, desc: 'Exercício intenso 6–7 dias/semana' },
  { id: 'extremo', nome: 'Extremamente ativo', fator: 1.9, desc: 'Treinos diários intensos ou trabalho físico pesado' },
] as const

export function get(tmbVal: number, fator: number) {
  return tmbVal * fator
}

// ---------------------------------------------------------------- Macros

export const KCAL = { proteina: 4, carboidrato: 4, lipidio: 9 } as const
export type Macro = keyof typeof KCAL

export interface ResultadoMacro {
  gramas: Record<Macro, number>
  kcal: Record<Macro, number>
  pct: Record<Macro, number>
  gkg: Record<Macro, number>
  totalKcal: number
}

const MACROS: Macro[] = ['proteina', 'carboidrato', 'lipidio']

export function macrosPorPercentual(kcal: number, peso: number, pct: Record<Macro, number>): ResultadoMacro {
  const gramas = {} as Record<Macro, number>
  for (const m of MACROS) gramas[m] = (kcal * pct[m]) / 100 / KCAL[m]
  return macrosPorGramas(gramas, peso)
}

export function macrosPorGramas(gramas: Record<Macro, number>, peso: number): ResultadoMacro {
  const kcal = {} as Record<Macro, number>
  let totalKcal = 0
  for (const m of MACROS) {
    kcal[m] = gramas[m] * KCAL[m]
    totalKcal += kcal[m]
  }
  const pct = {} as Record<Macro, number>
  const gkg = {} as Record<Macro, number>
  for (const m of MACROS) {
    pct[m] = totalKcal > 0 ? (kcal[m] / totalKcal) * 100 : 0
    gkg[m] = peso > 0 ? gramas[m] / peso : 0
  }
  return { gramas: { ...gramas }, kcal, pct, gkg, totalKcal }
}

export function macrosPorGkg(gkg: Record<Macro, number>, peso: number): ResultadoMacro {
  const gramas = {} as Record<Macro, number>
  for (const m of MACROS) gramas[m] = gkg[m] * peso
  return macrosPorGramas(gramas, peso)
}

// ---------------------------------------------------------------- IMC

export function imc(peso: number, alturaCm: number) {
  const m = alturaCm / 100
  return peso / (m * m)
}

export type PopulacaoIMC = 'adulto' | 'idoso'

export function classificarIMC(v: number, pop: PopulacaoIMC): { faixa: string; tom: 'ok' | 'atencao' | 'alerta' } {
  if (pop === 'idoso') {
    // Lipschitz (1994), adotado pelo SISVAN/Ministério da Saúde para pessoas idosas
    if (v <= 22) return { faixa: 'Baixo peso (≤ 22 kg/m²)', tom: 'atencao' }
    if (v < 27) return { faixa: 'Eutrofia (> 22 e < 27 kg/m²)', tom: 'ok' }
    return { faixa: 'Sobrepeso (≥ 27 kg/m²)', tom: 'atencao' }
  }
  // OMS (2000) — adultos de 20 a 59 anos
  if (v < 16) return { faixa: 'Magreza grau III (< 16,0)', tom: 'alerta' }
  if (v < 17) return { faixa: 'Magreza grau II (16,0–16,9)', tom: 'alerta' }
  if (v < 18.5) return { faixa: 'Magreza grau I (17,0–18,4)', tom: 'atencao' }
  if (v < 25) return { faixa: 'Eutrofia (18,5–24,9)', tom: 'ok' }
  if (v < 30) return { faixa: 'Sobrepeso / pré-obesidade (25,0–29,9)', tom: 'atencao' }
  if (v < 35) return { faixa: 'Obesidade grau I (30,0–34,9)', tom: 'alerta' }
  if (v < 40) return { faixa: 'Obesidade grau II (35,0–39,9)', tom: 'alerta' }
  return { faixa: 'Obesidade grau III (≥ 40,0)', tom: 'alerta' }
}

// ---------------------------------------------------------------- Composição corporal

/** Jackson & Pollock 3 dobras → densidade corporal */
export function densidadeJP3(sexo: Sexo, somaDobras: number, idade: number) {
  const s = somaDobras
  return sexo === 'masculino'
    ? 1.10938 - 0.0008267 * s + 0.0000016 * s * s - 0.0002574 * idade
    : 1.0994921 - 0.0009929 * s + 0.0000023 * s * s - 0.0001392 * idade
}

/** Siri (1961): %G = (4,95 / D − 4,50) × 100 */
export function siri(densidade: number) {
  return (4.95 / densidade - 4.5) * 100
}

export function rce(cintura: number, alturaCm: number) {
  return cintura / alturaCm
}
export function rcq(cintura: number, quadril: number) {
  return cintura / quadril
}

// ---------------------------------------------------------------- Precificação

export interface EntradaPreco {
  remuneracao: number
  custosFixos: number
  consultas: number
  deducoesPct: number
}

export function precificar(e: EntradaPreco) {
  const ded = e.deducoesPct / 100
  if (ded >= 1 || e.consultas <= 0) return null
  const faturamento = (e.remuneracao + e.custosFixos) / (1 - ded)
  const preco = faturamento / e.consultas
  const deducoes = faturamento * ded
  return { faturamento, preco, deducoes }
}

// ---------------------------------------------------------------- Conversão de medidas

/** Volumes de referência (mL). Xícara métrica brasileira padronizada em 240 mL. */
export const VOLUMES: Record<string, { nome: string; ml: number }> = {
  ml: { nome: 'Mililitro (mL)', ml: 1 },
  l: { nome: 'Litro (L)', ml: 1000 },
  xicara: { nome: 'Xícara (240 mL)', ml: 240 },
  colherSopa: { nome: 'Colher de sopa (15 mL)', ml: 15 },
  colherSobremesa: { nome: 'Colher de sobremesa (10 mL)', ml: 10 },
  colherCha: { nome: 'Colher de chá (5 mL)', ml: 5 },
  copoAmericano: { nome: 'Copo americano (190 mL)', ml: 190 },
}
export const MASSAS: Record<string, { nome: string; g: number }> = {
  g: { nome: 'Grama (g)', g: 1 },
  kg: { nome: 'Quilograma (kg)', g: 1000 },
  mg: { nome: 'Miligrama (mg)', g: 0.001 },
}

export function converter(valor: number, de: string, para: string, densidade: number): number | null {
  const deVol = VOLUMES[de], deMas = MASSAS[de], paraVol = VOLUMES[para], paraMas = MASSAS[para]
  if (!(deVol || deMas) || !(paraVol || paraMas)) return null
  let gramas: number
  if (deMas) gramas = valor * deMas.g
  else {
    const ml = valor * deVol.ml
    if (paraVol) return ml / paraVol.ml
    if (!(densidade > 0)) return null
    gramas = ml * densidade
  }
  if (paraMas) return gramas / paraMas.g
  if (!(densidade > 0)) return null
  return gramas / densidade / paraVol.ml
}
