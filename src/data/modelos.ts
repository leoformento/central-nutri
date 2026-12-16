import type { Modelo } from './types'

export const CATEGORIAS_CONSULTORIO = [
  'Antes da consulta', 'Durante a consulta', 'Depois da consulta', 'Retorno', 'Acompanhamento', 'Organização profissional',
] as const

export interface ChecklistSeed { id: string; titulo: string; categoria: string; itens: string[] }

export const CHECKLISTS_PADRAO: ChecklistSeed[] = [
  { id: 'ck-pre', titulo: 'Checklist pré-consulta', categoria: 'Antes da consulta', itens: ['Preparar materiais', 'Revisar informações fornecidas', 'Conferir exames disponíveis', 'Organizar ambiente', 'Preparar equipamentos'] },
  { id: 'ck-durante', titulo: 'Checklist durante a consulta', categoria: 'Durante a consulta', itens: ['Apresentar a estrutura da consulta', 'Explicar como os dados serão tratados', 'Realizar anamnese', 'Aferir medidas com protocolo padronizado', 'Combinar metas'] },
  { id: 'ck-pos', titulo: 'Checklist pós-consulta', categoria: 'Depois da consulta', itens: ['Finalizar materiais', 'Revisar orientações', 'Organizar próximos passos', 'Programar retorno', 'Registrar tarefas administrativas'] },
  { id: 'ck-retorno', titulo: 'Checklist de retorno', categoria: 'Retorno', itens: ['Revisar metas combinadas', 'Preparar perguntas sobre dificuldades', 'Repetir medidas com o mesmo protocolo', 'Atualizar orientações'] },
  { id: 'ck-acomp', titulo: 'Acompanhamento entre consultas', categoria: 'Acompanhamento', itens: ['Definir canal e horário de contato', 'Enviar material combinado', 'Registrar dúvidas recebidas'] },
  { id: 'ck-org', titulo: 'Rotina semanal do consultório', categoria: 'Organização profissional', itens: ['Conferir agenda da semana', 'Lançar receitas e despesas', 'Planejar conteúdos', 'Revisar pendências administrativas'] },
]

export const MODELOS_CONSULTORIO: Modelo[] = [
  { id: 'mod-roteiro-1a', titulo: 'Roteiro de primeira consulta', categoria: 'Durante a consulta', descricao: 'Estrutura sugerida em etapas, com tempos aproximados.',
    texto: `ROTEIRO DE PRIMEIRA CONSULTA (modelo editável)

1. Acolhimento (5 min)
- Apresentação e estrutura da consulta
- Como os dados serão registrados e protegidos

2. Motivo da consulta e expectativas (10 min)
- "O que te trouxe aqui hoje?"
- O que a pessoa espera do acompanhamento

3. História clínica e de vida (10 min)
4. Anamnese alimentar (15 min)
5. Avaliação antropométrica (10 min)
6. Metas compartilhadas (5 min)
7. Encerramento e próximos passos (5 min)` },
  { id: 'mod-anamnese', titulo: 'Anamnese editável', categoria: 'Durante a consulta', descricao: 'Campos de anamnese para adaptar ao seu público. Não insira dados de pacientes aqui.',
    texto: `ANAMNESE (modelo — use no seu software de atendimento)

Motivo da consulta:
Histórico clínico e diagnósticos informados:
Medicamentos e suplementos em uso:
Histórico familiar relevante:
Rotina (trabalho, sono, deslocamentos):
Atividade física (tipo, frequência, duração):
Funcionamento intestinal:
Ingestão hídrica:
Preferências, aversões e restrições alimentares:
Quem prepara as refeições:
Relação com a comida (sinais de fome/saciedade, episódios de descontrole):
Recordatório de 24 h:` },
  { id: 'mod-metas', titulo: 'Modelo de metas', categoria: 'Durante a consulta', descricao: 'Metas comportamentais específicas e mensuráveis.',
    texto: `METAS ATÉ O PRÓXIMO RETORNO

Meta 1: (o quê) _______ (quando/quantas vezes) _______
Como vou saber que consegui: _______
O que pode atrapalhar e meu plano B: _______

Meta 2:
Meta 3:

Confiança para cumprir (0 a 10): ___` },
  { id: 'mod-orientacoes', titulo: 'Orientações nutricionais gerais', categoria: 'Depois da consulta', descricao: 'Base de orientações alinhada ao Guia Alimentar para a População Brasileira (2014).',
    texto: `ORIENTAÇÕES GERAIS (adapte para cada pessoa)

- Faça de alimentos in natura ou minimamente processados a base da alimentação.
- Use óleos, gorduras, sal e açúcar em pequenas quantidades ao temperar e cozinhar.
- Limite o consumo de alimentos processados.
- Evite alimentos ultraprocessados.
- Coma com regularidade e atenção, em ambientes apropriados e, sempre que possível, com companhia.

Fonte: Brasil. Ministério da Saúde. Guia alimentar para a população brasileira. 2. ed. 2014.` },
  { id: 'mod-retornos', titulo: 'Organização de retornos', categoria: 'Retorno', descricao: 'Estrutura para conduzir consultas de retorno.',
    texto: `ROTEIRO DE RETORNO

1. Como foram as últimas semanas?
2. Revisão das metas: o que funcionou, o que não funcionou e por quê
3. Novas medidas (mesmo protocolo)
4. Ajustes no plano
5. Novas metas
6. Data do próximo retorno` },
  { id: 'mod-acompanhamento', titulo: 'Modelo de acompanhamento', categoria: 'Acompanhamento', descricao: 'Mensagem de acompanhamento entre consultas.',
    texto: `Olá! Passando para saber como estão as metas que combinamos.
Lembrete das metas:
1.
2.
Se surgir alguma dúvida, me escreva até [dia/horário combinado]. Nosso retorno está marcado para [data].` },
  { id: 'mod-planejamento', titulo: 'Planejamento de atendimento', categoria: 'Organização profissional', descricao: 'Planejamento de um ciclo de acompanhamento.',
    texto: `PLANEJAMENTO DE CICLO DE ACOMPANHAMENTO

Duração do ciclo: ___ semanas
Número de consultas previstas: ___
Intervalo entre retornos: ___
Materiais a entregar em cada etapa:
- Consulta 1:
- Retorno 1:
- Retorno 2:
Indicadores a acompanhar:` },
  { id: 'mod-checklist-atend', titulo: 'Checklist de atendimento completo', categoria: 'Antes da consulta', descricao: 'Lista única para imprimir ou copiar.',
    texto: `ANTES: confirmar horário | revisar informações | preparar equipamentos
DURANTE: acolhimento | anamnese | medidas | metas
DEPOIS: orientações enviadas | retorno agendado | registros administrativos` },
]

