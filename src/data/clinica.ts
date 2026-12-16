import type { Conteudo, Revisao } from './types'

export const CATEGORIAS_CLINICA = [
  'Nutrição clínica',
  'Nutrição esportiva',
  'Saúde da mulher',
  'Comportamento alimentar',
  'Nutrição materno-infantil',
  'Nutrição funcional',
  'Doenças crônicas',
  'Avaliação nutricional',
  'Suplementação',
  'Exames laboratoriais',
] as const

/**
 * Todo conteúdo desta versão é RASCUNHO EDUCATIVO elaborado para o protótipo.
 * Antes de uso comercial, precisa de revisão técnica por nutricionista com
 * registro ativo, que deve ser identificado(a) no campo `responsavel`.
 */
const RASCUNHO: Revisao = {
  data: '2026-12-16',
  responsavel: 'Revisão técnica pendente (revisor(a) a definir)',
  status: 'rascunho',
}

export const CONTEUDOS: Conteudo[] = [
  {
    id: 'triagem-desnutricao-glim',
    titulo: 'Diagnóstico de desnutrição em adultos: critérios GLIM',
    categoria: 'Nutrição clínica',
    resumo: 'Como a iniciativa GLIM organiza o diagnóstico de desnutrição em duas etapas: triagem de risco e avaliação com critérios fenotípicos e etiológicos.',
    secoes: [
      {
        titulo: 'Visão geral',
        texto: [
          'A Global Leadership Initiative on Malnutrition (GLIM) propôs, em 2018/2019, um consenso internacional para diagnosticar desnutrição em adultos em ambientes clínicos.',
          'O processo começa com a triagem de risco nutricional usando uma ferramenta validada (por exemplo, NRS-2002, MUST ou MNA-SF, conforme o contexto). Pessoas identificadas em risco seguem para a avaliação diagnóstica.',
        ],
      },
      {
        titulo: 'Critérios',
        texto: [
          'Critérios fenotípicos: perda de peso não intencional, baixo IMC e massa muscular reduzida.',
          'Critérios etiológicos: redução da ingestão ou da assimilação de alimentos e presença de inflamação (doença aguda ou crônica).',
          'O diagnóstico requer pelo menos um critério fenotípico e um etiológico. A gravidade é graduada pelos critérios fenotípicos, com pontos de corte descritos no documento original.',
        ],
      },
      {
        titulo: 'Na prática',
        texto: [
          'Registre a ferramenta de triagem utilizada, a fonte de cada informação (relato, prontuário, medida direta) e as datas de aferição de peso.',
          'A avaliação de massa muscular pode usar métodos diferentes (antropometria, bioimpedância, exames de imagem); declare o método e suas limitações.',
        ],
      },
    ],
    referencias: [
      'Cederholm T, Jensen GL, Correia MITD, et al. GLIM criteria for the diagnosis of malnutrition – A consensus report from the global clinical nutrition community. Clin Nutr. 2019;38(1):1-9.',
    ],
    limitacoes: 'Os pontos de corte de IMC e massa muscular variam por região e população; o próprio consenso recomenda validação local. Este resumo não substitui a leitura do documento original.',
    revisao: RASCUNHO,
    tags: ['desnutrição', 'triagem', 'hospitalar', 'GLIM', 'avaliação'],
  },
  {
    id: 'proteina-atletas',
    titulo: 'Proteína para pessoas fisicamente ativas: o que dizem os posicionamentos',
    categoria: 'Nutrição esportiva',
    resumo: 'Faixas de ingestão proteica descritas em posicionamentos de sociedades esportivas e como distribuí-las ao longo do dia.',
    secoes: [
      {
        titulo: 'Recomendações de referência',
        texto: [
          'O posicionamento conjunto do American College of Sports Medicine, Academy of Nutrition and Dietetics e Dietitians of Canada (2016) descreve ingestões de aproximadamente 1,2 a 2,0 g/kg/dia para atletas, conforme objetivos e tipo de treinamento.',
          'O posicionamento da International Society of Sports Nutrition (2017) descreve, para a maioria das pessoas que se exercitam, ingestões de 1,4 a 2,0 g/kg/dia, com distribuição em refeições ao longo do dia.',
        ],
      },
      {
        titulo: 'Como aplicar',
        texto: [
          'Considere ingestão energética total, fase de treino, preferências e acesso a alimentos.',
          'Use a calculadora de macronutrientes no modo g/kg para comparar estratégias.',
        ],
      },
    ],
    referencias: [
      'Thomas DT, Erdman KA, Burke LM. American College of Sports Medicine Joint Position Statement. Nutrition and Athletic Performance. Med Sci Sports Exerc. 2016;48(3):543-68.',
      'Jäger R, Kerksick CM, Campbell BI, et al. International Society of Sports Nutrition Position Stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.',
    ],
    limitacoes: 'Recomendações populacionais para pessoas saudáveis; não se aplicam diretamente a doença renal, gestação, idosos frágeis ou outras condições clínicas.',
    revisao: RASCUNHO,
    tags: ['proteína', 'hipertrofia', 'esporte', 'macronutrientes'],
  },
  {
    id: 'sop-visao-geral',
    titulo: 'Síndrome dos ovários policísticos: pontos de atenção para a nutricionista',
    categoria: 'Saúde da mulher',
    resumo: 'Visão geral das diretrizes internacionais sobre estilo de vida na SOP e cuidados de comunicação.',
    secoes: [
      {
        titulo: 'Contexto',
        texto: [
          'A diretriz internacional baseada em evidências para SOP (2023) reconhece a intervenção em estilo de vida — alimentação, atividade física e comportamento — como parte do cuidado, independentemente do peso corporal.',
          'A diretriz destaca que não há evidência suficiente para recomendar um padrão alimentar específico em detrimento de outro; a escolha deve considerar preferências, cultura e sustentabilidade.',
        ],
      },
      {
        titulo: 'Comunicação',
        texto: [
          'Evite linguagem estigmatizante relacionada ao peso e investigue sinais de comportamento alimentar transtornado, que podem ser mais frequentes nessa população.',
          'O diagnóstico é médico; a atuação nutricional complementa o cuidado multiprofissional.',
        ],
      },
    ],
    referencias: [
      'Teede HJ, Tay CT, Laven JJE, et al. Recommendations from the 2023 International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome. J Clin Endocrinol Metab. 2023;108(10):2447-69.',
    ],
    limitacoes: 'Resumo introdutório; condutas individuais dependem de avaliação completa e do contexto clínico.',
    revisao: RASCUNHO,
    tags: ['SOP', 'endocrinologia', 'mulher', 'resistência à insulina'],
  },
  {
    id: 'comer-intuitivo-intro',
    titulo: 'Abordagens não prescritivas e comportamento alimentar',
    categoria: 'Comportamento alimentar',
    resumo: 'Conceitos de fome, saciedade e autonomia alimentar, e quando encaminhar para atendimento especializado.',
    secoes: [
      {
        titulo: 'Conceitos centrais',
        texto: [
          'Abordagens como o comer intuitivo e o mindful eating trabalham percepção de sinais internos, relação com a comida e redução de regras rígidas.',
          'A entrevista motivacional pode apoiar conversas sobre mudança respeitando a autonomia da pessoa.',
        ],
      },
      {
        titulo: 'Sinais para encaminhamento',
        texto: [
          'Compulsão recorrente, comportamentos compensatórios, restrição intensa ou sofrimento significativo relacionados à alimentação requerem cuidado em equipe, incluindo saúde mental.',
        ],
      },
    ],
    referencias: [
      'Tribole E, Resch E. Intuitive Eating: A Revolutionary Anti-Diet Approach. 4th ed. New York: St. Martin\'s Essentials; 2020.',
      'Miller WR, Rollnick S. Motivational Interviewing: Helping People Change and Grow. 4th ed. New York: Guilford Press; 2023.',
    ],
    limitacoes: 'Material introdutório. Transtornos alimentares exigem formação específica e atuação multiprofissional.',
    revisao: RASCUNHO,
    tags: ['comportamento', 'comer intuitivo', 'entrevista motivacional', 'transtornos alimentares'],
  },
  {
    id: 'introducao-alimentar',
    titulo: 'Introdução alimentar: princípios do Guia Alimentar para Crianças Brasileiras',
    categoria: 'Nutrição materno-infantil',
    resumo: 'Recomendações do Ministério da Saúde para crianças menores de 2 anos: aleitamento materno e alimentação complementar.',
    secoes: [
      {
        titulo: 'Principais recomendações',
        texto: [
          'O guia recomenda aleitamento materno exclusivo até os 6 meses e continuado até 2 anos ou mais.',
          'A partir dos 6 meses, introduzir alimentos in natura ou minimamente processados, sem adição de açúcar até os 2 anos e evitando alimentos ultraprocessados.',
        ],
      },
      {
        titulo: 'Orientação às famílias',
        texto: [
          'O guia apresenta orientações sobre consistência, oferta de água e responsividade aos sinais de fome e saciedade da criança.',
        ],
      },
    ],
    referencias: [
      'Brasil. Ministério da Saúde. Guia alimentar para crianças brasileiras menores de 2 anos. Brasília: Ministério da Saúde; 2019.',
    ],
    limitacoes: 'Recomendações populacionais; situações clínicas (prematuridade, alergias, disfagia) demandam avaliação individual.',
    revisao: RASCUNHO,
    tags: ['bebê', 'aleitamento', 'alimentação complementar', 'pediatria'],
  },
  {
    id: 'nutricao-funcional-evidencias',
    titulo: 'Nutrição funcional: como avaliar a qualidade das evidências',
    categoria: 'Nutrição funcional',
    resumo: 'Um roteiro para analisar alegações sobre alimentos, compostos bioativos e protocolos antes de levá-los à prática.',
    secoes: [
      {
        titulo: 'Perguntas-chave',
        texto: [
          'Qual o desenho do estudo (in vitro, animal, observacional, ensaio clínico, revisão sistemática)?',
          'A população estudada se parece com a pessoa atendida? A dose e a forma do composto são alcançáveis pela alimentação?',
          'O desfecho é clinicamente relevante ou apenas um marcador intermediário?',
        ],
      },
      {
        titulo: 'Ferramentas',
        texto: [
          'Sistemas como o GRADE ajudam a classificar a certeza da evidência. Prefira revisões sistemáticas recentes e diretrizes de sociedades reconhecidas.',
        ],
      },
    ],
    referencias: [
      'Guyatt GH, Oxman AD, Vist GE, et al. GRADE: an emerging consensus on rating quality of evidence and strength of recommendations. BMJ. 2008;336(7650):924-6.',
    ],
    limitacoes: 'Conteúdo metodológico; não avalia protocolos específicos.',
    revisao: RASCUNHO,
    tags: ['evidência', 'funcional', 'bioativos', 'leitura crítica'],
  },
  {
    id: 'dm2-padroes-alimentares',
    titulo: 'Diabetes tipo 2: padrões alimentares e terapia nutricional',
    categoria: 'Doenças crônicas',
    resumo: 'O que os padrões de cuidado internacionais destacam sobre terapia nutricional no diabetes tipo 2.',
    secoes: [
      {
        titulo: 'Princípios',
        texto: [
          'Os Standards of Care da American Diabetes Association destacam a terapia nutricional individualizada, conduzida preferencialmente por nutricionista, como parte do tratamento.',
          'Não há uma distribuição ideal única de macronutrientes; diferentes padrões alimentares (mediterrâneo, DASH, plant-based, redução de carboidratos) podem ser adequados conforme metas e preferências.',
        ],
      },
      {
        titulo: 'Integração com o tratamento',
        texto: [
          'Considere medicamentos em uso, especialmente os que aumentam risco de hipoglicemia, e alinhe condutas com a equipe médica.',
          'No Brasil, consulte também a diretriz vigente da Sociedade Brasileira de Diabetes.',
        ],
      },
    ],
    referencias: [
      'American Diabetes Association Professional Practice Committee. Standards of Care in Diabetes. Diabetes Care (suplemento anual; consulte a edição vigente).',
      'Sociedade Brasileira de Diabetes. Diretriz da Sociedade Brasileira de Diabetes (edição online vigente).',
    ],
    limitacoes: 'As diretrizes são atualizadas periodicamente; confira sempre a edição mais recente antes de aplicar.',
    revisao: RASCUNHO,
    tags: ['diabetes', 'glicemia', 'DCNT', 'carboidratos'],
  },
  {
    id: 'antropometria-basica',
    titulo: 'Antropometria em adultos: padronização das medidas',
    categoria: 'Avaliação nutricional',
    resumo: 'Boas práticas para aferir peso, estatura, circunferências e dobras cutâneas com reprodutibilidade.',
    secoes: [
      {
        titulo: 'Padronização',
        texto: [
          'Use equipamentos calibrados, registre horário, vestimenta e condições (jejum, hidratação, ciclo menstrual quando relevante).',
          'Para dobras cutâneas, faça medidas em duplicata ou triplicata no mesmo lado do corpo e use a média; o treinamento do avaliador influencia fortemente o erro de medida.',
        ],
      },
      {
        titulo: 'Interpretação',
        texto: [
          'Compare a pessoa com ela mesma ao longo do tempo, usando sempre o mesmo protocolo e, idealmente, o mesmo avaliador.',
          'Equações preditivas de gordura corporal só são válidas para populações semelhantes às de origem.',
        ],
      },
    ],
    referencias: [
      'Lohman TG, Roche AF, Martorell R. Anthropometric Standardization Reference Manual. Champaign: Human Kinetics; 1988.',
      'International Society for the Advancement of Kinanthropometry (ISAK). International Standards for Anthropometric Assessment.',
    ],
    limitacoes: 'Resumo prático; a técnica deve ser aprendida com treinamento supervisionado.',
    revisao: RASCUNHO,
    tags: ['antropometria', 'dobras', 'circunferência', 'composição corporal'],
  },
  {
    id: 'creatina',
    titulo: 'Creatina: segurança e aplicações estudadas',
    categoria: 'Suplementação',
    resumo: 'O que o posicionamento da ISSN descreve sobre creatina monoidratada e quais cuidados considerar.',
    secoes: [
      {
        titulo: 'Evidências',
        texto: [
          'O posicionamento da International Society of Sports Nutrition (2017) considera a creatina monoidratada um dos suplementos mais estudados para desempenho em exercícios de alta intensidade e ganho de massa magra, com bom perfil de segurança em pessoas saudáveis nas doses estudadas.',
        ],
      },
      {
        titulo: 'Cuidados',
        texto: [
          'Avalie condições renais pré-existentes, uso de medicamentos e a regulamentação sanitária vigente para suplementos no Brasil (ANVISA).',
          'A prescrição de suplementos por nutricionistas segue as resoluções do Conselho Federal de Nutricionistas.',
        ],
      },
    ],
    referencias: [
      'Kreider RB, Kalman DS, Antonio J, et al. International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine. J Int Soc Sports Nutr. 2017;14:18.',
    ],
    limitacoes: 'Evidência concentrada em adultos saudáveis e praticantes de exercício; outros grupos requerem análise específica.',
    revisao: RASCUNHO,
    tags: ['creatina', 'suplementos', 'esporte', 'ANVISA'],
  },
  {
    id: 'exames-leitura-integrada',
    titulo: 'Leitura integrada de exames na prática nutricional',
    categoria: 'Exames laboratoriais',
    resumo: 'Por que um exame isolado não define diagnóstico e como contextualizar resultados com clínica, consumo e histórico.',
    secoes: [
      {
        titulo: 'Princípios',
        texto: [
          'Valores de referência dependem do laboratório, do método analítico, da população e de condições pré-analíticas (jejum, horário, medicamentos).',
          'Sempre interprete o resultado com o intervalo informado no próprio laudo e com a história clínica.',
        ],
      },
      {
        titulo: 'Integração',
        texto: [
          'Cruze dados bioquímicos com avaliação dietética, antropométrica e clínica. Marcadores inflamatórios podem alterar outros parâmetros, como ferritina e albumina.',
          'Solicitação de exames por nutricionistas é regulamentada pelo CFN; verifique a resolução vigente.',
        ],
      },
    ],
    referencias: [
      'Evans DC, Corkins MR, Malone A, et al. The Use of Visceral Proteins as Nutrition Markers: An ASPEN Position Paper. Nutr Clin Pract. 2021;36(1):22-28.',
    ],
    limitacoes: 'Conteúdo educativo; não define condutas para casos específicos.',
    revisao: RASCUNHO,
    tags: ['exames', 'bioquímica', 'interpretação', 'laboratório'],
  },
  {
    id: 'guia-alimentar-adultos',
    titulo: 'Guia Alimentar para a População Brasileira: os fundamentos',
    categoria: 'Avaliação nutricional',
    resumo: 'A classificação NOVA e a regra de ouro do Guia: preferir alimentos in natura ou minimamente processados.',
    secoes: [
      {
        titulo: 'Classificação dos alimentos',
        texto: [
          'O Guia organiza os alimentos pelo grau de processamento: in natura ou minimamente processados; ingredientes culinários processados; alimentos processados; e ultraprocessados.',
          'A regra de ouro é preferir sempre alimentos in natura ou minimamente processados e preparações culinárias a alimentos ultraprocessados.',
        ],
      },
      {
        titulo: 'Para além dos nutrientes',
        texto: [
          'O Guia também aborda o ato de comer, a comensalidade, o planejamento e os obstáculos para uma alimentação adequada e saudável.',
        ],
      },
    ],
    referencias: [
      'Brasil. Ministério da Saúde. Guia alimentar para a população brasileira. 2. ed. Brasília: Ministério da Saúde; 2014.',
    ],
    limitacoes: 'Recomendações populacionais para pessoas saudáveis a partir de 2 anos.',
    revisao: RASCUNHO,
    tags: ['guia alimentar', 'NOVA', 'ultraprocessados', 'educação alimentar'],
  },
]
