import type { Sexo } from '../lib/calc'

/**
 * Faixas do interpretador de exames da Central Clínica.
 *
 * Fonte: planilha "Exames Bioquímicos e Referências 2025 — Exames Ideais"
 * (aba "Significado do Resultado"), enviada pela equipe em 23/12/2026.
 * São valores ideais ou funcionais, mais restritos que os intervalos de
 * muitos laboratórios. Faixas "abertas" (ex.: "< 100") usam 0 ou Infinity.
 */
export interface Faixa {
  id: string
  nome: string
  grupo: Grupo
  unidade: string
  min: number
  max: number
  porSexo?: Record<Sexo, [number, number]>
  /** Texto da referência como está na planilha, quando há mais de uma faixa. */
  detalhe?: string
}

export const GRUPOS = [
  'Hemograma',
  'Glicêmico',
  'Lipídico',
  'Tireoide',
  'Hepático',
  'Renal',
  'Inflamatório',
  'Nutricional',
  'Hormonal',
] as const
export type Grupo = (typeof GRUPOS)[number]

const I = Infinity
const sx = (f: [number, number], m: [number, number]) => ({ min: Math.min(f[0], m[0]), max: Math.max(f[1], m[1]), porSexo: { feminino: f, masculino: m } })

export const FAIXAS_PADRAO: Faixa[] = [
  // Hemograma — série vermelha
  { id: 'hemacias', nome: 'Hemácias', grupo: 'Hemograma', unidade: 'milhões/µL', ...sx([4.4, 4.9], [4.7, 5.3]) },
  { id: 'hemoglobina', nome: 'Hemoglobina', grupo: 'Hemograma', unidade: 'g/dL', ...sx([13.5, 14.5], [14, 15.5]) },
  { id: 'hematocrito', nome: 'Hematócrito', grupo: 'Hemograma', unidade: '%', ...sx([38, 43], [41, 46]) },
  { id: 'vcm', nome: 'VCM', grupo: 'Hemograma', unidade: 'fL', min: 80, max: 100 },
  { id: 'hcm', nome: 'HCM', grupo: 'Hemograma', unidade: 'pg', min: 26.5, max: 30 },
  { id: 'chcm', nome: 'CHCM', grupo: 'Hemograma', unidade: 'g/dL', min: 32.5, max: 34.5 },
  { id: 'rdw', nome: 'RDW', grupo: 'Hemograma', unidade: '%', min: 12, max: 13.5 },
  // Hemograma — série branca e plaquetas
  { id: 'leucocitos', nome: 'Leucócitos', grupo: 'Hemograma', unidade: '/mm³', min: 5000, max: 7500 },
  { id: 'neutrofilos', nome: 'Neutrófilos', grupo: 'Hemograma', unidade: '%', min: 55, max: 65 },
  { id: 'eosinofilos', nome: 'Eosinófilos', grupo: 'Hemograma', unidade: '%', min: 1, max: 3 },
  { id: 'basofilos', nome: 'Basófilos', grupo: 'Hemograma', unidade: '%', min: 0, max: 1 },
  { id: 'linfocitos', nome: 'Linfócitos', grupo: 'Hemograma', unidade: '%', min: 25, max: 35 },
  { id: 'monocitos', nome: 'Monócitos', grupo: 'Hemograma', unidade: '%', min: 4, max: 7 },
  { id: 'plaquetas', nome: 'Plaquetas', grupo: 'Hemograma', unidade: '/mm³', min: 200000, max: 300000 },

  // Glicêmico
  { id: 'glicemia', nome: 'Glicemia de jejum', grupo: 'Glicêmico', unidade: 'mg/dL', min: 75, max: 89, detalhe: 'Ideal: 75–85 · Aceitável: 85–89 · Alterado (disfunção inicial): 90–99 · Pré-diabetes: 100–125 · Diabetes: ≥ 126 · Hipoglicemia: ≤ 70 mg/dL' },
  { id: 'hba1c', nome: 'Hemoglobina glicada (HbA1c)', grupo: 'Glicêmico', unidade: '%', min: 4.8, max: 5.2, detalhe: 'Ideal: 4,8–5,2% · Alerta metabólico: 5,3–5,5% · Pré-diabetes: 5,6–6,4% · Diabetes: ≥ 6,5% · Diabetes descontrolado: ≥ 8,0%' },
  { id: 'insulina', nome: 'Insulina de jejum', grupo: 'Glicêmico', unidade: 'µUI/mL', min: 2, max: 6 },
  { id: 'homa-ir', nome: 'HOMA-IR', grupo: 'Glicêmico', unidade: '', min: 0, max: 1.5, detalhe: 'Ideal: < 1,5 · Limítrofe (atenção): 1,5–2,2 · Alterado: > 2,2' },
  { id: 'homa-beta', nome: 'HOMA-Beta', grupo: 'Glicêmico', unidade: '%', min: 100, max: 150, detalhe: 'Ideal: 100–150% · Reduzido: < 80% · Elevado: > 150%' },

  // Lipídico
  { id: 'col-total', nome: 'Colesterol total', grupo: 'Lipídico', unidade: 'mg/dL', min: 160, max: 200 },
  { id: 'hdl', nome: 'HDL', grupo: 'Lipídico', unidade: 'mg/dL', ...sx([60, I], [55, I]) },
  { id: 'ldl', nome: 'LDL', grupo: 'Lipídico', unidade: 'mg/dL', min: 0, max: 100, detalhe: '< 100 mg/dL (de preferência 70–90 mg/dL)' },
  { id: 'vldl', nome: 'VLDL', grupo: 'Lipídico', unidade: 'mg/dL', min: 0, max: 20 },
  { id: 'triglicerides', nome: 'Triglicérides', grupo: 'Lipídico', unidade: 'mg/dL', min: 0, max: 80 },
  { id: 'lpa', nome: 'Lipoproteína (a)', grupo: 'Lipídico', unidade: 'mg/dL', min: 0, max: 30 },

  // Tireoide
  { id: 'tsh', nome: 'TSH', grupo: 'Tireoide', unidade: 'µUI/mL', min: 1, max: 2 },
  { id: 't3l', nome: 'T3 livre', grupo: 'Tireoide', unidade: 'pg/mL', min: 3.5, max: 4.2 },
  { id: 't3r', nome: 'T3 reverso', grupo: 'Tireoide', unidade: 'ng/dL', min: 0, max: 15 },
  { id: 't4l', nome: 'T4 livre', grupo: 'Tireoide', unidade: 'ng/dL', min: 1.2, max: 1.8 },
  { id: 'anti-tpo', nome: 'Anti-TPO (antitireoperoxidase)', grupo: 'Tireoide', unidade: 'UI/mL', min: 0, max: 15 },
  { id: 'anti-tg', nome: 'Anti-TG (antitireoglobulina)', grupo: 'Tireoide', unidade: 'UI/mL', min: 0, max: 10 },

  // Hepático
  { id: 'tgp', nome: 'TGP (ALT)', grupo: 'Hepático', unidade: 'U/L', min: 10, max: 25 },
  { id: 'tgo', nome: 'TGO (AST)', grupo: 'Hepático', unidade: 'U/L', min: 10, max: 25 },
  { id: 'ggt', nome: 'GGT (gama-GT)', grupo: 'Hepático', unidade: 'U/L', ...sx([10, 20], [15, 30]) },
  { id: 'fa', nome: 'Fosfatase alcalina', grupo: 'Hepático', unidade: 'U/L', min: 60, max: 95 },
  { id: 'bt', nome: 'Bilirrubina total', grupo: 'Hepático', unidade: 'mg/dL', min: 0.4, max: 1 },
  { id: 'bd', nome: 'Bilirrubina direta', grupo: 'Hepático', unidade: 'mg/dL', min: 0, max: 0.2 },
  { id: 'bi', nome: 'Bilirrubina indireta', grupo: 'Hepático', unidade: 'mg/dL', min: 0, max: 0.8 },

  // Renal
  { id: 'ureia', nome: 'Ureia', grupo: 'Renal', unidade: 'mg/dL', min: 15, max: 30 },
  { id: 'creatinina', nome: 'Creatinina', grupo: 'Renal', unidade: 'mg/dL', min: 0.8, max: 1.1 },
  { id: 'acido-urico', nome: 'Ácido úrico', grupo: 'Renal', unidade: 'mg/dL', ...sx([3.5, 5], [4, 5.5]) },
  { id: 'albumina', nome: 'Albumina', grupo: 'Renal', unidade: 'g/dL', min: 4.3, max: 5 },

  // Inflamatório
  { id: 'pcr', nome: 'Proteína C-reativa', grupo: 'Inflamatório', unidade: 'mg/L', min: 0, max: 0.5, detalhe: 'Ideal: < 0,5 · Baixa inflamação: 0,5–1,0 · Inflamação leve: 1,0–3,0 · Inflamação significativa: > 3,0 mg/L' },
  { id: 'ferritina', nome: 'Ferritina', grupo: 'Inflamatório', unidade: 'ng/mL', ...sx([60, 100], [70, 120]) },
  { id: 'vhs', nome: 'VHS', grupo: 'Inflamatório', unidade: 'mm/h', ...sx([0, 15], [0, 10]) },
  { id: 'homocisteina', nome: 'Homocisteína', grupo: 'Inflamatório', unidade: 'µmol/L', min: 5, max: 8, detalhe: 'Ideal: 5,0–8,0 · Alerta: 8,0–10,0 · Elevado: > 10,0 µmol/L' },

  // Nutricional
  { id: 'vitd', nome: 'Vitamina D (25-OH)', grupo: 'Nutricional', unidade: 'ng/mL', min: 50, max: 80, detalhe: 'Deficiência grave: < 20 · Insuficiência: 20–30 · Adequado padrão: 30–60 · Ideal: 50–80 · Potencial toxicidade: > 100 ng/mL' },
  { id: 'b12', nome: 'Vitamina B12', grupo: 'Nutricional', unidade: 'pg/mL', min: 550, max: 1000 },
  { id: 'folato', nome: 'Folato', grupo: 'Nutricional', unidade: 'ng/mL', min: 10, max: 18 },
  { id: 'vita', nome: 'Vitamina A', grupo: 'Nutricional', unidade: 'µg/dL', min: 50, max: 75 },
  { id: 'vite', nome: 'Vitamina E', grupo: 'Nutricional', unidade: 'mg/L', min: 12, max: 20 },
  { id: 'vitc', nome: 'Vitamina C', grupo: 'Nutricional', unidade: 'mg/dL', min: 1.2, max: 2 },
  { id: 'ferro', nome: 'Ferro sérico', grupo: 'Nutricional', unidade: 'µg/dL', min: 50, max: 100 },
  { id: 'transferrina', nome: 'Transferrina', grupo: 'Nutricional', unidade: 'mg/dL', min: 250, max: 300 },
  { id: 'zinco', nome: 'Zinco', grupo: 'Nutricional', unidade: 'µg/dL', min: 90, max: 120 },
  { id: 'cobre', nome: 'Cobre', grupo: 'Nutricional', unidade: 'µg/dL', min: 85, max: 105 },
  { id: 'magnesio', nome: 'Magnésio sérico', grupo: 'Nutricional', unidade: 'mg/dL', min: 2, max: 2.3 },
  { id: 'lactato', nome: 'Lactato', grupo: 'Nutricional', unidade: 'mmol/L', min: 0.5, max: 1.5 },
  { id: 'cpk', nome: 'CPK', grupo: 'Nutricional', unidade: 'U/L', ...sx([40, 100], [50, 130]) },

  // Hormonal (eixo do estresse)
  { id: 'cortisol-acordar', nome: 'Cortisol ao acordar', grupo: 'Hormonal', unidade: 'ng/mL', min: 10, max: 20 },
  { id: 'cortisol-manha', nome: 'Cortisol no meio da manhã', grupo: 'Hormonal', unidade: 'ng/mL', min: 6, max: 10 },
  { id: 'cortisol-tarde', nome: 'Cortisol à tarde (16h)', grupo: 'Hormonal', unidade: 'ng/mL', min: 3, max: 6 },
  { id: 'cortisol-noite', nome: 'Cortisol antes de dormir', grupo: 'Hormonal', unidade: 'ng/mL', min: 0, max: 1.5 },
  { id: 'acth', nome: 'ACTH', grupo: 'Hormonal', unidade: 'pg/mL', min: 20, max: 40 },
]

