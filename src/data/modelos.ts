import type { Modelo } from './types'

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
