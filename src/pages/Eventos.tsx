import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  CalendarDays, MapPin, Ticket, Clock, ExternalLink, CalendarPlus, Filter, List, ChevronLeft, ChevronRight,
  BellRing, Plus, Trash2, Search, Sparkles, RefreshCw, Info,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, hojeISO, uid } from '../lib/storage'
import { normalizar } from '../lib/format'
import { BASE_EVENTOS, EVENTOS } from '../data/eventos'
import {
  type Evento, type Modalidade, type TipoEvento, TIPOS_EVENTO, MODALIDADES, UFS,
  situacaoPrazo, loteAtual, jaPassou, linkGoogleAgenda, assinatura, descreverMudancas,
} from '../lib/eventos'
import { PageHeader, Card, Badge, Button, FavButton, Aviso, Modal, Field, Tabs, Vazio, Confirmar, SectionTitle, cx } from '../components/ui'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const dm = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return { d, m } }
const dataBR = (iso: string) => iso.split('-').reverse().join('/')

function periodo(e: Evento) {
  const a = dm(e.dataInicio), b = dm(e.dataFim), ano = e.dataInicio.slice(0, 4)
  if (e.dataInicio === e.dataFim) return `${a.d} de ${MESES[a.m - 1]} de ${ano}`
  if (a.m === b.m) return `${a.d} a ${b.d} de ${MESES[a.m - 1]} de ${ano}`
  return `${a.d} de ${MESES[a.m - 1]} a ${b.d} de ${MESES[b.m - 1]} de ${ano}`
}

type Visao = 'lista' | 'calendario'
type Alerta = { chave: string; evento: Evento; texto: string; tom: 'rosa' | 'manteiga' }

const favId = (e: Evento) => 'ev-' + e.id

