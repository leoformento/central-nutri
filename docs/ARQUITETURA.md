# Arquitetura e decisões técnicas

## Por que SPA com Vite (e não Next.js) no MVP
- Sem backend ainda: uma SPA estática roda em qualquer hospedagem (Vercel, Netlify, GitHub Pages, S3) sem servidor.
- `base: './'` permite servir de qualquer subcaminho.
- Migração futura para Next.js é direta: as páginas são componentes isolados e os dados vêm de `src/data` e `lib/storage`.

## Navegação
Rotas por hash (`#inicio`, `#clinica`, …) com estado em `AppContext`. Parâmetros internos (abrir um exame, uma aula) são passados por `navigate(view, param)`. Cada área é carregada sob demanda (code-splitting).

## Persistência
`lib/storage.ts` define a interface `StorageDriver`. Hoje: `localDriver` (localStorage, prefixo `cn:v1:`). Todas as telas usam `usePersistentState(chave, inicial)`.
Para a nuvem: implementar um driver de API (ex.: Supabase/Postgres) com as mesmas operações e sincronização por usuário. Chaves usadas: `favoritos`, `recentes`, `usos`, `progresso`, `perfil`, `notificacoes`, `calc:*`, `fin:*`, `carreira:*`, `studio:*`, `consultorio:*`, `modelo:*`, `composicao:registros`.

## Conteúdo
- Conteúdos em `src/data/*.ts` com tipos em `types.ts` (título, categoria, resumo, seções, referências, limitações, `revisao {data, responsavel, status}`).
- Todo conteúdo atual está como `status: 'rascunho'`, `responsavel: 'Revisão técnica pendente'`. Antes de venda: revisão por nutricionista com CRN ativo, identificado(a) no campo `responsavel`.
- Exames **não** exibem valores de referência por decisão editorial. Se forem incluídos, adicionar ao tipo `Exame` um campo `valoresReferencia: { populacao, unidade, faixa, fonte, limitacoes }[]`.
- Próximo passo natural: mover conteúdos para um CMS (Sanity, Strapi, Payload) com fluxo de revisão e versionamento.

## Segurança, LGPD e acessibilidade
- Nenhum dado de paciente é solicitado; avisos nas áreas de risco (consultório, composição corporal).
- Casos clínicos 100% fictícios. Nenhuma ferramenta gera diagnóstico ou prescrição.
- Acessibilidade: navegação por teclado, foco visível, `aria-*` em abas, rádios, toggles e diálogos, alvos de toque ≥ 44 px, respeito a `prefers-reduced-motion`.

## Depende de integração futura (não simulado)
| Recurso | O que falta |
|---|---|
| Login real | Provedor de autenticação (Supabase Auth, Clerk, Auth0) + driver de storage remoto |
| Sincronização entre dispositivos | Banco de dados + API por usuário |
| Assinaturas e pagamentos | Stripe / Mercado Pago / Pagar.me + webhooks + controle de acesso por plano |
| Área de membros / conteúdos exclusivos | Campo `plano` nos conteúdos + middleware de autorização |
| Upload de PDFs e materiais | Armazenamento de arquivos (S3, Supabase Storage) |
| Integração com Canva | App registrado no Canva Developers + OAuth (hoje: apenas links) |
| Notificações reais (e-mail/push) | Serviço de e-mail e jobs agendados |
| Atualização automática do calendário de eventos | Banco de dados (ou repositório) + rotina semanal agendada com acesso à internet. Ver `docs/AUTOMACAO-EVENTOS.md` |
| Curadoria automática da biblioteca científica | Rotina agendada com acesso a PubMed/Crossref/medRxiv + banco de dados + tela de validação. Ver `docs/AUTOMACAO-BIBLIOTECA.md` |
| Assistente de IA da biblioteca | Servidor + API do Claude + busca nos materiais validados, com citações obrigatórias (fora do MVP: sem IA clínica) |
| Resumo semanal por e-mail | Serviço de e-mail + cadastro de assinantes |
| Descontos de eventos para membros | Parcerias formais com organizadores |
| Comunidade moderada | Backend, moderação e termos de uso |