export const CATEGORIAS_IDEIAS = ['Reels', 'Carrosséis', 'Stories', 'Posts educativos', 'Conteúdo de autoridade', 'Conteúdo de conexão', 'Conteúdo comercial'] as const

export const ROTEIROS: Modelo[] = [
  { id: 'rot-reels', titulo: 'Roteiro para Reels', categoria: 'Roteiros', descricao: 'Gancho, desenvolvimento e chamada para ação em até 60 s.',
    texto: `ROTEIRO DE REELS
Tema:
Gancho (0–3 s):
Contexto (3–10 s):
Ponto principal 1:
Ponto principal 2:
Fechamento / CTA:
Legenda na tela:
Áudio:
Fonte científica citada (se houver):` },
  { id: 'rot-carrossel', titulo: 'Estrutura de carrossel', categoria: 'Roteiros', descricao: 'Sequência de 7 telas.',
    texto: `CARROSSEL — 7 TELAS
1. Capa (promessa clara, sem exageros):
2. Problema ou dúvida comum:
3. Explicação 1:
4. Explicação 2:
5. Exemplo prático:
6. Resumo:
7. CTA (salvar, compartilhar, comentar):
Referência:` },
  { id: 'rot-legenda', titulo: 'Modelo de legenda', categoria: 'Roteiros', descricao: 'Estrutura de legenda com chamada para ação.',
    texto: `Primeira linha (gancho):

Desenvolvimento (2–4 parágrafos curtos):

Chamada para ação:

Observação: conteúdo educativo, não substitui atendimento individual.` },
  { id: 'rot-mensal', titulo: 'Calendário mensal (rascunho)', categoria: 'Planejamento', descricao: 'Distribuição de temas por semana.',
    texto: `MÊS: ________
Semana 1 — tema: ______ | formatos: ______
Semana 2 — tema: ______ | formatos: ______
Semana 3 — tema: ______ | formatos: ______
Semana 4 — tema: ______ | formatos: ______
Datas comemorativas relevantes:` },
  { id: 'rot-campanha', titulo: 'Planejamento de campanha', categoria: 'Planejamento', descricao: 'Para lançamentos ou abertura de agenda.',
    texto: `CAMPANHA: ________
Objetivo:
Público:
Período:
Oferta:
Fase 1 — aquecimento (conteúdos):
Fase 2 — abertura:
Fase 3 — encerramento:
Indicadores de acompanhamento:` },
]
