import { ArrowUpRight, Stethoscope, Calculator, GraduationCap, BriefcaseBusiness, ClipboardList, CalendarDays, Library, ShoppingBasket, Clock, Sparkles, Heart, PlayCircle } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { GlobalSearch, useAbrirItem } from '../components/GlobalSearch'
import { Badge, Card, Folha, ProgressBar, SectionTitle, Button } from '../components/ui'
import { porId, ROTULO_TIPO, CALCULADORAS } from '../data/catalogo'
import { TRILHAS, TODAS_AULAS } from '../data/academy'
import { tempoRelativo } from '../lib/format'
import type { ViewId } from '../data/types'

const PASTEL = {
  verde: { bg: '#e3ecd9', borda: '#cfdcbf', ic: '#c7d9b4', cor: '#4d6a33' },
  amarelo: { bg: '#fbf0c9', borda: '#f1e0a0', ic: '#f5dd8a', cor: '#7a5d10' },
  rosa: { bg: '#fbe3e3', borda: '#f2cccd', ic: '#f4c4c6', cor: '#8f4048' },
  azul: { bg: '#dfeaf6', borda: '#c8dbee', ic: '#bcd4ec', cor: '#34597d' },
}
type Pastel = keyof typeof PASTEL

const MODULOS: { id: ViewId; titulo: string; texto: string; icon: typeof Stethoscope; tom: Pastel }[] = [
  { id: 'clinica', titulo: 'Central Clínica', texto: 'Interpretação de exames, condutas, estudos e biblioteca clínica.', icon: Stethoscope, tom: 'verde' },
  { id: 'biblioteca', titulo: 'Biblioteca científica', texto: 'Artigos comentados por área e consulta rápida: DRIs, interações, diretrizes, legislação.', icon: Library, tom: 'azul' },
  { id: 'calculadoras', titulo: 'Calculadoras', texto: 'Ferramentas nutricionais, fórmulas e resultados explicados.', icon: Calculator, tom: 'amarelo' },
  { id: 'academy', titulo: 'Nutri Academy', texto: 'Trilhas de aprendizagem, quizzes e casos clínicos interativos.', icon: GraduationCap, tom: 'rosa' },
  { id: 'carreira', titulo: 'Minha Carreira', texto: 'Precificação, finanças e planejamento profissional.', icon: BriefcaseBusiness, tom: 'azul' },
  { id: 'consultorio', titulo: 'Meu Consultório', texto: 'Agenda de atendimentos e checklist do dia.', icon: ClipboardList, tom: 'verde' },
  { id: 'mercado', titulo: 'Mercado Saudável', texto: 'Produtos industrializados mais saudáveis por categoria, com foto e tabela nutricional.', icon: ShoppingBasket, tom: 'azul' },
  { id: 'eventos', titulo: 'Eventos da Nutrição', texto: 'Congressos, simpósios e cursos no Brasil, com datas, valores, prazos e links oficiais.', icon: CalendarDays, tom: 'amarelo' },
]

const NOVIDADES = [
  { titulo: 'Biblioteca científica e técnica', texto: 'Artigos por área e materiais de consulta rápida com fontes.', view: 'biblioteca' as ViewId, param: 'cientifica' },
  { titulo: 'Calendário de eventos', texto: 'Congressos de Nutrição de 2027, com filtros e Google Agenda.', view: 'eventos' as ViewId, param: undefined },
  { titulo: 'Simulador de precificação', texto: 'Descubra o preço médio da sua consulta.', view: 'carreira' as ViewId, param: 'precificacao' },
  { titulo: '3 casos clínicos fictícios', texto: 'Treine raciocínio clínico com feedback.', view: 'academy' as ViewId, param: 'casos' },
  { titulo: 'Interpretar resultados de exames', texto: 'Digite o valor e veja se está baixo, normal ou alto.', view: 'clinica' as ViewId, param: 'interpretar' },
]