export default function Eventos() {
  const { param, isFav, notificar, toast } = useApp()
  const hoje = hojeISO()
  const [meus, setMeus] = usePersistentState<Evento[]>('eventos:meus', [])
  const [visao, setVisao] = usePersistentState<Visao>('eventos:visao', 'lista')
  const [alertados, setAlertados] = usePersistentState<string[]>('eventos:alertados', [])
  const [assinaturas, setAssinaturas] = usePersistentState<Record<string, string>>('eventos:assinaturas', {})

  const [busca, setBusca] = useState('')
  const [uf, setUf] = useState('')
  const [area, setArea] = useState('')
  const [modalidade, setModalidade] = useState<Modalidade | ''>('')
  const [tipo, setTipo] = useState<TipoEvento | ''>('')
  const [quando, setQuando] = useState<'proximos' | 'todos'>('proximos')
  const [soFav, setSoFav] = useState(false)
  const [aberto, setAberto] = useState<Evento | null>(() => (param?.startsWith('ev-') ? EVENTOS.find(e => favId(e) === param) ?? null : null))
  const [novo, setNovo] = useState(false)
  const [excluir, setExcluir] = useState<Evento | null>(null)

  const todos = useMemo(() => [...EVENTOS, ...meus].sort((a, b) => a.dataInicio.localeCompare(b.dataInicio)), [meus])
  const areas = useMemo(() => [...new Set(todos.flatMap(e => e.areas))].sort((a, b) => a.localeCompare(b)), [todos])
  const ufsUsadas = useMemo(() => UFS.filter(u => todos.some(e => e.uf === u)), [todos])
  const ehFav = (e: Evento) => e.origem === 'usuario' || isFav(favId(e))

  // Mudanças nos eventos favoritos desde a última visita (comparando a "assinatura" salva).
  const [mudancas] = useState(() => EVENTOS
    .filter(e => isFav(favId(e)) && assinaturas[e.id] && assinaturas[e.id] !== assinatura(e))
    .map(e => ({ e, itens: descreverMudancas(assinaturas[e.id], e) })))
  useEffect(() => {
    setAssinaturas(Object.fromEntries(EVENTOS.map(e => [e.id, assinatura(e)])))
  }, [setAssinaturas])

  // Alertas de prazo e de lote, só para eventos favoritos (ou adicionados pela usuária).
  const alertas = useMemo<Alerta[]>(() => {
    const out: Alerta[] = []
    for (const e of todos) {
      if (!ehFav(e) || jaPassou(e, hoje) || e.status === 'cancelado') continue
      const s = situacaoPrazo(e, hoje)
      if (s.tipo === 'hoje') out.push({ chave: `${e.id}:prazo:${e.prazoInscricao}:0`, evento: e, texto: 'As inscrições encerram hoje.', tom: 'rosa' })
      else if (s.tipo === 'aberto' && s.urgente) out.push({ chave: `${e.id}:prazo:${e.prazoInscricao}:7`, evento: e, texto: `As inscrições encerram em ${s.dias} ${s.dias === 1 ? 'dia' : 'dias'} (${dataBR(e.prazoInscricao!)}).`, tom: 'rosa' })
      const l = loteAtual(e, hoje)
      if (l.vigente && l.diasParaVirar !== null && l.diasParaVirar <= 7) {
        out.push({ chave: `${e.id}:lote:${l.vigente.ate}`, evento: e, texto: l.diasParaVirar === 0 ? `O lote “${l.vigente.nome}” termina hoje. Depois disso o valor pode mudar.` : `O lote “${l.vigente.nome}” termina em ${l.diasParaVirar} ${l.diasParaVirar === 1 ? 'dia' : 'dias'}. Depois disso o valor pode mudar.`, tom: 'manteiga' })
      } else if (!l.vigente && l.virouRecentemente) {
        out.push({ chave: `${e.id}:lote-virou`, evento: e, texto: 'O último lote informado já terminou. Confira o valor atual no site oficial.', tom: 'manteiga' })
      }
    }
    return out
  }, [todos, hoje, isFav])

  // Cada alerta vira notificação uma única vez.
  useEffect(() => {
    const novos = alertas.filter(a => !alertados.includes(a.chave))
    if (!novos.length) return
    novos.forEach(a => notificar({ titulo: a.evento.nome, texto: a.texto, view: 'eventos', param: a.evento.origem === 'usuario' ? undefined : favId(a.evento) }))
    setAlertados([...alertados, ...novos.map(a => a.chave)])
  }, [alertas, alertados, notificar, setAlertados])

  const filtrados = useMemo(() => {
    const q = normalizar(busca.trim())
    return todos.filter(e =>
      (quando === 'todos' || !jaPassou(e, hoje)) &&
      (!uf || e.uf === uf) &&
      (!area || e.areas.includes(area)) &&
      (!modalidade || e.modalidade === modalidade) &&
      (!tipo || e.tipo === tipo) &&
      (!soFav || ehFav(e)) &&
      (!q || normalizar(`${e.nome} ${e.cidade} ${e.uf} ${e.areas.join(' ')}`).includes(q)))
  }, [todos, busca, uf, area, modalidade, tipo, quando, soFav, hoje, isFav])

  const filtrosAtivos = [busca, uf, area, modalidade, tipo].filter(Boolean).length + (soFav ? 1 : 0) + (quando === 'todos' ? 1 : 0)
  const limpar = () => { setBusca(''); setUf(''); setArea(''); setModalidade(''); setTipo(''); setSoFav(false); setQuando('proximos') }

  return (
    <div className="space-y-7">
      <PageHeader
        titulo="Eventos da Nutrição"
        subtitulo="Congressos, simpósios, feiras e cursos de Nutrição no Brasil, com data, local, valor, prazo e link oficial."
        icon={<CalendarDays className="size-6" />}
        tom="manteiga"
      >
        <div className="rounded-2xl bg-white/70 px-4 py-3 text-sm">
          <p className="font-semibold">Última verificação</p>
          <p className="num text-grafite-2">{dataBR(BASE_EVENTOS.atualizadoEm)} · {EVENTOS.length} eventos</p>
        </div>
      </PageHeader>

      <Aviso titulo="Datas e valores a confirmar">
        Organizadores mudam datas, lotes e valores. Os dados abaixo foram levantados por busca na web e <strong>não foram conferidos diretamente nos sites oficiais</strong>. Antes de se inscrever ou comprar passagem, confira no link oficial de cada evento.
      </Aviso>

      {(alertas.length > 0 || mudancas.length > 0) && (
        <Card className="border-rosa bg-rosa-2/60 p-5" aria-live="polite">
          <p className="flex items-center gap-2 font-semibold"><BellRing className="size-[18px] text-rosa-escuro" /> Alertas dos seus eventos</p>
          <ul className="mt-3 space-y-2">
            {mudancas.map(({ e, itens }) => (
              <li key={'m-' + e.id}>
                <button type="button" onClick={() => setAberto(e)} className="flex w-full items-start gap-2 rounded-xl bg-white/80 px-3 py-2 text-left text-[14px] cursor-pointer hover:bg-white">
                  <RefreshCw className="mt-0.5 size-4 shrink-0 text-oliva" />
                  <span><strong>{e.nome}</strong>: atualizado desde sua última visita ({itens.join(', ')}).</span>
                </button>
              </li>
            ))}
            {alertas.map(a => (
              <li key={a.chave}>
                <button type="button" onClick={() => setAberto(a.evento)} className="flex w-full items-start gap-2 rounded-xl bg-white/80 px-3 py-2 text-left text-[14px] cursor-pointer hover:bg-white">
                  <Clock className={cx('mt-0.5 size-4 shrink-0', a.tom === 'rosa' ? 'text-rosa-escuro' : 'text-[#8a6d12]')} />
                  <span><strong>{a.evento.nome}</strong>: {a.texto}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Filtros */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-semibold"><Filter className="size-[18px] text-oliva" /> Filtrar eventos</p>
          <div className="flex flex-wrap items-center gap-2">
            {filtrosAtivos > 0 && <Button variante="fantasma" tamanho="sm" onClick={limpar}>Limpar filtros</Button>}
            <Button tamanho="sm" variante="secundario" icon={<Plus className="size-4" />} onClick={() => setNovo(true)}>Adicionar evento</Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-grafite-2" />
            <input aria-label="Buscar evento" className="field" style={{ paddingLeft: 40 }} placeholder="Buscar por nome, cidade ou área" value={busca} onChange={e => setBusca(e.target.value)} />
          </div>
          <select aria-label="Estado" className="field" value={uf} onChange={e => setUf(e.target.value)}>
            <option value="">Estado</option>
            {ufsUsadas.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <select aria-label="Área da nutrição" className="field" value={area} onChange={e => setArea(e.target.value)}>
            <option value="">Área</option>
            {areas.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select aria-label="Modalidade" className="field" value={modalidade} onChange={e => setModalidade(e.target.value as Modalidade | '')}>
            <option value="">Modalidade</option>
            {(['presencial', 'online', 'hibrida'] as Modalidade[]).map(m => <option key={m} value={m}>{MODALIDADES[m]}</option>)}
          </select>
          <select aria-label="Tipo de evento" className="field" value={tipo} onChange={e => setTipo(e.target.value as TipoEvento | '')}>
            <option value="">Tipo</option>
            {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map(t => <option key={t} value={t}>{TIPOS_EVENTO[t]}</option>)}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Chip ativo={quando === 'proximos'} onClick={() => setQuando('proximos')}>Próximos</Chip>
          <Chip ativo={quando === 'todos'} onClick={() => setQuando('todos')}>Incluir passados</Chip>
          <Chip ativo={soFav} onClick={() => setSoFav(v => !v)}>Só meus favoritos</Chip>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-grafite-2" aria-live="polite"><span className="num font-semibold text-grafite">{filtrados.length}</span> {filtrados.length === 1 ? 'evento encontrado' : 'eventos encontrados'}</p>
        <Tabs<Visao> tabs={[{ id: 'lista', label: 'Lista', icon: <List className="size-4" /> }, { id: 'calendario', label: 'Calendário', icon: <CalendarDays className="size-4" /> }]} ativo={visao} onChange={setVisao} className="sm:w-fit" />
      </div>

      {filtrados.length === 0 ? (
        <Vazio titulo="Nenhum evento com esses filtros" texto="Tente outro estado, área ou modalidade. Online e híbridos ainda não têm eventos verificados na base." acao={<Button variante="secundario" onClick={limpar}>Limpar filtros</Button>} />
      ) : visao === 'lista' ? (
        <Lista eventos={filtrados} hoje={hoje} abrir={setAberto} />
      ) : (
        <Calendario eventos={filtrados} hoje={hoje} abrir={setAberto} />
      )}

      <section>
        <SectionTitle>Próximos passos desta funcionalidade</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Futuro titulo="Atualização semanal automática">Uma rotina agendada com o Claude revisa sites oficiais, datas, lotes e cancelamentos e atualiza a base. Depende de banco de dados e de uma rotina agendada com acesso à internet.</Futuro>
          <Futuro titulo="Alertas fora do navegador">Hoje os alertas de prazo e de lote aparecem aqui e no sino de notificações. E-mail ou push dependem de conta e servidor.</Futuro>
          <Futuro titulo="Descontos para membros">Depende de parcerias com organizadores. Nenhum desconto é oferecido nesta versão.</Futuro>
        </div>
      </section>

      <DetalheEvento evento={aberto} hoje={hoje} onFechar={() => setAberto(null)} onExcluir={e => { setAberto(null); setExcluir(e) }} />
      <NovoEvento aberto={novo} onFechar={() => setNovo(false)} onSalvar={e => { setMeus([...meus, e]); setNovo(false); toast('Evento adicionado à sua lista') }} />
      <Confirmar aberto={!!excluir} titulo="Excluir evento?" texto={`“${excluir?.nome ?? ''}” sairá da sua lista.`} onCancelar={() => setExcluir(null)} onConfirmar={() => { setMeus(meus.filter(m => m.id !== excluir?.id)); setExcluir(null); toast('Evento excluído', 'info') }} />
    </div>
  )
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick} className={cx('min-h-9 rounded-full border px-3.5 text-sm font-semibold transition cursor-pointer', ativo ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva/40')}>
      {children}
    </button>
  )
}

function Futuro({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Card className="p-4">
      <p className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-oliva" /> {titulo}</p>
      <p className="mt-1.5 text-[14px] text-grafite-2">{children}</p>
    </Card>
  )
}

function StatusBadge({ e }: { e: Evento }) {
  if (e.origem === 'usuario') return <Badge tom="salvia">Adicionado por você</Badge>
  if (e.status === 'cancelado') return <Badge tom="cinza">Cancelado</Badge>
  if (e.status === 'adiado') return <Badge tom="rosa">Adiado</Badge>
  if (e.status === 'confirmado') return <Badge tom="salvia">Confirmado</Badge>
  return <Badge tom="manteiga">A confirmar</Badge>
}

function PrazoInfo({ e, hoje }: { e: Evento; hoje: string }) {
  const s = situacaoPrazo(e, hoje)
  if (s.tipo === 'sem-prazo') return <span className="text-grafite-2">Prazo de inscrição não informado</span>
  if (s.tipo === 'encerrado') return <span className="text-grafite-2">Inscrições encerradas em {dataBR(e.prazoInscricao!)}</span>
  if (s.tipo === 'hoje') return <span className="font-semibold text-rosa-escuro">Inscrições encerram hoje</span>
  return <span className={cx(s.urgente && 'font-semibold text-rosa-escuro')}>Inscrições até {dataBR(e.prazoInscricao!)} <span className="num">({s.dias} {s.dias === 1 ? 'dia' : 'dias'})</span></span>
}

function Lista({ eventos, hoje, abrir }: { eventos: Evento[]; hoje: string; abrir: (e: Evento) => void }) {
  const grupos = useMemo(() => {
    const g = new Map<string, Evento[]>()
    for (const e of eventos) { const k = e.dataInicio.slice(0, 7); g.set(k, [...(g.get(k) ?? []), e]) }
    return [...g.entries()]
  }, [eventos])
  return (
    <div className="space-y-8">
      {grupos.map(([mes, lista]) => {
        const [a, m] = mes.split('-').map(Number)
        return (
          <section key={mes}>
            <h2 className="serif mb-3 text-[24px] first-letter:uppercase">{MESES[m - 1]} de {a}</h2>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {lista.map(e => <CartaoEvento key={e.id} e={e} hoje={hoje} abrir={abrir} />)}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function CartaoEvento({ e, hoje, abrir }: { e: Evento; hoje: string; abrir: (e: Evento) => void }) {
  const ini = dm(e.dataInicio)
  const passado = jaPassou(e, hoje)
  const cancelado = e.status === 'cancelado'
  return (
    <Card className={cx('flex flex-col p-5', (passado || cancelado) && 'opacity-70')}>
      <div className="flex items-start gap-4">
        <div className="flex w-[64px] shrink-0 flex-col items-center rounded-2xl bg-manteiga-2 py-2 text-center">
          <span className="num serif text-[28px] leading-none">{ini.d}</span>
          <span className="text-xs font-semibold tracking-wide text-[#6b5617] uppercase">{MES_CURTO[ini.m - 1]}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge e={e} />
            <Badge tom="cinza">{TIPOS_EVENTO[e.tipo]}</Badge>
            <Badge tom={e.modalidade === 'nao-informada' ? 'cinza' : 'rosa'}>{MODALIDADES[e.modalidade]}</Badge>
            {passado && <Badge tom="cinza">Já aconteceu</Badge>}
          </div>
          <h3 className={cx('serif mt-2 text-[20px] leading-tight', cancelado && 'line-through')}>{e.nome}</h3>
        </div>
        {e.origem !== 'usuario' && <FavButton id={favId(e)} titulo={e.nome} className="-mt-1 -mr-1 shrink-0" />}
      </div>
      <dl className="mt-4 grid gap-1.5 text-[14px]">
        <Linha icon={<CalendarDays className="size-4" />} rotulo="Data">{periodo(e)}</Linha>
        <Linha icon={<MapPin className="size-4" />} rotulo="Local">{e.cidade} – {e.uf}</Linha>
        <Linha icon={<Ticket className="size-4" />} rotulo="Valor">{e.valor ?? <span className="text-grafite-2">Valor não verificado — consulte o site oficial</span>}</Linha>
        <Linha icon={<Clock className="size-4" />} rotulo="Prazo"><PrazoInfo e={e} hoje={hoje} /></Linha>
      </dl>
      <div className="mt-3 flex flex-wrap gap-1.5">{e.areas.map(a => <Badge key={a} tom="salvia">{a}</Badge>)}</div>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button tamanho="sm" variante="secundario" onClick={() => abrir(e)}>Ver detalhes</Button>
        {e.linkOficial && (<a href={e.linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-oliva hover:bg-salvia/60">Site oficial <ExternalLink className="size-3.5" /></a>)}
        {!passado && !cancelado && (
          <a href={linkGoogleAgenda(e)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-oliva hover:bg-salvia/60">
            <CalendarPlus className="size-4" /> Google Agenda
          </a>
        )}
      </div>
    </Card>
  )
}

function Linha({ icon, rotulo, children }: { icon: ReactNode; rotulo: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <dt className="mt-0.5 shrink-0 text-oliva" title={rotulo}>{icon}<span className="sr-only">{rotulo}</span></dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}

function Calendario({ eventos, hoje, abrir }: { eventos: Evento[]; hoje: string; abrir: (e: Evento) => void }) {
  const primeiro = eventos.find(e => !jaPassou(e, hoje)) ?? eventos[0]
  const [mes, setMes] = useState(() => primeiro.dataInicio.slice(0, 7))
  const [a, m] = mes.split('-').map(Number)
  const mover = (d: number) => { const dt = new Date(a, m - 1 + d, 1); setMes(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`) }
  const diasNoMes = new Date(a, m, 0).getDate()
  const offset = new Date(a, m - 1, 1).getDay()
  const iso = (d: number) => `${mes}-${String(d).padStart(2, '0')}`
  const noDia = (d: number) => eventos.filter(e => e.dataInicio <= iso(d) && e.dataFim >= iso(d))
  const doMes = eventos.filter(e => e.dataInicio.slice(0, 7) <= mes && e.dataFim.slice(0, 7) >= mes)
  const cores: Record<TipoEvento, string> = { congresso: 'bg-rosa text-[#7a3f35]', simposio: 'bg-salvia text-oliva-escuro', feira: 'bg-manteiga text-[#6b5617]', curso: 'bg-[#dbe7f3] text-[#2f4f6b]' }

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => mover(-1)} aria-label="Mês anterior" className="flex size-10 items-center justify-center rounded-full hover:bg-salvia/60 cursor-pointer"><ChevronLeft className="size-5" /></button>
        <h2 className="serif text-[24px] first-letter:uppercase" aria-live="polite">{MESES[m - 1]} de {a}</h2>
        <button type="button" onClick={() => mover(1)} aria-label="Próximo mês" className="flex size-10 items-center justify-center rounded-full hover:bg-salvia/60 cursor-pointer"><ChevronRight className="size-5" /></button>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-grafite-2">
        {SEMANA.map(s => <div key={s} className="py-1 uppercase">{s}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: offset }, (_, i) => <div key={'v' + i} />)}
        {Array.from({ length: diasNoMes }, (_, i) => {
          const d = i + 1, evs = noDia(d), eHoje = iso(d) === hoje
          return (
            <div key={d} className={cx('min-h-[58px] rounded-xl border p-1 sm:min-h-[92px] sm:p-1.5', evs.length ? 'border-salvia-2 bg-creme' : 'border-linha bg-white', eHoje && 'ring-2 ring-oliva')}>
              <span className={cx('num block text-left text-xs font-semibold', eHoje ? 'text-oliva' : 'text-grafite-2')}>{d}</span>
              <div className="mt-0.5 flex flex-col gap-0.5">
                {evs.map(e => (
                  <button key={e.id} type="button" onClick={() => abrir(e)} title={e.nome} className={cx('truncate rounded-md px-1 py-0.5 text-left text-[11px] font-semibold leading-tight cursor-pointer', cores[e.tipo], e.status === 'cancelado' && 'line-through opacity-60')}>
                    <span className="hidden sm:inline">{e.nome}</span>
                    <span className="sm:hidden" aria-hidden>●</span>
                    <span className="sr-only sm:hidden">{e.nome}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold">Neste mês</p>
        {doMes.length === 0 ? <p className="mt-1 text-[14px] text-grafite-2">Nenhum evento neste mês com os filtros atuais.</p> : (
          <ul className="mt-2 divide-y divide-linha">
            {doMes.map(e => (
              <li key={e.id}>
                <button type="button" onClick={() => abrir(e)} className="flex w-full items-center gap-3 py-2.5 text-left cursor-pointer hover:text-oliva">
                  <span className={cx('size-2.5 shrink-0 rounded-full', cores[e.tipo].split(' ')[0])} />
                  <span className="flex-1"><span className="block font-semibold">{e.nome}</span><span className="text-[13px] text-grafite-2">{periodo(e)} · {e.cidade} – {e.uf}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

function DetalheEvento({ evento: e, hoje, onFechar, onExcluir }: { evento: Evento | null; hoje: string; onFechar: () => void; onExcluir: (e: Evento) => void }) {
  if (!e) return null
  const l = loteAtual(e, hoje)
  return (
    <Modal aberto onFechar={onFechar} titulo={e.nome} largura="max-w-2xl">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge e={e} />
          <Badge tom="cinza">{TIPOS_EVENTO[e.tipo]}</Badge>
          <Badge tom="rosa">{MODALIDADES[e.modalidade]}</Badge>
          {e.areas.map(a => <Badge key={a} tom="salvia">{a}</Badge>)}
        </div>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Item rotulo="Data">{periodo(e)}</Item>
          <Item rotulo="Cidade e estado">{e.cidade} – {e.uf}</Item>
          <Item rotulo="Valor da inscrição">{e.valor ?? 'Não verificado — consulte o site oficial'}</Item>
          <Item rotulo="Prazo de inscrição"><PrazoInfo e={e} hoje={hoje} /></Item>
          {e.lotes.length > 0 && (
            <Item rotulo="Lotes" largo>
              <ul className="space-y-1">
                {e.lotes.map(lo => (
                  <li key={lo.nome + lo.ate} className={cx(lo === l.vigente && 'font-semibold')}>
                    {lo.nome}: até {dataBR(lo.ate)}{lo.valor !== null ? ` — R$ ${lo.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : ' — valor não verificado'}
                    {lo.ate < hoje && <span className="text-grafite-2"> (encerrado)</span>}
                  </li>
                ))}
              </ul>
            </Item>
          )}
        </dl>
        {e.observacao && <Aviso tom="salvia">{e.observacao}</Aviso>}
        {e.origem === 'terceiros' && <Aviso tom="rosa">A data deste evento foi encontrada só em um calendário de terceiros, não no site do organizador.</Aviso>}
        {e.origem !== 'usuario' && (
          <div>
            <p className="text-sm font-semibold">Fontes consultadas</p>
            <ul className="mt-1 space-y-1 text-[14px]">
              {e.fontes.map(f => <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer" className="text-oliva underline underline-offset-2">{f.titulo}</a></li>)}
            </ul>
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-grafite-2"><Info className="size-3.5" /> Verificado em {dataBR(e.verificadoEm)}.</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2 border-t border-linha pt-4">
          {e.linkOficial && (<a href={e.linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-oliva px-4 text-sm font-semibold text-creme hover:bg-oliva-escuro">Site oficial <ExternalLink className="size-4" /></a>)}
          {!jaPassou(e, hoje) && e.status !== 'cancelado' && (
            <a href={linkGoogleAgenda(e)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-linha bg-white px-4 text-sm font-semibold hover:border-oliva/40"><CalendarPlus className="size-4" /> Adicionar ao Google Agenda</a>
          )}
          {e.origem !== 'usuario' && <FavButton id={favId(e)} titulo={e.nome} comTexto />}
          {e.origem === 'usuario' && <Button variante="fantasma" icon={<Trash2 className="size-4" />} onClick={() => onExcluir(e)}>Excluir</Button>}
        </div>
      </div>
    </Modal>
  )
}

function Item({ rotulo, children, largo }: { rotulo: string; children: ReactNode; largo?: boolean }) {
  return (
    <div className={cx('rounded-2xl bg-creme px-4 py-3', largo && 'sm:col-span-2')}>
      <dt className="text-xs font-semibold tracking-wide text-grafite-2 uppercase">{rotulo}</dt>
      <dd className="mt-0.5 text-[15px]">{children}</dd>
    </div>
  )
}

const VAZIO = { nome: '', dataInicio: '', dataFim: '', cidade: '', uf: '', modalidade: 'presencial' as Modalidade, tipo: 'congresso' as TipoEvento, area: '', valor: '', prazo: '', link: '' }

function NovoEvento({ aberto, onFechar, onSalvar }: { aberto: boolean; onFechar: () => void; onSalvar: (e: Evento) => void }) {
  const [f, setF] = useState(VAZIO)
  const [tentou, setTentou] = useState(false)
  const set = <K extends keyof typeof VAZIO>(k: K, v: (typeof VAZIO)[K]) => setF(p => ({ ...p, [k]: v }))
  const erros = {
    nome: !f.nome.trim() ? 'Informe o nome.' : '',
    dataInicio: !f.dataInicio ? 'Informe a data de início.' : '',
    dataFim: f.dataFim && f.dataInicio && f.dataFim < f.dataInicio ? 'O fim deve ser depois do início.' : '',
    link: f.link && !/^https?:\/\//.test(f.link) ? 'Use um endereço que comece com https://' : '',
    uf: f.modalidade !== 'online' && !f.uf ? 'Escolha o estado.' : '',
  }
  const valido = !Object.values(erros).some(Boolean)
  const fechar = () => { setF(VAZIO); setTentou(false); onFechar() }
  const salvar = () => {
    setTentou(true)
    if (!valido) return
    onSalvar({
      id: 'meu-' + uid(), nome: f.nome.trim(), tipo: f.tipo, areas: f.area.trim() ? [f.area.trim()] : ['Outra'],
      dataInicio: f.dataInicio, dataFim: f.dataFim || f.dataInicio, cidade: f.cidade.trim() || (f.modalidade === 'online' ? 'Online' : '—'),
      uf: f.uf || '—', modalidade: f.modalidade, valor: f.valor.trim() || null, lotes: [], prazoInscricao: f.prazo || null,
      linkOficial: f.link.trim(), status: 'a-confirmar', origem: 'usuario', fontes: [], verificadoEm: hojeISO(),
    })
    setF(VAZIO); setTentou(false)
  }
  const err = (k: keyof typeof erros) => (tentou ? erros[k] || undefined : undefined)
  return (
    <Modal aberto={aberto} onFechar={fechar} titulo="Adicionar evento à minha lista" largura="max-w-2xl">
      <p className="mb-4 text-[14px] text-grafite-2">Fica salvo só neste navegador e aparece apenas para você.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Nome do evento" erro={err('nome')}>{id => <input id={id} className="field" value={f.nome} onChange={e => set('nome', e.target.value)} />}</Field></div>
        <Field label="Início" erro={err('dataInicio')}>{id => <input id={id} type="date" className="field" value={f.dataInicio} onChange={e => set('dataInicio', e.target.value)} />}</Field>
        <Field label="Fim" hint="Deixe vazio se for um dia só." erro={err('dataFim')}>{id => <input id={id} type="date" className="field" value={f.dataFim} onChange={e => set('dataFim', e.target.value)} />}</Field>
        <Field label="Modalidade">{id => (
          <select id={id} className="field" value={f.modalidade} onChange={e => set('modalidade', e.target.value as Modalidade)}>
            {(['presencial', 'online', 'hibrida'] as Modalidade[]).map(m => <option key={m} value={m}>{MODALIDADES[m]}</option>)}
          </select>
        )}</Field>
        <Field label="Tipo">{id => (
          <select id={id} className="field" value={f.tipo} onChange={e => set('tipo', e.target.value as TipoEvento)}>
            {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map(t => <option key={t} value={t}>{TIPOS_EVENTO[t]}</option>)}
          </select>
        )}</Field>
        <Field label="Cidade">{id => <input id={id} className="field" value={f.cidade} onChange={e => set('cidade', e.target.value)} />}</Field>
        <Field label="Estado" erro={err('uf')}>{id => (
          <select id={id} className="field" value={f.uf} onChange={e => set('uf', e.target.value)}>
            <option value="">{f.modalidade === 'online' ? 'Não se aplica' : 'Escolha'}</option>
            {UFS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        )}</Field>
        <Field label="Área da nutrição">{id => <input id={id} className="field" placeholder="Ex.: Materno-infantil" value={f.area} onChange={e => set('area', e.target.value)} />}</Field>
        <Field label="Valor da inscrição">{id => <input id={id} className="field" placeholder="Ex.: R$ 350,00 (1º lote)" value={f.valor} onChange={e => set('valor', e.target.value)} />}</Field>
        <Field label="Prazo de inscrição">{id => <input id={id} type="date" className="field" value={f.prazo} onChange={e => set('prazo', e.target.value)} />}</Field>
        <Field label="Link oficial" erro={err('link')}>{id => <input id={id} type="url" className="field" placeholder="https://" value={f.link} onChange={e => set('link', e.target.value)} />}</Field>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variante="fantasma" onClick={fechar}>Cancelar</Button>
        <Button onClick={salvar}>Salvar evento</Button>
      </div>
    </Modal>
  )
}
