# Biblioteca científica — curadoria periódica e validação

## Como funciona hoje (MVP)

- **Biblioteca científica:** `src/data/artigos.json`. Acervo inicial de 14 estudos de referência, cobrindo as 9 áreas, com dados bibliográficos conferidos em registros indexados (PubMed e páginas das revistas). Todos os resumos estão como **rascunho** (`validacao.status = "rascunho"`).
- **Consulta rápida:** `src/data/consulta.ts`. São 12 materiais, um por categoria, cada um com fontes, data de atualização e autoria. Todos aguardam revisão técnica.
- **No navegador:** busca com sinônimos, filtros por área e tipo de estudo, favoritos, áreas seguidas e avisos no sino quando entram artigos novos. Há também um resumo semanal para copiar.
- **Validador:** `npm run biblioteca:validar` confere cada artigo (DOI, datas, área, desenho, achados, limitações) e procura ids e DOIs repetidos. Também confere se toda tabela da consulta rápida está completa.

## Fluxo editorial (validação antes de publicar)

```
busca automática → rascunho (status "rascunho") → revisão da equipe → status "validado" (por, em) → destaque como validado
```

- A rotina **nunca** marca um artigo como `validado`. Só uma pessoa da equipe técnica faz isso, informando `por` (nome e CRN) e `em` (data).
- Na interface, o filtro "Só resumos validados" mostra apenas o que passou pela equipe.
- Se a equipe preferir **não exibir rascunhos** aos assinantes, basta filtrar `validacao.status === "validado"` na página. Isso fica pronto quando houver revisoras definidas.

## O que falta para automatizar

1. **Uma rotina agendada** (tarefa semanal do Claude Code ou job de CI) com acesso à internet a: PubMed/NCBI E-utilities, Crossref, medRxiv/bioRxiv (para preprints) e páginas das revistas.
2. **Um banco de dados ou repositório com permissão de escrita.** Com backend, o JSON vira uma tabela `artigos` com histórico de versões e uma fila `validacoes`.
3. **Uma tela interna de validação** para a equipe aprovar, editar ou recusar rascunhos. Ela depende de login real.
4. **Para o resumo semanal por e-mail:** um serviço de e-mail e o cadastro das assinantes.
5. **Para o assistente de IA:**
   - servidor com a API do Claude e busca nos materiais validados (RAG);
   - respostas sempre com citação dos materiais;
   - proibição de diagnóstico e de prescrição automática.
   Fica fora do MVP, que não inclui IA clínica.

## Prompt permanente da rotina

> Você faz a curadoria da Biblioteca científica da Central Nutri (`src/data/artigos.json`). Regras obrigatórias:
>
> 1. **Busque** publicações dos últimos 7 dias em revistas de nutrição e saúde de alto impacto (por exemplo: The Lancet, NEJM, BMJ, JAMA, Am J Clin Nutr, Br J Sports Med, Int J Eat Disord, Clin Nutr, Nutrients só quando houver relevância clara) e em preprints (medRxiv). Use PubMed e Crossref para confirmar os metadados.
> 2. **Selecione** no máximo 10 por semana, priorizando ensaios randomizados, revisões sistemáticas e diretrizes com aplicação prática nas áreas: clínica, esportiva, comportamento alimentar, saúde da mulher, materno-infantil, saúde intestinal, envelhecimento, emagrecimento e metabolismo, saúde pública.
> 3. **Para cada artigo**, preencha todos os campos do esquema: título original e traduzido, revista, mês e ano, citação, DOI, área, desenho, situação (`publicado`, `online-first` ou `preprint`), resumo em português, principais achados com números do próprio artigo, limitações, aplicações práticas e tags.
> 4. **Não invente nada:** cada número deve estar no resumo ou no texto do artigo. Se não conseguir verificar, não inclua o artigo. Nunca crie DOI.
> 5. Preprint usa `desenho: "preprint"` e `situacao: "preprint"`, e o resumo deve dizer que ainda não foi revisado por pares.
> 6. As aplicações práticas devem ser sugestões educativas: sem diagnóstico, sem dose individual, sem substituir a avaliação profissional.
> 7. Todo artigo entra com `validacao.status = "rascunho"`, `adicionadoEm` e `verificadoEm` com a data de hoje. Atualize `atualizadoEm` do arquivo.
> 8. Não duplique: confira DOI e título antes de incluir.
> 9. Rode `npm run biblioteca:validar` e `npm run build`. Se algo falhar, corrija ou remova o registro com problema.
> 10. Faça commit com a lista de artigos adicionados por área, para a equipe revisar.
