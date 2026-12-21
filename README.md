# Central Nutri — MVP

Plataforma web de educação, ferramentas e organização profissional para estudantes de Nutrição e nutricionistas.

## Rodar localmente

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes das fórmulas (vitest)
npm run biblioteca:validar  # valida src/data/artigos.json e a consulta rápida
npm run eventos:validar  # valida src/data/eventos.json (campos e duplicatas)
npm run build    # build de produção em dist/
```

## Stack
React 19 + TypeScript (strict) + Tailwind CSS v4 + Vite. Ícones: lucide-react. Sem backend nesta versão.

## Estrutura
```
src/
  lib/calc.ts         fórmulas puras (energia, macros, IMC, dobras, precificação, conversões) + testes
  lib/eventos.ts      regras do calendário de eventos (prazos, lotes, Google Agenda, duplicatas)
  data/artigos.json   biblioteca científica (artigos comentados, rascunho até validação)
  data/consulta.ts    biblioteca de consulta rápida (12 materiais com fontes)
  data/eventos.json   base de eventos da Nutrição (atualizada pela rotina semanal)
  lib/storage.ts      camada de persistência (driver localStorage, trocável por API)
  store/AppContext.tsx  navegação, favoritos, progresso, perfil, notificações, toasts
  data/               conteúdos (clínica, exames, trilhas, casos, modelos) + catálogo de busca
  components/         Layout (menu lateral/mobile), busca global, UI base, modelo editável
  pages/              uma página por módulo (carregadas sob demanda)
```
Veja `docs/ARQUITETURA.md` para decisões técnicas e o que depende de integração futura.