/** Fonte da tabela, exibida na tela. */
export const FONTE_REFERENCIAS = {
  titulo: 'Exames Bioquímicos e Referências 2025 — Exames Ideais',
  recebidaEm: '2026-12-23',
  descricao: 'Planilha de valores ideais (funcionais) enviada pela equipe. Ela parte da ideia de que os intervalos "normais" dos laboratórios são estatísticos e usa faixas mais restritas.',
  referencias: [
    'Institute for Functional Medicine (IFM). Textbook of Functional Medicine, edições 2010–2020.',
    'Bain BJ. Blood Cells: A Practical Guide. 2020.',
    'Weatherby D. Blood Chemistry and CBC Analysis.',
    'World Health Organization. Nutritional Anaemias: Tools for Effective Prevention and Control. 2017.',
    'American College of Cardiology / American Heart Association. Guidelines, 2019.',
    'National Lipid Association. Clinical Lipid Guidelines.',
    'Sociedade Brasileira de Cardiologia. Diretriz de Dislipidemias, 2022.',
    'Kharrazian D. Why Isn\'t My Brain Working? 2013.',
    'Kharrazian D. Why Do I Still Have Thyroid Symptoms? 2010.',
    'Feig DI, Kang DH, Johnson RJ. Uric acid and cardiovascular risk. N Engl J Med. 2008.',
    'NIH Office of Dietary Supplements. Calcium.',
    'Hollowell JG, et al. NHANES III. 2002.',
  ],
}
