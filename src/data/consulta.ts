import type { ViewId } from './types'

/**
 * Biblioteca de consulta rápida. Todo material desta versão é RASCUNHO elaborado
 * pela equipe da plataforma com apoio de IA, a partir das fontes citadas, e
 * aguarda revisão técnica de nutricionista com registro ativo.
 */
export interface Bloco {
  titulo: string
  texto?: string[]
  tabela?: { colunas: string[]; linhas: string[][] }
}
export interface MaterialConsulta {
  id: string
  titulo: string
  categoria: string
  resumo: string
  blocos: Bloco[]
  fontes: string[]
  links?: { titulo: string; url: string }[]
  ferramenta?: { rotulo: string; view: ViewId; param?: string }
  tags: string[]
  atualizadoEm: string
}

export const AUTORIA_CONSULTA = 'Equipe Central Nutri — rascunho elaborado com apoio de IA a partir das fontes citadas. Revisão técnica pendente.'
const ATUALIZADO = '2026-12-21'

export const CATEGORIAS_CONSULTA = [
  'Exames laboratoriais', 'Recomendações e DRIs', 'Composição de alimentos', 'Fórmulas e equações',
  'Diretrizes e consensos', 'Interações nutriente-medicamento', 'Deficiências nutricionais', 'Suplementação',
  'Avaliação nutricional', 'Guias alimentares', 'Legislação e CFN', 'Antropometria',
] as const