export default function Dashboard() {
  const { perfil, navigate, recentes, usos, favoritos, progresso, progressoGeral, progressoTrilha } = useApp()
  const abrir = useAbrirItem()
  const primeiroNome = (perfil.nome || 'Nutri').split(' ')[0]

  // Continue de onde parou: próxima aula não concluída da trilha mais recente/iniciada
  const iniciadas = TRILHAS.filter(t => progressoTrilha(t.id).feitas > 0)
  const ultimaAulaRecente = recentes.map(r => r.id).find(id => id.startsWith('au-'))
  const trilhaFoco = (ultimaAulaRecente && TODAS_AULAS.find(a => 'au-' + a.id === ultimaAulaRecente)?.trilhaId) || iniciadas[0]?.id || TRILHAS[0].id
  const t = TRILHAS.find(x => x.id === trilhaFoco)!
  const proxima = t.modulos.flatMap(m => m.aulas).find(a => !progresso.aulas.includes(a.id))
  const pt = progressoTrilha(t.id)

  const maisAcessadas = Object.entries(usos)
    .filter(([id]) => porId.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, n]) => ({ item: porId.get(id)!, n }))
  const sugestoes = maisAcessadas.length ? maisAcessadas : CALCULADORAS.slice(0, 3).map(c => ({ item: porId.get(c.id)!, n: 0 })).concat([{ item: porId.get('fer-precificacao')!, n: 0 }])
  const salvos = favoritos.map(id => porId.get(id)).filter(Boolean).slice(0, 4)
  const recentesItens = recentes.filter(r => porId.has(r.id)).slice(0, 5)

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[32px] bg-oliva px-6 py-9 text-creme sm:px-10 sm:py-12 fade-in">
        <Folha className="pointer-events-none absolute -right-10 -top-6 h-72 w-72 text-creme/[.07]" />
        <Folha className="pointer-events-none absolute right-40 -bottom-24 h-56 w-56 rotate-45 text-manteiga/[.10]" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <h1 className="text-[40px] leading-[1.05] font-medium sm:text-[52px]">Olá, {primeiroNome}! <span className="text-rosa">♡</span></h1>
            <p className="mt-3 max-w-xl text-[17px] text-creme/85">Tudo o que você precisa para crescer na nutrição, em um só lugar.</p>
            <div className="mt-7 max-w-xl text-grafite"><GlobalSearch variante="hero" /></div>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              {['Ferritina', 'Mifflin', 'Precificação', 'Agenda'].map(s => (
                <span key={s} className="rounded-full bg-creme/10 px-3 py-1 text-creme/85">{s}</span>
              ))}
            </div>
          </div>
          <Card className="border-0 bg-creme/95 p-5 text-grafite sm:p-6">
            <p className="text-sm font-semibold text-grafite-2">Seu progresso de aprendizagem</p>
            <p className="num mt-1 text-[44px] leading-none font-semibold text-oliva">{progressoGeral.pct}%</p>
            <p className="mt-1 text-sm text-grafite-2">{progressoGeral.feitas} de {progressoGeral.total} aulas concluídas</p>
            <ProgressBar pct={progressoGeral.pct} className="mt-4" label="Progresso geral" />
            <div className="mt-4 flex gap-2">
              <Button tamanho="sm" onClick={() => navigate('academy')}>Ver trilhas</Button>
              <Button tamanho="sm" variante="secundario" onClick={() => navigate('perfil')}>Meu perfil</Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Módulos */}
      <section>
        <h2 className="mb-5 text-[34px] leading-tight font-medium sm:text-[40px]">Seu ecossistema</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {MODULOS.map((m, i) => {
            const Icon = m.icon
            const c = PASTEL[m.tom]
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(m.id)}
                className={`group relative flex min-h-[250px] flex-col items-start overflow-hidden rounded-[28px] border p-7 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl cursor-pointer fade-in`}
                style={{ animationDelay: `${i * 40}ms`, background: c.bg, borderColor: c.borda }}
              >
                <Icon aria-hidden className="pointer-events-none absolute -bottom-6 -right-6 size-40 opacity-[.12] transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110" style={{ color: c.cor }} strokeWidth={1.2} />
                <span className="flex size-[76px] items-center justify-center rounded-[24px] shadow-sm transition group-hover:scale-105" style={{ background: c.ic, color: c.cor }}><Icon className="size-10" strokeWidth={1.6} /></span>
                <span className="serif mt-6 text-[30px] leading-tight font-medium" style={{ color: c.cor }}>{m.titulo}</span>
                <span className="relative mt-2 max-w-[30ch] text-[16px] text-grafite-2">{m.texto}</span>
                <span className="absolute right-6 top-6 flex size-10 items-center justify-center rounded-full bg-white/70 transition group-hover:bg-white" style={{ color: c.cor }}><ArrowUpRight className="size-5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* Continue */}
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-oliva"><PlayCircle className="size-[18px]" /> Continue de onde parou</div>
          <h3 className="mt-3 text-[26px] leading-tight">{t.titulo}</h3>
          <p className="mt-1 text-grafite-2">{proxima ? <>Próxima aula: <strong className="text-grafite">{proxima.titulo}</strong> · {proxima.duracao} min</> : 'Todas as aulas desta trilha foram concluídas. Que tal o quiz?'}</p>
          <div className="mt-5 flex items-center gap-3">
            <ProgressBar pct={pt.pct} className="flex-1" label={`Progresso em ${t.titulo}`} />
            <span className="num text-sm font-semibold">{pt.pct}%</span>
          </div>
          <Button className="mt-5" onClick={() => navigate('academy', proxima ? 'au-' + proxima.id : 'tr-' + t.id)}>{proxima ? 'Continuar aula' : 'Abrir trilha'}</Button>
        </Card>

        {/* Novidades */}
        <Card className="bg-manteiga-2 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#6b5617]"><Sparkles className="size-[18px]" /> Novidades</div>
          <ul className="mt-3 divide-y divide-manteiga">
            {NOVIDADES.map(n => (
              <li key={n.titulo}>
                <button type="button" onClick={() => navigate(n.view, n.param)} className="group flex w-full items-center gap-3 py-3 text-left cursor-pointer">
                  <span className="flex-1"><span className="block font-semibold">{n.titulo}</span><span className="text-[14px] text-grafite-2">{n.texto}</span></span>
                  <ArrowUpRight className="size-4 text-grafite-2 transition group-hover:text-oliva" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Lista titulo={maisAcessadas.length ? 'Ferramentas mais acessadas' : 'Ferramentas para começar'} icon={<Calculator className="size-[18px]" />}
          itens={sugestoes.map(({ item, n }) => ({ id: item.id, titulo: item.titulo, sub: n ? `${n} acesso${n > 1 ? 's' : ''}` : ROTULO_TIPO[item.tipo], on: () => abrir(item) }))}
          vazio="" />
        <Lista titulo="Materiais salvos" icon={<Heart className="size-[18px]" />}
          itens={salvos.map(i => ({ id: i!.id, titulo: i!.titulo, sub: ROTULO_TIPO[i!.tipo], on: () => abrir(i!) }))}
          vazio="Toque no coração de qualquer conteúdo para salvá-lo aqui."
          rodape={favoritos.length > 4 ? <button type="button" className="text-sm font-semibold text-oliva hover:underline cursor-pointer" onClick={() => navigate('biblioteca', 'acervo')}>Ver todos ({favoritos.length})</button> : undefined} />
        <Lista titulo="Acessos recentes" icon={<Clock className="size-[18px]" />}
          itens={recentesItens.map(r => { const i = porId.get(r.id)!; return { id: r.id, titulo: i.titulo, sub: tempoRelativo(r.ts), on: () => abrir(i) } })}
          vazio="Seus acessos recentes aparecerão aqui." />
      </section>

      <section>
        <SectionTitle acao={<Button variante="fantasma" tamanho="sm" onClick={() => navigate('academy')}>Todas as trilhas</Button>}>Progresso de aprendizagem</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(iniciadas.length ? iniciadas : TRILHAS.slice(0, 3)).slice(0, 6).map(tr => {
            const p = progressoTrilha(tr.id)
            return (
              <button key={tr.id} type="button" onClick={() => navigate('academy', 'tr-' + tr.id)} className="card flex flex-col gap-3 p-5 text-left transition hover:shadow-md cursor-pointer">
                <div className="flex items-start justify-between gap-2"><span className="font-semibold">{tr.titulo}</span>{p.pct === 100 && <Badge tom="oliva">Concluída</Badge>}</div>
                <div className="flex items-center gap-3"><ProgressBar pct={p.pct} className="flex-1" tom={tr.tom === 'rosa' ? 'rosa' : 'oliva'} /><span className="num text-sm font-semibold">{p.pct}%</span></div>
                <span className="text-[13px] text-grafite-2">{p.feitas} de {p.total} atividades</span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function Lista({ titulo, icon, itens, vazio, rodape }: { titulo: string; icon: React.ReactNode; itens: { id: string; titulo: string; sub: string; on: () => void }[]; vazio: string; rodape?: React.ReactNode }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-oliva">{icon} {titulo}</div>
      {itens.length === 0 ? (
        <p className="mt-4 text-[15px] text-grafite-2">{vazio}</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {itens.map(i => (
            <li key={i.id}>
              <button type="button" onClick={i.on} className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-creme cursor-pointer">
                <span className="truncate font-semibold">{i.titulo}</span>
                <span className="shrink-0 text-[13px] text-grafite-2">{i.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {rodape && <div className="mt-2 px-2">{rodape}</div>}
    </Card>
  )
}
