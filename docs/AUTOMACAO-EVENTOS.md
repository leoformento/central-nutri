# Calendário de eventos — rotina semanal de atualização

## Como funciona hoje (MVP)

- A base fica em `src/data/eventos.json`, versionada junto com o código. Ela é a "base de dados" desta primeira versão.
- O app lê esse arquivo no build. Favoritos, alertas de prazo, avisos de lote e avisos de "mudou desde sua última visita" funcionam no navegador (localStorage).
- `npm run eventos:validar` confere cada registro (datas ISO, UF, link https, fonte obrigatória, modalidade, tipo, status) e procura duplicatas (nome sem ano + mês de início + UF).

**O prompt sozinho não atualiza nada.** A automação precisa de três coisas:

1. **Uma rotina agendada** (por exemplo, uma tarefa semanal do Claude Code ou um job de CI) com **acesso à internet** aos sites dos eventos. A sessão em que este MVP foi construído não conseguia abrir esses sites (a rede bloqueava), por isso todos os eventos estão como "a confirmar".
2. **Acesso de escrita** ao repositório (ou a um banco de dados) para salvar o `eventos.json` atualizado.
3. **Publicação** de uma nova versão do app depois da atualização (build + deploy).

Quando houver backend, troque o JSON por uma tabela `eventos` com os mesmos campos e um histórico (`eventos_versoes`) para registrar o que mudou.

## Esquema de cada evento

| Campo | Tipo | Observação |
|---|---|---|
| `id` | texto | estável, ex.: `connae-2027` |
| `nome` | texto | nome oficial |
| `tipo` | `congresso` \| `simposio` \| `feira` \| `curso` | |
| `areas` | lista de textos | ex.: `["Clínica", "Esportiva"]` |
| `dataInicio`, `dataFim` | `AAAA-MM-DD` | |
| `cidade`, `uf` | texto, sigla | |
| `modalidade` | `presencial` \| `online` \| `hibrida` \| `nao-informada` | |
| `valor` | texto ou `null` | como o organizador divulga; `null` se não verificado |
| `lotes` | `[{ nome, ate, valor }]` | `ate` em `AAAA-MM-DD`; `valor` número ou `null` |
| `prazoInscricao` | `AAAA-MM-DD` ou `null` | |
| `linkOficial` | URL https | site do organizador |
| `status` | `confirmado` \| `a-confirmar` \| `adiado` \| `cancelado` | `confirmado` só se conferido no site oficial |
| `origem` | `site-oficial` \| `terceiros` | de onde veio a data |
| `fontes` | `[{ titulo, url }]` | ao menos uma |
| `observacao` | texto | conflitos, limitações |
| `verificadoEm` | `AAAA-MM-DD` | data da última conferência |

## Prompt permanente da rotina semanal

> Você mantém o calendário de eventos da Nutrição da Central Nutri, no arquivo `src/data/eventos.json`. Siga estas regras sem exceção:
>
> 1. **Busque** congressos nacionais e regionais, simpósios, jornadas, encontros científicos, feiras de nutrição e saúde, workshops e cursos de Nutrição no Brasil, presenciais, online e híbridos, nos próximos 18 meses.
> 2. **Verifique** cada evento no site oficial do organizador: nome, datas, cidade/UF, modalidade, valores e lotes, prazo de inscrição e link oficial. Só marque `status: "confirmado"` se você abriu a página oficial e viu os dados. Se a informação vier só de calendário de terceiros, use `origem: "terceiros"` e `status: "a-confirmar"`.
> 3. **Detecte mudanças e cancelamentos**: compare com o registro atual. Atualize datas, valores e lotes; marque `adiado` ou `cancelado` quando o organizador anunciar. Nunca apague um evento cancelado: mude o status.
> 4. **Remova duplicatas**: mesmo evento com nomes diferentes vira um registro só (mantenha o `id` mais antigo).
> 5. **Não invente**: se um campo não estiver publicado, use `null` e explique em `observacao`. Cite sempre as fontes em `fontes`. Atualize `verificadoEm` e o `atualizadoEm` do arquivo.
> 6. Rode `npm run eventos:validar` e `npm run build`. Se algo falhar, corrija ou reverta o registro com problema.
> 7. Faça commit com um resumo: eventos novos, alterados, cancelados e removidos por duplicata.

## Evoluções previstas

- Filtros por estado e especialidade, favoritos, alerta de encerramento de inscrição, aviso de mudança de lote e link para o Google Agenda: **já no MVP** (alertas só dentro do app).
- Alertas por e-mail ou push: dependem de conta de usuária e servidor.
- Descontos para membros: dependem de parcerias com organizadores.