export const CONSULTA: MaterialConsulta[] = [
  {
    id: 'cr-valores-exames',
    titulo: 'Valores de referência de exames laboratoriais',
    categoria: 'Exames laboratoriais',
    resumo: 'Faixas usadas no interpretador da Central Clínica, com o que é meta da equipe e o que é faixa usual de laboratório.',
    blocos: [
      { titulo: 'Antes de usar', texto: [
        'Valores de referência dependem do método, do laboratório, da idade, do sexo e da condição clínica. O valor que vale é o do laudo do paciente.',
        'Ferritina, vitamina B12 e vitamina D aparecem aqui como faixas-alvo definidas pela equipe da Central Nutri. Não são valores de referência laboratoriais.',
        'Nenhum valor isolado fecha diagnóstico: interprete junto da história clínica, de outros exames e da equipe médica.',
      ] },
      { titulo: 'Faixas usadas no interpretador', tabela: { colunas: ['Exame', 'Faixa', 'Unidade', 'Origem'], linhas: [
        ['Ferritina', '70 – 150', 'ng/mL', 'Faixa-alvo da equipe'],
        ['Vitamina B12', '600 – 900', 'pg/mL', 'Faixa-alvo da equipe'],
        ['Vitamina D (25-OH)', '50 – 70', 'ng/mL', 'Faixa-alvo da equipe'],
        ['Ferro sérico', '60 – 170', 'µg/dL', 'Faixa usual de laboratório'],
        ['Vitamina A (retinol)', '30 – 80', 'µg/dL', 'Faixa usual de laboratório'],
        ['Vitamina E', '5 – 20', 'mg/L', 'Faixa usual de laboratório'],
        ['Vitamina C', '0,4 – 2,0', 'mg/dL', 'Faixa usual de laboratório'],
        ['TGO (AST)', '10 – 40', 'U/L', 'Faixa usual de laboratório'],
        ['TGP (ALT)', '10 – 41', 'U/L', 'Faixa usual de laboratório'],
        ['Creatinina', 'F 0,5 – 0,9 · M 0,7 – 1,2', 'mg/dL', 'Faixa usual de laboratório'],
        ['TSH', '0,4 – 4,0', 'mUI/L', 'Faixa usual de laboratório'],
        ['T3 livre', '2,3 – 4,2', 'pg/mL', 'Faixa usual de laboratório'],
        ['T4 livre', '0,7 – 1,8', 'ng/dL', 'Faixa usual de laboratório'],
      ] } },
      { titulo: 'Vitamina D: posição das sociedades brasileiras', texto: [
        'O posicionamento conjunto da SBPC/ML e da SBEM (2017) indica acima de 20 ng/mL como desejável para a população geral saudável e de 30 a 60 ng/mL para grupos de risco (por exemplo, idosos, gestantes, pessoas com osteoporose ou doenças que afetam o metabolismo da vitamina D).',
      ] },
    ],
    fontes: [
      'Ferreira CES, Maeda SS, Batista MC, et al. Consensus – reference ranges of vitamin D [25(OH)D] from the Brazilian medical societies. J Bras Patol Med Lab. 2017;53(6):377-381.',
      'Laudo do laboratório: valores de referência do método utilizado.',
    ],
    ferramenta: { rotulo: 'Abrir o interpretador de exames', view: 'clinica', param: 'interpretar' },
    tags: ['exames', 'ferritina', 'b12', 'vitamina d', 'tsh', 'creatinina', 'referência'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-dris',
    titulo: 'Recomendações nutricionais e DRIs',
    categoria: 'Recomendações e DRIs',
    resumo: 'O que significa cada sigla das DRIs e os valores mais consultados para adultos de 19 a 50 anos.',
    blocos: [
      { titulo: 'As siglas', tabela: { colunas: ['Sigla', 'Significado', 'Para que serve'], linhas: [
        ['EAR', 'Necessidade média estimada', 'Atende metade da população; usada para avaliar a adequação de grupos.'],
        ['RDA', 'Ingestão dietética recomendada', 'Atende 97–98% das pessoas saudáveis; meta para indivíduos.'],
        ['AI', 'Ingestão adequada', 'Usada quando não há dados para definir a RDA.'],
        ['UL', 'Limite superior tolerável', 'Ingestão máxima sem risco provável de efeito adverso.'],
        ['AMDR', 'Faixa de distribuição aceitável de macronutrientes', 'Percentual da energia total para cada macronutriente.'],
        ['CDRR', 'Ingestão para redução de risco de doença crônica', 'Criada em 2019 para sódio.'],
      ] } },
      { titulo: 'AMDR para adultos', tabela: { colunas: ['Macronutriente', '% da energia'], linhas: [
        ['Carboidratos', '45 – 65%'], ['Lipídios', '20 – 35%'], ['Proteínas', '10 – 35%'],
      ] } },
      { titulo: 'Valores mais consultados (adultos de 19 a 50 anos)', tabela: { colunas: ['Nutriente', 'Mulheres', 'Homens', 'Tipo'], linhas: [
        ['Proteína', '0,8 g/kg/dia', '0,8 g/kg/dia', 'RDA'],
        ['Fibra', '25 g/dia', '38 g/dia', 'AI'],
        ['Água total (alimentos + bebidas)', '2,7 L/dia', '3,7 L/dia', 'AI'],
        ['Cálcio', '1.000 mg/dia', '1.000 mg/dia', 'RDA'],
        ['Vitamina D', '600 UI (15 µg)/dia', '600 UI (15 µg)/dia', 'RDA'],
        ['Ferro', '18 mg/dia', '8 mg/dia', 'RDA'],
        ['Folato', '400 µg DFE/dia', '400 µg DFE/dia', 'RDA'],
        ['Vitamina B12', '2,4 µg/dia', '2,4 µg/dia', 'RDA'],
        ['Sódio', 'reduzir se acima de 2.300 mg/dia', 'reduzir se acima de 2.300 mg/dia', 'CDRR'],
      ] } },
      { titulo: 'Observações', texto: [
        'Gestação, lactação, outras faixas etárias e doenças mudam as necessidades. Consulte a tabela completa da fase de vida.',
        'As DRIs se aplicam a pessoas saudáveis; em doenças, siga as diretrizes clínicas específicas.',
      ] },
    ],
    fontes: [
      'Institute of Medicine. Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids. Washington, DC: National Academies Press; 2005.',
      'Institute of Medicine. Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate. Washington, DC: National Academies Press; 2005.',
      'Institute of Medicine. Dietary Reference Intakes for Calcium and Vitamin D. Washington, DC: National Academies Press; 2011.',
      'Institute of Medicine. Dietary Reference Intakes for Vitamin A, Vitamin K, Arsenic, Boron, Chromium, Copper, Iodine, Iron, Manganese, Molybdenum, Nickel, Silicon, Vanadium, and Zinc. Washington, DC: National Academies Press; 2001.',
      'Institute of Medicine. Dietary Reference Intakes for Thiamin, Riboflavin, Niacin, Vitamin B6, Folate, Vitamin B12, Pantothenic Acid, Biotin, and Choline. Washington, DC: National Academies Press; 1998.',
      'National Academies of Sciences, Engineering, and Medicine. Dietary Reference Intakes for Sodium and Potassium. Washington, DC: National Academies Press; 2019.',
    ],
    ferramenta: { rotulo: 'Calcular macronutrientes', view: 'calculadoras', param: 'calc-macros' },
    tags: ['dri', 'rda', 'ear', 'ul', 'amdr', 'recomendações', 'fibra', 'proteína', 'sódio'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-tabelas-composicao',
    titulo: 'Tabelas de composição de alimentos',
    categoria: 'Composição de alimentos',
    resumo: 'Quais tabelas usar, quando usar cada uma e cuidados para não errar no cálculo de dietas.',
    blocos: [
      { titulo: 'Principais tabelas', tabela: { colunas: ['Tabela', 'Responsável', 'Quando usar'], linhas: [
        ['TACO — Tabela Brasileira de Composição de Alimentos (4ª ed., 2011)', 'NEPA/UNICAMP', 'Alimentos brasileiros básicos, crus e preparados.'],
        ['TBCA — Tabela Brasileira de Composição de Alimentos', 'FoRC/USP', 'Base brasileira ampla e atualizada online, com mais nutrientes e alimentos.'],
        ['Tabelas de Composição Nutricional dos Alimentos Consumidos no Brasil (2011)', 'IBGE (POF 2008–2009)', 'Preparações como consumidas no Brasil; útil para inquéritos.'],
        ['FoodData Central', 'USDA (EUA)', 'Nutrientes que faltam nas tabelas brasileiras; atenção às diferenças de produtos.'],
      ] } },
      { titulo: 'Cuidados', texto: [
        'Prefira tabelas brasileiras para alimentos brasileiros.',
        'Confira se o valor é do alimento cru ou cozido e se a porção é em peso líquido ou bruto.',
        'Para produtos industrializados e fortificados, use o rótulo do produto.',
        'Não misture várias tabelas no mesmo cálculo sem necessidade: os métodos de análise variam.',
      ] },
    ],
    fontes: [
      'Núcleo de Estudos e Pesquisas em Alimentação (NEPA/UNICAMP). Tabela Brasileira de Composição de Alimentos – TACO. 4ª ed. Campinas: NEPA-UNICAMP; 2011.',
      'Universidade de São Paulo (USP), Food Research Center (FoRC). Tabela Brasileira de Composição de Alimentos (TBCA).',
      'Instituto Brasileiro de Geografia e Estatística (IBGE). Pesquisa de Orçamentos Familiares 2008-2009: Tabelas de Composição Nutricional dos Alimentos Consumidos no Brasil. Rio de Janeiro: IBGE; 2011.',
      'U.S. Department of Agriculture, Agricultural Research Service. FoodData Central.',
    ],
    links: [
      { titulo: 'TBCA (USP)', url: 'https://www.tbca.net.br/' },
      { titulo: 'FoodData Central (USDA)', url: 'https://fdc.nal.usda.gov/' },
    ],
    tags: ['taco', 'tbca', 'tabela', 'composição', 'alimentos', 'usda'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-formulas',
    titulo: 'Fórmulas e equações nutricionais',
    categoria: 'Fórmulas e equações',
    resumo: 'As equações das calculadoras da plataforma, com a referência original de cada uma.',
    blocos: [
      { titulo: 'Gasto energético (P = peso em kg, A = altura em cm, I = idade em anos, MLG = massa livre de gordura em kg)', tabela: { colunas: ['Equação', 'Fórmula', 'Observação'], linhas: [
        ['Mifflin-St Jeor', 'H: 10P + 6,25A − 5I + 5 · M: 10P + 6,25A − 5I − 161', 'Boa opção para adultos, inclusive com excesso de peso.'],
        ['Harris-Benedict (1919)', 'H: 66,47 + 13,75P + 5,00A − 6,76I · M: 655,10 + 9,56P + 1,85A − 4,68I', 'Tende a superestimar em parte das populações atuais.'],
        ['FAO/OMS (1985)', 'Por faixa etária e sexo, a partir do peso', 'Usada em saúde pública e em várias faixas etárias.'],
        ['Cunningham (1980)', '500 + 22 × MLG', 'Exige composição corporal; útil em atletas.'],
        ['Katch-McArdle', '370 + 21,6 × MLG', 'Também baseada em massa livre de gordura.'],
      ] } },
      { titulo: 'Composição corporal', tabela: { colunas: ['Equação', 'Uso'], linhas: [
        ['Jackson & Pollock (3 dobras)', 'Densidade corporal em adultos: homens (peitoral, abdominal, coxa) e mulheres (tríceps, suprailíaca, coxa).'],
        ['Siri (1961)', '% de gordura = (4,95 ÷ densidade − 4,50) × 100'],
      ] } },
      { titulo: 'Lembrete', texto: ['Toda equação é uma estimativa populacional. Ajuste pela evolução clínica e, se possível, por medida direta.'] },
    ],
    fontes: [
      'Mifflin MD, St Jeor ST, Hill LA, et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.',
      'Harris JA, Benedict FG. A Biometric Study of Basal Metabolism in Man. Washington, DC: Carnegie Institution of Washington; 1919.',
      'FAO/WHO/UNU. Energy and protein requirements. WHO Technical Report Series 724. Geneva: WHO; 1985.',
      'Cunningham JJ. A reanalysis of the factors influencing basal metabolic rate in normal adults. Am J Clin Nutr. 1980;33(11):2372-2374.',
      'Jackson AS, Pollock ML. Generalized equations for predicting body density of men. Br J Nutr. 1978;40(3):497-504.',
      'Jackson AS, Pollock ML, Ward A. Generalized equations for predicting body density of women. Med Sci Sports Exerc. 1980;12(3):175-181.',
      'Siri WE. Body composition from fluid spaces and density: analysis of methods. In: Brozek J, Henschel A, eds. Techniques for Measuring Body Composition. Washington, DC: National Academy of Sciences; 1961.',
    ],
    ferramenta: { rotulo: 'Abrir as calculadoras', view: 'calculadoras', param: 'calc-energia' },
    tags: ['equações', 'fórmulas', 'gasto energético', 'mifflin', 'harris-benedict', 'cunningham', 'dobras', 'siri'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-diretrizes',
    titulo: 'Diretrizes e consensos científicos',
    categoria: 'Diretrizes e consensos',
    resumo: 'Onde encontrar as diretrizes mais usadas na prática do nutricionista, por tema.',
    blocos: [
      { titulo: 'Por tema', tabela: { colunas: ['Tema', 'Documento', 'Instituição'], linhas: [
        ['Alimentação da população', 'Guia Alimentar para a População Brasileira (2ª ed., 2014)', 'Ministério da Saúde'],
        ['Crianças menores de 2 anos', 'Guia Alimentar para Crianças Brasileiras Menores de 2 Anos (2019)', 'Ministério da Saúde'],
        ['Diabetes', 'Diretriz da Sociedade Brasileira de Diabetes (edição online, atualizada periodicamente)', 'SBD'],
        ['Diabetes', 'Standards of Care in Diabetes (publicado todo ano na Diabetes Care)', 'American Diabetes Association'],
        ['Obesidade', 'Diretrizes Brasileiras de Obesidade (4ª ed., 2016)', 'ABESO'],
        ['Desnutrição', 'Critérios GLIM para diagnóstico de desnutrição (2019)', 'GLIM (ESPEN, ASPEN, FELANPE, PENSA)'],
        ['Terapia nutricional', 'Diretrizes ESPEN por condição clínica', 'ESPEN'],
        ['Terapia nutricional', 'Diretrizes BRASPEN', 'BRASPEN'],
        ['SOP', 'Diretriz internacional de SOP (2023)', 'Monash University e parceiros'],
        ['Esporte', 'Consenso do COI sobre REDs (2023)', 'Comitê Olímpico Internacional'],
        ['Suplementos no esporte', 'Position stands da ISSN', 'International Society of Sports Nutrition'],
      ] } },
      { titulo: 'Como usar', texto: [
        'Confira sempre se está usando a edição mais recente: várias diretrizes são atualizadas todos os anos.',
        'Veja o grau de recomendação e o nível de evidência de cada orientação, não só o texto final.',
      ] },
    ],
    fontes: [
      'Brasil. Ministério da Saúde. Guia Alimentar para a População Brasileira. 2ª ed. Brasília: Ministério da Saúde; 2014.',
      'Brasil. Ministério da Saúde. Guia Alimentar para Crianças Brasileiras Menores de 2 Anos. Brasília: Ministério da Saúde; 2019.',
      'Associação Brasileira para o Estudo da Obesidade e da Síndrome Metabólica (ABESO). Diretrizes Brasileiras de Obesidade. 4ª ed. São Paulo: ABESO; 2016.',
      'Cederholm T, Jensen GL, Correia MITD, et al. GLIM criteria for the diagnosis of malnutrition. Clin Nutr. 2019;38(1):1-9.',
      'Teede HJ, Tay CT, Laven JJE, et al. Recommendations From the 2023 International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome. J Clin Endocrinol Metab. 2023;108(10):2447-2469.',
      'Mountjoy M, Ackerman KE, Bailey DM, et al. 2023 International Olympic Committee\'s (IOC) consensus statement on Relative Energy Deficiency in Sport (REDs). Br J Sports Med. 2023;57(17):1073-1097.',
    ],
    links: [
      { titulo: 'Diretriz da SBD', url: 'https://diretriz.diabetes.org.br/' },
      { titulo: 'Diretrizes ESPEN', url: 'https://www.espen.org/guidelines-home/espen-guidelines' },
    ],
    tags: ['diretriz', 'consenso', 'guideline', 'sbd', 'espen', 'braspen', 'abeso', 'glim'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-interacoes',
    titulo: 'Interações entre nutrientes e medicamentos',
    categoria: 'Interações nutriente-medicamento',
    resumo: 'Interações frequentes na rotina, o mecanismo e a conduta nutricional geral.',
    blocos: [
      { titulo: 'Interações frequentes', tabela: { colunas: ['Medicamento', 'Nutriente ou alimento', 'O que acontece', 'Conduta geral'], linhas: [
        ['Varfarina', 'Vitamina K (folhosos verde-escuros)', 'Variações bruscas na ingestão alteram o efeito anticoagulante.', 'Manter ingestão regular; não cortar folhosos sem orientação médica.'],
        ['Levotiroxina', 'Cálcio, ferro, café, refeições', 'Reduzem a absorção do hormônio.', 'Tomar em jejum e separar dos suplementos de cálcio e ferro, conforme orientação médica.'],
        ['Metformina', 'Vitamina B12', 'Uso prolongado associado a deficiência de B12.', 'Monitorar B12 periodicamente, como recomenda a ADA.'],
        ['Inibidores de bomba de prótons (omeprazol e similares)', 'Vitamina B12, magnésio', 'Uso prolongado reduz a absorção; risco de hipomagnesemia.', 'Avaliar ingestão e monitoramento laboratorial em uso prolongado.'],
        ['Tetraciclinas e quinolonas', 'Cálcio, ferro, magnésio, zinco, laticínios', 'Formam complexos e reduzem a absorção do antibiótico.', 'Separar o horário conforme a bula.'],
        ['IMAO', 'Tiramina (queijos curados, embutidos, fermentados)', 'Risco de crise hipertensiva.', 'Orientar restrição de alimentos ricos em tiramina.'],
        ['Sinvastatina e outros substratos da CYP3A4', 'Suco de toranja (grapefruit)', 'Aumenta a concentração do medicamento.', 'Evitar o consumo durante o tratamento.'],
        ['Levodopa', 'Proteína da refeição', 'Aminoácidos competem com a absorção e o transporte do fármaco.', 'Ajustar distribuição de proteína ao longo do dia junto à equipe.'],
        ['Diuréticos de alça e tiazídicos', 'Potássio, magnésio', 'Aumentam a perda urinária.', 'Monitorar eletrólitos; incluir fontes alimentares.'],
        ['IECA, BRA, espironolactona', 'Potássio (inclusive sal com KCl)', 'Risco de hipercalemia.', 'Cuidado com suplementos e substitutos do sal à base de potássio.'],
      ] } },
      { titulo: 'Importante', texto: [
        'Esta tabela é um resumo educativo. Confira sempre a bula e discuta ajustes com o médico ou o farmacêutico. Nunca oriente suspender medicamento.',
      ] },
    ],
    fontes: [
      'Boullata JI, Armenti VT, eds. Handbook of Drug-Nutrient Interactions. 2nd ed. New York: Humana Press; 2010.',
      'American Diabetes Association. Standards of Care in Diabetes (edição vigente). Diabetes Care, suplemento 1.',
      'U.S. Food and Drug Administration. FDA Drug Safety Communication: Low magnesium levels can be associated with long-term use of Proton Pump Inhibitor drugs (PPIs). 2011.',
      'Bulas dos medicamentos (ANVISA).',
    ],
    tags: ['interação', 'medicamento', 'fármaco', 'varfarina', 'levotiroxina', 'metformina', 'omeprazol', 'b12'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-deficiencias',
    titulo: 'Deficiências nutricionais e manifestações clínicas',
    categoria: 'Deficiências nutricionais',
    resumo: 'Sinais clássicos de deficiência e grupos de risco, para orientar a investigação.',
    blocos: [
      { titulo: 'Quadro geral', tabela: { colunas: ['Nutriente', 'Manifestações clássicas', 'Grupos de risco'], linhas: [
        ['Ferro', 'Anemia microcítica, cansaço, palidez, unhas em colher (coiloníquia), pica', 'Mulheres em idade fértil, gestantes, crianças, vegetarianos sem planejamento'],
        ['Vitamina B12', 'Anemia megaloblástica, formigamento, alterações neurológicas, glossite', 'Veganos, idosos, uso prolongado de metformina ou IBP, pós-bariátrica'],
        ['Folato', 'Anemia megaloblástica; defeitos do tubo neural na gestação', 'Gestantes, alcoolismo, baixa ingestão de vegetais'],
        ['Vitamina D', 'Raquitismo (crianças), osteomalácia (adultos), fraqueza muscular', 'Pouca exposição solar, idosos, obesidade, pele escura'],
        ['Vitamina A', 'Cegueira noturna, xeroftalmia', 'Crianças em insegurança alimentar, má absorção de gorduras'],
        ['Tiamina (B1)', 'Beribéri, encefalopatia de Wernicke', 'Alcoolismo, pós-bariátrica, vômitos persistentes, realimentação'],
        ['Niacina (B3)', 'Pelagra: dermatite, diarreia, demência', 'Alcoolismo, dietas muito restritas'],
        ['Vitamina C', 'Escorbuto: sangramento gengival, petéquias, cicatrização lenta', 'Dietas sem frutas e hortaliças, idosos isolados'],
        ['Zinco', 'Alteração do paladar, dermatite, cicatrização lenta, queda de cabelo', 'Idosos, doenças intestinais, alcoolismo'],
        ['Iodo', 'Bócio, hipotireoidismo; na gestação, prejuízo ao desenvolvimento fetal', 'Baixo consumo de sal iodado'],
      ] } },
      { titulo: 'Atenção', texto: [
        'Os sinais são inespecíficos. Suspeita clínica pede confirmação laboratorial e avaliação da equipe; a plataforma não faz diagnóstico.',
      ] },
    ],
    fontes: [
      'Ross AC, Caballero B, Cousins RJ, Tucker KL, Ziegler TR, eds. Modern Nutrition in Health and Disease. 11th ed. Philadelphia: Lippincott Williams & Wilkins; 2014.',
      'Institute of Medicine. Dietary Reference Intakes (volumes de micronutrientes, 1997–2011). Washington, DC: National Academies Press.',
    ],
    tags: ['deficiência', 'carência', 'anemia', 'ferro', 'b12', 'vitamina d', 'escorbuto', 'pelagra'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-suplementacao',
    titulo: 'Suplementação: evidências e regras',
    categoria: 'Suplementação',
    resumo: 'Suplementos esportivos com melhor evidência, protocolos dos posicionamentos da ISSN e o que diz a regulamentação.',
    blocos: [
      { titulo: 'Suplementos com boa evidência no esporte', tabela: { colunas: ['Suplemento', 'Protocolo descrito nos posicionamentos', 'Observações'], linhas: [
        ['Creatina monoidratada', 'Saturação opcional de 0,3 g/kg/dia por 5 a 7 dias; manutenção de 3 a 5 g/dia', 'Exercícios de alta intensidade e ganho de massa magra.'],
        ['Cafeína', '3 a 6 mg/kg cerca de 60 minutos antes do exercício', 'Resposta individual variável; atenção a sono, ansiedade e doses altas.'],
        ['Proteína (whey e outras)', 'Usar para completar a meta diária quando a dieta não atinge', 'A meta total de proteína importa mais que o suplemento.'],
        ['Beta-alanina', '4 a 6 g/dia, divididos, por pelo menos 2 a 4 semanas', 'Exercícios de 1 a 4 minutos; pode causar formigamento.'],
      ] } },
      { titulo: 'Regras para prescrever', texto: [
        'O nutricionista pode prescrever suplementos alimentares para complementar a dieta (Lei 8.234/1991; Resolução CFN 656/2020).',
        'A Resolução CFN 731/2022 alterou a 656/2020 e passou a exigir que a justificativa do uso conste no registro do atendimento.',
        'Suplementos alimentares seguem a RDC ANVISA 243/2018 e a Instrução Normativa 28/2018 e suas atualizações, que definem ingredientes e limites permitidos.',
      ] },
    ],
    fontes: [
      'Kreider RB, Kalman DS, Antonio J, et al. International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine. J Int Soc Sports Nutr. 2017;14:18.',
      'Guest NS, VanDusseldorp TA, Nelson MT, et al. International Society of Sports Nutrition position stand: caffeine and exercise performance. J Int Soc Sports Nutr. 2021;18(1):1.',
      'Jäger R, Kerksick CM, Campbell BI, et al. International Society of Sports Nutrition position stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.',
      'Trexler ET, Smith-Ryan AE, Stout JR, et al. International Society of Sports Nutrition position stand: Beta-Alanine. J Int Soc Sports Nutr. 2015;12:30.',
      'Maughan RJ, Burke LM, Dvorak J, et al. IOC consensus statement: dietary supplements and the high-performance athlete. Br J Sports Med. 2018;52(7):439-455.',
      'Conselho Federal de Nutricionistas. Resolução CFN nº 656/2020 e Resolução CFN nº 731/2022.',
      'ANVISA. RDC nº 243/2018 e Instrução Normativa nº 28/2018.',
    ],
    tags: ['suplemento', 'suplementação', 'creatina', 'cafeína', 'whey', 'beta-alanina', 'anvisa', 'cfn'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-protocolos-avaliacao',
    titulo: 'Protocolos de avaliação e triagem nutricional',
    categoria: 'Avaliação nutricional',
    resumo: 'Ferramentas validadas de triagem e avaliação, para quem servem e onde encontrar a referência.',
    blocos: [
      { titulo: 'Ferramentas', tabela: { colunas: ['Ferramenta', 'População', 'O que faz'], linhas: [
        ['NRS-2002', 'Adultos hospitalizados', 'Triagem de risco nutricional (estado nutricional + gravidade da doença + idade).'],
        ['MUST', 'Adultos na comunidade e em vários serviços', 'Triagem de risco de desnutrição (IMC, perda de peso, efeito de doença aguda).'],
        ['MNA-SF', 'Pessoas idosas', 'Triagem curta de risco de desnutrição.'],
        ['ASG (Avaliação Subjetiva Global)', 'Adultos', 'Avaliação clínica por história e exame físico.'],
        ['GLIM', 'Adultos com risco identificado', 'Diagnóstico de desnutrição: 1 critério fenotípico + 1 etiológico.'],
      ] } },
      { titulo: 'Fluxo sugerido', texto: [
        '1. Triagem com ferramenta validada para o serviço. 2. Se houver risco, avaliação completa. 3. Diagnóstico pelos critérios GLIM. 4. Plano de cuidado e reavaliação.',
        'Use sempre o formulário oficial de cada ferramenta: algumas são marcas registradas (por exemplo, a MNA).',
      ] },
    ],
    fontes: [
      'Kondrup J, Rasmussen HH, Hamberg O, Stanga Z; Ad Hoc ESPEN Working Group. Nutritional risk screening (NRS 2002). Clin Nutr. 2003;22(3):321-336.',
      'Elia M. The "MUST" report. Nutritional screening of adults: a multidisciplinary responsibility. Redditch: BAPEN; 2003.',
      'Kaiser MJ, Bauer JM, Ramsch C, et al. Validation of the Mini Nutritional Assessment short-form (MNA-SF). J Nutr Health Aging. 2009;13(9):782-788.',
      'Detsky AS, McLaughlin JR, Baker JP, et al. What is subjective global assessment of nutritional status? JPEN J Parenter Enteral Nutr. 1987;11(1):8-13.',
      'Cederholm T, Jensen GL, Correia MITD, et al. GLIM criteria for the diagnosis of malnutrition. Clin Nutr. 2019;38(1):1-9.',
    ],
    tags: ['triagem', 'avaliação nutricional', 'nrs-2002', 'must', 'mna', 'asg', 'glim', 'desnutrição'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-guias-alimentares',
    titulo: 'Guias alimentares brasileiros',
    categoria: 'Guias alimentares',
    resumo: 'Os princípios do Guia Alimentar para a População Brasileira e do guia para crianças menores de 2 anos.',
    blocos: [
      { titulo: 'Guia Alimentar para a População Brasileira (2014)', texto: [
        'Classifica os alimentos pelo grau de processamento: in natura ou minimamente processados; ingredientes culinários processados (óleos, sal, açúcar); processados; ultraprocessados.',
        'Regra de ouro: prefira sempre alimentos in natura ou minimamente processados e preparações culinárias a alimentos ultraprocessados.',
        'Traz os "Dez passos para uma alimentação adequada e saudável", que incluem comer com regularidade e atenção, em companhia, e desenvolver habilidades culinárias.',
      ] },
      { titulo: 'Guia para Crianças Brasileiras Menores de 2 Anos (2019)', texto: [
        'Aleitamento materno exclusivo até os 6 meses e continuado até 2 anos ou mais.',
        'Introdução alimentar a partir dos 6 meses com alimentos in natura ou minimamente processados.',
        'Não oferecer açúcar nem preparações com açúcar antes dos 2 anos; não oferecer ultraprocessados.',
        'Organizado em "Doze passos para uma alimentação saudável".',
      ] },
    ],
    fontes: [
      'Brasil. Ministério da Saúde. Guia Alimentar para a População Brasileira. 2ª ed. Brasília: Ministério da Saúde; 2014.',
      'Brasil. Ministério da Saúde. Guia Alimentar para Crianças Brasileiras Menores de 2 Anos. Brasília: Ministério da Saúde; 2019.',
    ],
    links: [{ titulo: 'Guia Alimentar para a População Brasileira (PDF, BVS)', url: 'https://bvsms.saude.gov.br/bvs/publicacoes/guia_alimentar_populacao_brasileira_2ed.pdf' }],
    tags: ['guia alimentar', 'nova', 'ultraprocessados', 'introdução alimentar', 'amamentação', 'ministério da saúde'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-legislacao-cfn',
    titulo: 'Legislação e resoluções do CFN',
    categoria: 'Legislação e CFN',
    resumo: 'As normas que mais aparecem na rotina do nutricionista, com o tema de cada uma.',
    blocos: [
      { titulo: 'Normas principais', tabela: { colunas: ['Norma', 'Tema'], linhas: [
        ['Lei nº 8.234/1991', 'Regulamenta a profissão de nutricionista e define suas atividades privativas.'],
        ['Resolução CFN nº 599/2018', 'Código de Ética e de Conduta do Nutricionista.'],
        ['Resolução CFN nº 600/2018', 'Áreas de atuação do nutricionista, atribuições e parâmetros numéricos mínimos de referência.'],
        ['Resolução CFN nº 656/2020 (alterada pela 731/2022)', 'Prescrição dietética de suplementos alimentares.'],
        ['Resolução CFN nº 666/2020', 'Teleconsulta e cadastro nacional e-Nutricionista (editada durante a pandemia; confira a vigência).'],
        ['Lei nº 13.709/2018 (LGPD)', 'Proteção de dados pessoais, incluindo dados de saúde (dados sensíveis).'],
        ['RDC ANVISA nº 243/2018', 'Requisitos para suplementos alimentares.'],
      ] } },
      { titulo: 'Atenção', texto: [
        'Normas são alteradas e revogadas. Antes de aplicar, confira o texto consolidado no site do CFN ou no órgão responsável.',
      ] },
    ],
    fontes: [
      'Brasil. Lei nº 8.234, de 17 de setembro de 1991.',
      'Conselho Federal de Nutricionistas. Resoluções nº 599/2018, 600/2018, 656/2020, 666/2020 e 731/2022.',
      'Brasil. Lei nº 13.709, de 14 de agosto de 2018 (Lei Geral de Proteção de Dados Pessoais).',
      'ANVISA. Resolução da Diretoria Colegiada nº 243, de 26 de julho de 2018.',
    ],
    links: [{ titulo: 'Resoluções do CFN', url: 'https://www.cfn.org.br/' }],
    tags: ['cfn', 'crn', 'legislação', 'resolução', 'código de ética', 'lgpd', 'teleconsulta'],
    atualizadoEm: ATUALIZADO,
  },
  {
    id: 'cr-antropometria',
    titulo: 'Antropometria: classificações e técnica',
    categoria: 'Antropometria',
    resumo: 'Pontos de corte de IMC, circunferência da cintura e relação cintura-estatura, com as referências.',
    blocos: [
      { titulo: 'IMC em adultos (OMS)', tabela: { colunas: ['IMC (kg/m²)', 'Classificação'], linhas: [
        ['< 18,5', 'Baixo peso'], ['18,5 – 24,9', 'Eutrofia'], ['25,0 – 29,9', 'Sobrepeso'],
        ['30,0 – 34,9', 'Obesidade grau I'], ['35,0 – 39,9', 'Obesidade grau II'], ['≥ 40,0', 'Obesidade grau III'],
      ] } },
      { titulo: 'IMC em idosos (Lipschitz)', tabela: { colunas: ['IMC (kg/m²)', 'Classificação'], linhas: [
        ['< 22', 'Baixo peso'], ['22 – 27', 'Eutrofia'], ['> 27', 'Sobrepeso'],
      ] } },
      { titulo: 'Circunferência da cintura (OMS) e relação cintura-estatura', tabela: { colunas: ['Indicador', 'Risco elevado', 'Risco muito elevado'], linhas: [
        ['Cintura — homens', '≥ 94 cm', '≥ 102 cm'],
        ['Cintura — mulheres', '≥ 80 cm', '≥ 88 cm'],
        ['Relação cintura-estatura', '≥ 0,5', '—'],
      ] } },
      { titulo: 'Crianças e adolescentes', texto: ['Use as curvas da OMS (2006, de 0 a 5 anos; 2007, de 5 a 19 anos), adotadas pelo Ministério da Saúde na Caderneta da Criança.'] },
      { titulo: 'Técnica', texto: ['Padronize equipamento, posição e local de medida; faça medidas em duplicata ou triplicata. A referência clássica de técnica é o manual de Lohman e colaboradores.'] },
    ],
    fontes: [
      'World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894. Geneva: WHO; 2000.',
      'Lipschitz DA. Screening for nutritional status in the elderly. Prim Care. 1994;21(1):55-67.',
      'World Health Organization. Waist circumference and waist-hip ratio: report of a WHO expert consultation. Geneva: WHO; 2011.',
      'Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012;13(3):275-286.',
      'WHO Multicentre Growth Reference Study Group. WHO Child Growth Standards. Geneva: WHO; 2006. / de Onis M, et al. Development of a WHO growth reference for school-aged children and adolescents. Bull World Health Organ. 2007;85(9):660-667.',
      'Lohman TG, Roche AF, Martorell R. Anthropometric Standardization Reference Manual. Champaign: Human Kinetics; 1988.',
    ],
    ferramenta: { rotulo: 'Calcular IMC', view: 'calculadoras', param: 'calc-imc' },
    tags: ['antropometria', 'imc', 'cintura', 'rce', 'dobras', 'curvas oms', 'idosos'],
    atualizadoEm: ATUALIZADO,
  },
]
