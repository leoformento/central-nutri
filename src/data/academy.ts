import type { Aula, Questao, Trilha } from './types'

const a = (id: string, titulo: string, duracao: number, resumo: string, conteudo: string[], materiais?: string[]): Aula =>
  ({ id, titulo, duracao, resumo, conteudo, materiais })

export const TRILHAS: Trilha[] = [
  {
    id: 'faculdade-consultorio',
    titulo: 'Da faculdade ao consultório',
    descricao: 'Os primeiros passos entre a formatura e o primeiro atendimento: registro, posicionamento e organização.',
    publico: 'Estudantes dos últimos semestres e recém-formadas',
    tom: 'oliva',
    modulos: [
      {
        id: 'm1', titulo: 'Base profissional',
        aulas: [
          a('fc-1', 'Registro profissional e código de ética', 12, 'Por que o registro no Conselho Regional é obrigatório e o que o Código de Ética orienta sobre publicidade e atuação.', [
            'O exercício da profissão de nutricionista no Brasil exige inscrição no Conselho Regional de Nutricionistas (CRN) da sua região.',
            'O Código de Ética e de Conduta do Nutricionista (Resolução CFN nº 599/2018) traz orientações sobre relação com pacientes, publicidade, uso de imagem e divulgação de resultados.',
            'Antes de divulgar seus serviços, leia os capítulos sobre comunicação e publicidade e confira se há resoluções mais recentes.',
          ], ['Resolução CFN nº 599/2018 — Código de Ética e de Conduta do Nutricionista (site do CFN)']),
          a('fc-2', 'Escolhendo uma área de atuação', 10, 'Como mapear interesses, mercado e formação complementar sem se prender cedo demais.', [
            'Liste as áreas em que você teve mais afinidade no estágio e as demandas que mais aparecem na sua região.',
            'Combine uma área principal com competências transversais: comunicação, gestão e leitura crítica de evidências.',
            'Use a ferramenta de metas em Minha Carreira para registrar um plano de 6 meses.',
          ]),
        ],
      },
      {
        id: 'm2', titulo: 'Estrutura mínima',
        aulas: [
          a('fc-3', 'Estrutura mínima para começar a atender', 9, 'Equipamentos, local, documentos e processos essenciais.', [
            'Comece com o essencial: balança calibrada, estadiômetro, fita métrica inelástica e um processo organizado de registro.',
            'Defina políticas de agendamento, cancelamento e retorno por escrito antes do primeiro atendimento.',
            'Use os checklists de Meu Consultório para padronizar sua rotina.',
          ]),
          a('fc-4', 'LGPD na rotina da nutricionista', 11, 'Conceitos básicos da Lei Geral de Proteção de Dados para quem lida com dados de saúde.', [
            'Dados de saúde são considerados dados pessoais sensíveis pela LGPD (Lei nº 13.709/2018) e exigem cuidados reforçados.',
            'Colete apenas o necessário, informe a finalidade, guarde com segurança e defina por quanto tempo os dados serão mantidos.',
            'Prefira softwares de atendimento que ofereçam controle de acesso e criptografia. Esta plataforma não armazena dados de pacientes.',
          ], ['Lei nº 13.709/2018 (LGPD) — texto integral no Planalto']),
        ],
      },
    ],
    quiz: [
      { id: 'q-fc-1', enunciado: 'Segundo a LGPD, informações de saúde de um paciente são classificadas como:', opcoes: ['Dados públicos', 'Dados pessoais sensíveis', 'Dados anonimizados por natureza', 'Dados sem proteção específica'], correta: 1, explicacao: 'A LGPD classifica dados referentes à saúde como dados pessoais sensíveis.', justificativa: 'Por isso exigem base legal adequada e medidas de segurança reforçadas.', referencia: 'Lei nº 13.709/2018, art. 5º, II.' },
      { id: 'q-fc-2', enunciado: 'Qual documento orienta a conduta ética e as regras de publicidade do nutricionista?', opcoes: ['Guia Alimentar para a População Brasileira', 'Código de Ética e de Conduta do Nutricionista', 'Tabela TACO', 'Diretriz da SBD'], correta: 1, explicacao: 'O Código de Ética e de Conduta (Resolução CFN nº 599/2018) traz essas orientações.', referencia: 'Resolução CFN nº 599/2018.' },
    ],
  },
  {
    id: 'primeira-consulta',
    titulo: 'Primeira consulta nutricional',
    descricao: 'Do acolhimento ao plano de próximos passos: uma estrutura de consulta clara e humana.',
    publico: 'Recém-formadas e estagiárias',
    tom: 'rosa',
    modulos: [
      {
        id: 'm1', titulo: 'Antes e durante',
        aulas: [
          a('pc-1', 'Preparação e acolhimento', 8, 'O que revisar antes da consulta e como abrir a conversa.', [
            'Revise as informações enviadas previamente e os exames disponíveis, sem formar conclusões antecipadas.',
            'Abra a consulta explicando a estrutura do encontro, o tempo disponível e como os dados serão tratados.',
            'Perguntas abertas ("O que te trouxe aqui hoje?") favorecem a escuta.',
          ], ['Modelo: Roteiro de primeira consulta (Meu Consultório)']),
          a('pc-2', 'Anamnese alimentar', 14, 'Ferramentas de avaliação do consumo e seus vieses.', [
            'Recordatório de 24 horas, diário alimentar e questionário de frequência alimentar têm objetivos e limitações diferentes.',
            'O recordatório de 24 h depende da memória e pode não representar o consumo habitual; repetições em dias não consecutivos melhoram a estimativa.',
            'Use técnicas como o Multiple-Pass Method para reduzir omissões.',
          ]),
        ],
      },
      {
        id: 'm2', titulo: 'Fechamento',
        aulas: [
          a('pc-3', 'Metas compartilhadas', 9, 'Como construir metas específicas e alcançáveis junto com a pessoa atendida.', [
            'Metas comportamentais (ex.: incluir uma fruta no lanche da tarde em 4 dias da semana) são mais fáceis de acompanhar que metas de resultado.',
            'Negocie poucas metas por vez e registre-as no modelo de metas.',
          ]),
          a('pc-4', 'Encerramento e retorno', 7, 'O que entregar ao final e como organizar o acompanhamento.', [
            'Resuma os combinados em linguagem simples e confirme o entendimento.',
            'Defina a data de retorno e o canal de contato, respeitando os limites que você estabeleceu.',
          ]),
        ],
      },
    ],
    quiz: [
      { id: 'q-pc-1', enunciado: 'Uma limitação conhecida do recordatório de 24 horas aplicado uma única vez é:', opcoes: ['Exigir equipamento caro', 'Não representar necessariamente o consumo habitual', 'Ser impossível de aplicar em adultos', 'Medir diretamente a absorção de nutrientes'], correta: 1, explicacao: 'Um único R24h reflete um dia, sujeito à variabilidade diária e à memória.', justificativa: 'Repetir em dias não consecutivos e incluir dia de fim de semana melhora a estimativa do consumo usual.' },
      { id: 'q-pc-2', enunciado: 'Qual meta é mais adequada como meta comportamental?', opcoes: ['Perder 5 kg em um mês', 'Comer melhor', 'Incluir uma porção de legumes no almoço em 5 dias da semana', 'Nunca mais comer doce'], correta: 2, explicacao: 'É específica, mensurável e depende de ações da pessoa.', justificativa: 'Metas vagas ou extremas dificultam a adesão e o acompanhamento.' },
    ],
  },
  {
    id: 'avaliacao-nutricional',
    titulo: 'Avaliação nutricional',
    descricao: 'Antropometria, composição corporal e integração de dados para uma avaliação consistente.',
    publico: 'Estudantes e nutricionistas',
    tom: 'salvia',
    modulos: [
      {
        id: 'm1', titulo: 'Indicadores',
        aulas: [
          a('an-1', 'IMC: usos e limites', 8, 'O que o IMC informa e o que ele não consegue mostrar.', [
            'O IMC é útil em vigilância populacional e triagem, mas não diferencia massa gorda de massa magra nem mostra a distribuição de gordura.',
            'Para pessoas idosas, o Ministério da Saúde adota pontos de corte diferentes dos usados para adultos (Lipschitz, 1994).',
            'Combine com circunferência da cintura e outros dados clínicos.',
          ]),
          a('an-2', 'Circunferências e relação cintura-estatura', 9, 'Indicadores simples de adiposidade central.', [
            'A circunferência da cintura e a relação cintura-estatura estão associadas a risco cardiometabólico.',
            'O ponto de corte de 0,5 para a relação cintura-estatura é frequentemente citado, mas deve ser interpretado com cautela conforme população e idade.',
          ]),
        ],
      },
      {
        id: 'm2', titulo: 'Composição corporal',
        aulas: [
          a('an-3', 'Dobras cutâneas e equações', 15, 'Como funcionam as equações de densidade corporal.', [
            'Equações como as de Jackson & Pollock estimam a densidade corporal a partir da soma de dobras, idade e sexo.',
            'A densidade é convertida em percentual de gordura por equações como a de Siri (1961), que assume densidades constantes de massa gorda e livre de gordura.',
            'Erro do avaliador e escolha da equação são as maiores fontes de imprecisão.',
          ]),
          a('an-4', 'Bioimpedância: cuidados', 10, 'Protocolo de preparo e limitações da BIA.', [
            'A bioimpedância é sensível ao estado de hidratação, alimentação recente, exercício e ciclo menstrual.',
            'Use sempre o mesmo equipamento e protocolo para comparar medidas ao longo do tempo.',
          ]),
        ],
      },
    ],
    quiz: [
      { id: 'q-an-1', enunciado: 'Qual é uma limitação do IMC?', opcoes: ['Exige exame de sangue', 'Não diferencia massa gorda de massa magra', 'Só pode ser calculado em crianças', 'Depende de bioimpedância'], correta: 1, explicacao: 'O IMC relaciona peso e estatura, sem informar a composição corporal.' },
      { id: 'q-an-2', enunciado: 'A equação de Siri converte:', opcoes: ['Soma de dobras em IMC', 'Densidade corporal em percentual de gordura', 'Peso em gasto energético', 'Cintura em risco cardiovascular'], correta: 1, explicacao: 'Siri (1961) estima %G a partir da densidade corporal.', referencia: 'Siri WE. Body composition from fluid spaces and density. In: Brozek J, Henschel A (eds). Techniques for measuring body composition. Washington: National Academy of Sciences; 1961.' },
    ],
  },
  {
    id: 'interpretacao-exames',
    titulo: 'Interpretação de exames',
    descricao: 'Raciocínio integrado para ler exames bioquímicos sem conclusões precipitadas.',
    publico: 'Estudantes dos últimos semestres e nutricionistas',
    tom: 'manteiga',
    modulos: [
      {
        id: 'm1', titulo: 'Fundamentos',
        aulas: [
          a('ie-1', 'Valores de referência não são diagnóstico', 9, 'De onde vêm os intervalos e por que variam.', [
            'Intervalos de referência costumam representar a faixa central de uma população de referência e variam por método, laboratório, idade, sexo e condição fisiológica.',
            'Um resultado fora do intervalo não significa doença, e um resultado dentro dele não exclui alterações.',
          ]),
          a('ie-2', 'Inflamação e marcadores nutricionais', 12, 'Como a resposta de fase aguda altera ferritina e albumina.', [
            'Ferritina eleva-se na inflamação; albumina tende a diminuir. Por isso, ambas devem ser lidas com um marcador inflamatório, como a PCR.',
            'A ASPEN recomenda não usar albumina e pré-albumina como marcadores do estado nutricional.',
          ]),
        ],
      },
      {
        id: 'm2', titulo: 'Na prática',
        aulas: [
          a('ie-3', 'Investigando a anemia', 13, 'Hemoglobina, índices hematimétricos e marcadores do ferro.', [
            'A anemia é um achado, não um diagnóstico etiológico. Ferro, B12, folato, inflamação e causas não nutricionais devem ser considerados.',
            'A conduta depende da causa, e a investigação é multiprofissional.',
          ]),
          a('ie-4', 'Perfil glicêmico e lipídico', 12, 'Leitura integrada de glicemia, HbA1c e lípides.', [
            'HbA1c pode estar distorcida em anemias e hemoglobinopatias.',
            'Metas lipídicas dependem da estratificação de risco cardiovascular, que é atribuição médica.',
          ]),
        ],
      },
    ],
    quiz: [
      { id: 'q-ie-1', enunciado: 'Paciente com PCR elevada e ferritina dentro do intervalo do laboratório. A interpretação mais prudente é:', opcoes: ['Estoques de ferro certamente adequados', 'A inflamação pode elevar a ferritina; deficiência de ferro não está excluída', 'A ferritina está sempre baixa na inflamação', 'PCR não tem relação com ferritina'], correta: 1, explicacao: 'Ferritina é proteína de fase aguda e pode estar falsamente normal ou elevada na inflamação.', referencia: 'WHO. Guideline on use of ferritin concentrations to assess iron status. 2020.' },
      { id: 'q-ie-2', enunciado: 'Segundo a ASPEN (2021), a albumina sérica:', opcoes: ['É o melhor marcador do estado nutricional', 'Não deve ser usada como marcador do estado nutricional', 'Só se altera por ingestão proteica', 'Substitui a avaliação antropométrica'], correta: 1, explicacao: 'Albumina reflete principalmente inflamação e gravidade da doença.', referencia: 'Evans DC et al. Nutr Clin Pract. 2021;36(1):22-28.' },
    ],
  },
  {
    id: 'clinica-pratica',
    titulo: 'Nutrição clínica na prática',
    descricao: 'Triagem, diagnóstico de desnutrição e cuidado nutricional em doenças crônicas.',
    publico: 'Nutricionistas em atendimento',
    tom: 'oliva',
    modulos: [
      { id: 'm1', titulo: 'Triagem e diagnóstico', aulas: [
        a('cp-1', 'Triagem de risco nutricional', 10, 'Ferramentas validadas e quando usar cada uma.', ['NRS-2002 é amplamente usada em hospitais; MUST na comunidade; MNA-SF em idosos.', 'A triagem identifica risco; o diagnóstico requer avaliação completa.']),
        a('cp-2', 'Critérios GLIM', 12, 'Estrutura de diagnóstico de desnutrição em adultos.', ['Pelo menos um critério fenotípico e um etiológico.', 'Veja o conteúdo completo na Central Clínica.']),
      ] },
      { id: 'm2', titulo: 'Doenças crônicas', aulas: [
        a('cp-3', 'Diabetes tipo 2', 12, 'Terapia nutricional individualizada.', ['Não existe distribuição ideal única de macronutrientes.', 'Integre a conduta ao tratamento medicamentoso.']),
        a('cp-4', 'Hipertensão e padrão DASH', 10, 'Padrão alimentar com evidência para redução pressórica.', ['O padrão DASH enfatiza frutas, hortaliças, laticínios com baixo teor de gordura e redução de sódio.', 'Ensaio original: Appel LJ et al. N Engl J Med. 1997;336(16):1117-24.']),
      ] },
    ],
    quiz: [
      { id: 'q-cp-1', enunciado: 'Pelos critérios GLIM, o diagnóstico de desnutrição exige:', opcoes: ['Apenas IMC baixo', 'Ao menos um critério fenotípico e um etiológico', 'Albumina baixa', 'Dois critérios etiológicos'], correta: 1, explicacao: 'O consenso combina fenótipo e etiologia.', referencia: 'Cederholm T et al. Clin Nutr. 2019;38(1):1-9.' },
    ],
  },
  {
    id: 'esportiva',
    titulo: 'Nutrição esportiva',
    descricao: 'Energia, proteína e periodização nutricional para pessoas ativas.',
    publico: 'Estudantes e nutricionistas',
    tom: 'salvia',
    modulos: [
      { id: 'm1', titulo: 'Energia', aulas: [
        a('ne-1', 'Disponibilidade energética', 11, 'O conceito de baixa disponibilidade energética (LEA) e REDs.', ['Disponibilidade energética é a energia ingerida menos o gasto do exercício, relativa à massa livre de gordura.', 'O consenso do COI de 2023 descreve a Deficiência Energética Relativa no Esporte (REDs).', 'Mountjoy M et al. Br J Sports Med. 2023;57(17):1073-97.']),
        a('ne-2', 'Estimando o gasto energético', 9, 'Equações preditivas e seus limites em atletas.', ['Equações baseadas em MLG (Cunningham) podem ser mais adequadas em atletas quando há boa estimativa de composição corporal.', 'Teste na calculadora de gasto energético.']),
      ] },
      { id: 'm2', titulo: 'Macronutrientes', aulas: [
        a('ne-3', 'Proteína e distribuição', 8, 'Faixas descritas em posicionamentos.', ['Cerca de 1,2–2,0 g/kg/dia segundo ACSM/AND/DC (2016).', 'Distribuição ao longo do dia favorece a síntese proteica muscular.']),
        a('ne-4', 'Carboidratos e periodização', 10, 'Ajuste à demanda do treino.', ['Necessidades de carboidrato variam conforme volume e intensidade do treino.', 'Use a calculadora de distribuição para comparar dias de treino diferentes.']),
      ] },
    ],
    quiz: [
      { id: 'q-ne-1', enunciado: 'REDs refere-se a:', opcoes: ['Excesso de proteína na dieta', 'Deficiência energética relativa no esporte', 'Um tipo de suplemento', 'Uma equação de gasto energético'], correta: 1, explicacao: 'Síndrome decorrente da baixa disponibilidade energética.', referencia: 'Mountjoy M et al. Br J Sports Med. 2023.' },
    ],
  },
  {
    id: 'saude-mulher',
    titulo: 'Saúde da mulher',
    descricao: 'Ciclo menstrual, SOP, gestação e climatério sob a ótica nutricional.',
    publico: 'Nutricionistas em atendimento',
    tom: 'rosa',
    modulos: [
      { id: 'm1', titulo: 'Fases da vida', aulas: [
        a('sm-1', 'SOP: o que dizem as diretrizes', 10, 'Estilo de vida como pilar do cuidado.', ['A diretriz internacional de 2023 não recomenda um padrão alimentar específico sobre outro.', 'Evite abordagens centradas apenas no peso.']),
        a('sm-2', 'Climatério e menopausa', 10, 'Mudanças fisiológicas e foco em saúde óssea e cardiovascular.', ['Alterações hormonais afetam composição corporal, perfil lipídico e massa óssea.', 'Atividade física e ingestão adequada de cálcio, vitamina D e proteína são pontos frequentes de atenção.']),
      ] },
    ],
    quiz: [
      { id: 'q-sm-1', enunciado: 'Sobre padrões alimentares na SOP, a diretriz internacional de 2023 indica que:', opcoes: ['Dieta cetogênica é obrigatória', 'Não há evidência suficiente para preferir um padrão específico', 'Glúten deve ser excluído', 'Laticínios devem ser excluídos'], correta: 1, explicacao: 'A escolha deve considerar preferências e sustentabilidade.', referencia: 'Teede HJ et al. J Clin Endocrinol Metab. 2023.' },
    ],
  },
  {
    id: 'comportamento',
    titulo: 'Comportamento alimentar',
    descricao: 'Escuta, entrevista motivacional e reconhecimento de sinais de alerta.',
    publico: 'Todos os níveis',
    tom: 'manteiga',
    modulos: [
      { id: 'm1', titulo: 'Ferramentas de conversa', aulas: [
        a('ca-1', 'Entrevista motivacional: o essencial', 12, 'Perguntas abertas, afirmações, reflexões e resumos (OARS).', ['A entrevista motivacional é um estilo colaborativo de conversa para fortalecer a motivação para mudança.', 'Miller WR, Rollnick S. Motivational Interviewing. 4th ed. 2023.']),
        a('ca-2', 'Sinais de alerta e encaminhamento', 9, 'Quando o cuidado exige equipe especializada.', ['Compulsão, purgação, restrição intensa e sofrimento significativo pedem cuidado multiprofissional.', 'Encaminhar não é abandonar: combine o acompanhamento em rede.']),
      ] },
    ],
    quiz: [
      { id: 'q-ca-1', enunciado: 'Na entrevista motivacional, o acrônimo OARS em inglês representa:', opcoes: ['Objetivos, Ações, Resultados, Sucesso', 'Perguntas abertas, Afirmações, Reflexões e Resumos', 'Orientar, Avaliar, Recomendar, Supervisionar', 'Nenhuma das anteriores'], correta: 1, explicacao: 'Open questions, Affirmations, Reflections, Summaries.' },
    ],
  },
  {
    id: 'empreendedorismo',
    titulo: 'Empreendedorismo na Nutrição',
    descricao: 'Precificação, finanças e organização para um consultório sustentável.',
    publico: 'Recém-formadas e nutricionistas em atendimento',
    tom: 'oliva',
    modulos: [
      { id: 'm1', titulo: 'Finanças', aulas: [
        a('em-1', 'Como precificar sua consulta', 12, 'Da remuneração desejada ao preço médio por consulta.', ['Some remuneração desejada e custos fixos; divida por (1 − percentual de deduções) para chegar ao faturamento necessário.', 'Divida pelo número de consultas pagas previstas. Considere faltas e retornos não cobrados.', 'Teste na calculadora de precificação em Minha Carreira.']),
        a('em-2', 'Separando finanças pessoais e profissionais', 8, 'Pró-labore, reserva e controle mensal.', ['Defina um valor fixo de retirada e registre todas as receitas e despesas profissionais.', 'Mantenha uma reserva para meses de menor movimento.']),
      ] },
      { id: 'm2', titulo: 'Tributação', aulas: [
        a('em-3', 'Pessoa física ou jurídica?', 10, 'Pontos para discutir com um contador.', ['A carga tributária efetiva depende do regime (carnê-leão como autônoma, Simples Nacional, entre outros) e do faturamento.', 'Esta aula não substitui orientação contábil.']),
      ] },
    ],
    quiz: [
      { id: 'q-em-1', enunciado: 'Remuneração desejada R$ 5.000, custos fixos R$ 800, deduções de 10% e 20 consultas pagas. O preço médio por consulta é:', opcoes: ['R$ 290,00', 'R$ 319,00', 'R$ 322,22', 'R$ 350,00'], correta: 2, explicacao: 'Faturamento = 5.800 ÷ 0,9 = R$ 6.444,44; ÷ 20 = R$ 322,22.', justificativa: 'Multiplicar por 1,10 (R$ 319,00) subestima o valor, pois a dedução incide sobre o faturamento, não sobre o custo.' },
    ],
  },
  {
    id: 'marketing',
    titulo: 'Marketing para nutricionistas',
    descricao: 'Comunicação ética, posicionamento e planejamento de conteúdo.',
    publico: 'Todos os níveis',
    tom: 'rosa',
    modulos: [
      { id: 'm1', titulo: 'Posicionamento', aulas: [
        a('mk-1', 'Comunicação ética nas redes', 10, 'O que observar no Código de Ética sobre publicidade.', ['Revise as regras sobre divulgação de imagens de pacientes, promessas de resultado e associação com produtos.', 'Na dúvida, consulte o CRN da sua região.']),
        a('mk-2', 'Planejamento editorial', 9, 'Tipos de conteúdo e frequência sustentável.', ['Equilibre conteúdo educativo, de conexão, de autoridade e comercial.', 'Use o Calendário Editorial do Studio Criativo para planejar o mês.']),
      ] },
    ],
    quiz: [
      { id: 'q-mk-1', enunciado: 'Ao planejar conteúdo, uma boa prática é:', opcoes: ['Publicar apenas conteúdo comercial', 'Equilibrar conteúdos educativos, de conexão, de autoridade e comerciais', 'Prometer resultados específicos', 'Copiar conteúdos de colegas'], correta: 1, explicacao: 'Um mix equilibrado gera confiança e respeita a ética profissional.' },
    ],
  },
]

export const TODAS_AULAS = TRILHAS.flatMap(t => t.modulos.flatMap(m => m.aulas.map(au => ({ ...au, trilhaId: t.id, trilha: t.titulo, modulo: m.titulo }))))
export const TODAS_QUESTOES: (Questao & { trilhaId: string })[] = TRILHAS.flatMap(t => t.quiz.map(q => ({ ...q, trilhaId: t.id })))
