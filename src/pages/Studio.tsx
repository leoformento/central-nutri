import { useEffect, useMemo, useState } from 'react'
import { Palette, CalendarDays, Lightbulb, FileText, Link2, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Heart, ExternalLink, Clock } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, uid, hojeISO, parseISODate } from '../lib/storage'
import { normalizar } from '../lib/format'
import { CATEGORIAS_IDEIAS, ROTEIROS } from '../data/modelos'
import { ModeloEditavel } from '../components/ModeloEditavel'
import { Aviso, Badge, Button, Card, Confirmar, cx, Field, Modal, PageHeader, Tabs, Vazio } from '../components/ui'

type Aba = 'calendario' | 'ideias' | 'roteiros' | 'templates'

export default function Studio() {
  const { param, clearParam } = useApp()
  const [aba, setAba] = usePersistentState<Aba>('studio:aba', 'calendario')
  const [roteiro, setRoteiro] = useState(ROTEIROS[0].id)
  useEffect(() => {
    if (!param) return
    if (['calendario', 'ideias', 'roteiros', 'templates'].includes(param)) setAba(param as Aba)
    else if (ROTEIROS.some(r => r.id === param)) { setAba('roteiros'); setRoteiro(param) }
    clearParam()
  }, [param, clearParam, setAba])
  return (
    <div className="space-y-6">
      <PageHeader titulo="Studio Criativo" subtitulo="Calendário editorial, banco de ideias, roteiros editáveis e seus links de templates." icon={<Palette className="size-6" />} tom="manteiga" />
      <Tabs<Aba> ativo={aba} onChange={setAba} tabs={[
        { id: 'calendario', label: 'Calendário', icon: <CalendarDays className="size-4" /> },
        { id: 'ideias', label: 'Banco de ideias', icon: <Lightbulb className="size-4" /> },
        { id: 'roteiros', label: 'Roteiros', icon: <FileText className="size-4" /> },
        { id: 'templates', label: 'Templates', icon: <Link2 className="size-4" /> },
      ]} />
      {aba === 'calendario' && <Calendario />}
      {aba === 'ideias' && <Ideias />}
      {aba === 'roteiros' && (
        <div className="fade-in grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          <nav className="flex gap-2 overflow-x-auto scrollbar-thin lg:flex-col" aria-label="Modelos de roteiro">
            {ROTEIROS.map(r => <button key={r.id} type="button" aria-current={roteiro === r.id} onClick={() => setRoteiro(r.id)} className={cx('shrink-0 rounded-2xl border px-4 py-3 text-left transition cursor-pointer', roteiro === r.id ? 'border-oliva bg-white shadow-sm' : 'border-transparent hover:bg-white/70')}><span className="block font-semibold">{r.titulo}</span><span className="hidden text-[13px] text-grafite-2 lg:block">{r.descricao}</span></button>)}
          </nav>
          <ModeloEditavel key={roteiro} m={ROTEIROS.find(r => r.id === roteiro)!} />
        </div>
      )}
      {aba === 'templates' && <Templates />}
    </div>
  )
}

// ---------------------------------------------------------------- Calendário

const STATUS = [
  { id: 'ideia', nome: 'Ideia', cls: 'bg-creme-2 text-grafite-2', dot: '#a39e93' },
  { id: 'producao', nome: 'Em produção', cls: 'bg-manteiga text-[#6b5617]', dot: '#d9b84a' },
  { id: 'revisao', nome: 'Revisão', cls: 'bg-rosa text-[#8a4a3f]', dot: '#c98a7d' },
  { id: 'agendado', nome: 'Agendado', cls: 'bg-salvia-2 text-oliva-escuro', dot: '#8a9663' },
  { id: 'publicado', nome: 'Publicado', cls: 'bg-oliva text-creme', dot: '#5f6b3a' },
] as const
type StatusId = (typeof STATUS)[number]['id']
const FORMATOS = ['Reels', 'Carrossel', 'Stories', 'Post estático', 'Live', 'Vídeo longo', 'Newsletter']
interface Post { id: string; titulo: string; data: string; hora: string; formato: string; tema: string; status: StatusId; notas: string }

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const iso = (d: Date) => hojeISO(d)

function Calendario() {
  const { toast } = useApp()
  const [posts, setPosts] = usePersistentState<Post[]>('studio:posts', [])
  const [modo, setModo] = usePersistentState<'mes' | 'semana'>('studio:modo', 'mes')
  const [ref, setRef] = useState(() => new Date())
  const [edit, setEdit] = useState<Post | null>(null)
  const [fStatus, setFStatus] = useState<StatusId | ''>('')

  const hoje = hojeISO()
  const dias = useMemo(() => {
    if (modo === 'semana') {
      const ini = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - ref.getDay())
      return Array.from({ length: 7 }, (_, i) => new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i))
    }
    const primeiro = new Date(ref.getFullYear(), ref.getMonth(), 1)
    const ini = new Date(primeiro.getFullYear(), primeiro.getMonth(), 1 - primeiro.getDay())
    const semanas = Math.ceil((primeiro.getDay() + new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate()) / 7)
    return Array.from({ length: semanas * 7 }, (_, i) => new Date(ini.getFullYear(), ini.getMonth(), ini.getDate() + i))
  }, [ref, modo])
  const visiveis = posts.filter(p => !fStatus || p.status === fStatus)
  const porDia = (d: Date) => visiveis.filter(p => p.data === iso(d)).sort((a, b) => a.hora.localeCompare(b.hora))
  const mover = (n: number) => setRef(r => modo === 'mes' ? new Date(r.getFullYear(), r.getMonth() + n, 1) : new Date(r.getFullYear(), r.getMonth(), r.getDate() + 7 * n))
  const titulo = modo === 'mes' ? ref.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : `${dias[0].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} – ${dias[6].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}`
  const novo = (data: string) => setEdit({ id: '', titulo: '', data, hora: '12:00', formato: FORMATOS[0], tema: '', status: 'ideia', notas: '' })
  const doMes = posts.filter(p => p.data.startsWith(iso(ref).slice(0, 7)))

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button variante="secundario" tamanho="sm" aria-label="Anterior" onClick={() => mover(-1)}><ChevronLeft className="size-4" /></Button>
          <Button variante="secundario" tamanho="sm" onClick={() => setRef(new Date())}>Hoje</Button>
          <Button variante="secundario" tamanho="sm" aria-label="Próximo" onClick={() => mover(1)}><ChevronRight className="size-4" /></Button>
          <h2 className="ml-2 text-[22px] capitalize sm:text-[26px]">{titulo}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-linha bg-white p-1" role="radiogroup" aria-label="Visualização">
            {(['mes', 'semana'] as const).map(m => <button key={m} type="button" role="radio" aria-checked={modo === m} onClick={() => setModo(m)} className={cx('min-h-9 rounded-full px-3.5 text-sm font-semibold cursor-pointer', modo === m ? 'bg-oliva text-creme' : 'text-grafite-2')}>{m === 'mes' ? 'Mês' : 'Semana'}</button>)}
          </div>
          <select aria-label="Filtrar por status" className="field min-h-10 w-auto rounded-full py-1.5" value={fStatus} onChange={e => setFStatus(e.target.value as StatusId | '')}><option value="">Todos os status</option>{STATUS.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}</select>
          <Button tamanho="sm" icon={<Plus className="size-4" />} onClick={() => novo(modo === 'mes' && !iso(ref).startsWith(hoje.slice(0, 7)) ? iso(new Date(ref.getFullYear(), ref.getMonth(), 1)) : hoje)}>Nova publicação</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{STATUS.map(s => <span key={s.id} className="flex items-center gap-1.5 text-[13px] text-grafite-2"><span className="size-2.5 rounded-full" style={{ background: s.dot }} />{s.nome} <span className="num">({doMes.filter(p => p.status === s.id).length})</span></span>)}</div>

      {/* grade (desktop/tablet) */}
      <Card className="hidden overflow-hidden sm:block">
        <div className="grid grid-cols-7 border-b border-linha bg-creme/60">{DIAS.map(d => <div key={d} className="px-2 py-2 text-center text-[13px] font-semibold text-grafite-2">{d}</div>)}</div>
        <div className="grid grid-cols-7">
          {dias.map(d => {
            const fora = modo === 'mes' && d.getMonth() !== ref.getMonth()
            const ehHoje = iso(d) === hoje
            return (
              <div key={iso(d)} className={cx('group relative border-b border-r border-linha p-1.5 [&:nth-child(7n)]:border-r-0', modo === 'semana' ? 'min-h-[320px]' : 'min-h-[118px]', fora && 'bg-creme/50')}>
                <div className="flex items-center justify-between">
                  <span className={cx('num flex size-7 items-center justify-center rounded-full text-[13px] font-semibold', ehHoje ? 'bg-oliva text-creme' : fora ? 'text-grafite-2/50' : 'text-grafite-2')}>{d.getDate()}</span>
                  <button type="button" aria-label={`Nova publicação em ${d.toLocaleDateString('pt-BR')}`} onClick={() => novo(iso(d))} className="rounded-full p-1 text-grafite-2 opacity-0 transition hover:bg-salvia focus:opacity-100 group-hover:opacity-100 cursor-pointer"><Plus className="size-4" /></button>
                </div>
                <div className="mt-1 space-y-1">
                  {porDia(d).map(p => {
                    const st = STATUS.find(s => s.id === p.status)!
                    return <button key={p.id} type="button" onClick={() => setEdit(p)} className={cx('block w-full truncate rounded-lg px-2 py-1 text-left text-[12.5px] font-semibold transition hover:brightness-95 cursor-pointer', st.cls)} title={`${p.hora} · ${p.titulo} (${st.nome})`}>{modo === 'semana' && <span className="block font-normal opacity-80">{p.hora} · {p.formato}</span>}{p.titulo}</button>
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* lista (mobile) */}
      <div className="space-y-2 sm:hidden">
        {dias.filter(d => !(modo === 'mes' && d.getMonth() !== ref.getMonth())).filter(d => porDia(d).length || iso(d) === hoje).map(d => (
          <Card key={iso(d)} className="p-3">
            <div className="flex items-center justify-between"><p className={cx('font-semibold capitalize', iso(d) === hoje && 'text-oliva')}>{d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}</p><Button variante="fantasma" tamanho="sm" aria-label="Adicionar" onClick={() => novo(iso(d))}><Plus className="size-4" /></Button></div>
            {porDia(d).map(p => { const st = STATUS.find(s => s.id === p.status)!; return <button key={p.id} type="button" onClick={() => setEdit(p)} className={cx('mt-1.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold cursor-pointer', st.cls)}><Clock className="size-3.5 shrink-0" />{p.hora}<span className="truncate">{p.titulo}</span></button> })}
            {porDia(d).length === 0 && <p className="text-sm text-grafite-2">Nada planejado hoje.</p>}
          </Card>
        ))}
        {visiveis.filter(p => dias.some(d => iso(d) === p.data)).length === 0 && <Vazio titulo="Nenhuma publicação neste período" acao={<Button tamanho="sm" onClick={() => novo(hoje)}>Planejar publicação</Button>} />}
      </div>

      <FormPost p={edit} fechar={() => setEdit(null)}
        salvar={p => { setPosts(p.id ? posts.map(x => x.id === p.id ? p : x) : [...posts, { ...p, id: uid() }]); setRef(parseISODate(p.data)); toast(p.id ? 'Publicação atualizada.' : 'Publicação criada.'); setEdit(null) }}
        excluir={id => { setPosts(posts.filter(x => x.id !== id)); toast('Publicação excluída.', 'info'); setEdit(null) }} />
    </div>
  )
}

function FormPost({ p, fechar, salvar, excluir }: { p: Post | null; fechar: () => void; salvar: (p: Post) => void; excluir: (id: string) => void }) {
  const [f, setF] = useState<Post | null>(null)
  const [tentou, setTentou] = useState(false)
  const [conf, setConf] = useState(false)
  useEffect(() => { setF(p); setTentou(false) }, [p])
  if (!f) return null
  const erros = { titulo: !f.titulo.trim() ? 'Dê um título à publicação.' : undefined, data: !f.data ? 'Escolha a data.' : undefined, hora: !/^\d{2}:\d{2}$/.test(f.hora) ? 'Informe o horário.' : undefined }
  return (
    <Modal aberto={!!p} onFechar={fechar} titulo={f.id ? 'Editar publicação' : 'Nova publicação'}>
      <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (Object.values(erros).some(Boolean)) return; salvar({ ...f, titulo: f.titulo.trim() }) }}>
        <Field label="Título" erro={tentou ? erros.titulo : undefined}>{id => <input id={id} className="field" value={f.titulo} onChange={e => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: 3 mitos sobre ferro na dieta vegetariana" maxLength={100} aria-invalid={tentou && !!erros.titulo} />}</Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Data" erro={tentou ? erros.data : undefined}>{id => <input id={id} type="date" className="field" value={f.data} onChange={e => setF({ ...f, data: e.target.value })} />}</Field>
          <Field label="Horário" erro={tentou ? erros.hora : undefined}>{id => <input id={id} type="time" className="field" value={f.hora} onChange={e => setF({ ...f, hora: e.target.value })} />}</Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Formato">{id => <select id={id} className="field" value={f.formato} onChange={e => setF({ ...f, formato: e.target.value })}>{FORMATOS.map(x => <option key={x}>{x}</option>)}</select>}</Field>
          <Field label="Tema">{id => <input id={id} className="field" value={f.tema} onChange={e => setF({ ...f, tema: e.target.value })} placeholder="Ex.: saúde da mulher" />}</Field>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Status</p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Status">{STATUS.map(s => <button key={s.id} type="button" role="radio" aria-checked={f.status === s.id} onClick={() => setF({ ...f, status: s.id })} className={cx('min-h-9 rounded-full px-3 text-sm font-semibold transition cursor-pointer', f.status === s.id ? s.cls + ' ring-2 ring-oliva/40' : 'border border-linha bg-white text-grafite-2')}>{s.nome}</button>)}</div>
        </div>
        <Field label="Notas">{id => <textarea id={id} className="field min-h-[90px]" value={f.notas} onChange={e => setF({ ...f, notas: e.target.value })} placeholder="Roteiro, referências, CTA…" />}</Field>
        <div className="flex flex-wrap justify-between gap-2 pt-2">
          {f.id ? <Button variante="perigo" icon={<Trash2 className="size-4" />} onClick={() => setConf(true)}>Excluir</Button> : <span />}
          <div className="flex gap-2"><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button type="submit">Salvar</Button></div>
        </div>
      </form>
      <Confirmar aberto={conf} titulo="Excluir publicação?" texto={`“${f.titulo}” será removida do calendário.`} onCancelar={() => setConf(false)} onConfirmar={() => { setConf(false); excluir(f.id) }} />
    </Modal>
  )
}

// ---------------------------------------------------------------- Ideias

interface Ideia { id: string; titulo: string; categoria: string; descricao: string; fav: boolean; criada: number }
const IDEIAS0: Ideia[] = [
  { id: 'i1', titulo: 'O que observar no rótulo em 30 segundos', categoria: 'Reels', descricao: 'Lista de ingredientes e tabela nutricional, sem terrorismo nutricional. (exemplo)', fav: false, criada: 1 },
  { id: 'i2', titulo: 'Como é uma primeira consulta comigo', categoria: 'Conteúdo de conexão', descricao: 'Bastidores e estrutura da consulta. (exemplo)', fav: true, criada: 2 },
  { id: 'i3', titulo: 'Guia Alimentar em 5 telas', categoria: 'Carrosséis', descricao: 'Classificação NOVA explicada com exemplos do dia a dia. (exemplo)', fav: false, criada: 3 },
]

function Ideias() {
  const { toast } = useApp()
  const [ideias, setIdeias] = usePersistentState<Ideia[]>('studio:ideias', IDEIAS0)
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [soFav, setSoFav] = useState(false)
  const [edit, setEdit] = useState<Ideia | null>(null)
  const [excluir, setExcluir] = useState<Ideia | null>(null)
  const lista = ideias.filter(i => (!cat || i.categoria === cat) && (!soFav || i.fav) && (!q || normalizar(i.titulo + i.descricao).includes(normalizar(q)))).sort((a, b) => Number(b.fav) - Number(a.fav) || b.criada - a.criada)
  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" aria-label="Pesquisar ideias" className="field max-w-xs rounded-full" placeholder="Pesquisar ideias" value={q} onChange={e => setQ(e.target.value)} />
        <button type="button" aria-pressed={soFav} onClick={() => setSoFav(!soFav)} className={cx('flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold cursor-pointer', soFav ? 'border-rosa-escuro/40 bg-rosa-2 text-rosa-escuro' : 'border-linha bg-white text-grafite-2')}><Heart className={cx('size-4', soFav && 'fill-current')} />Favoritas</button>
        <Button className="ml-auto" tamanho="sm" icon={<Plus className="size-4" />} onClick={() => setEdit({ id: '', titulo: '', categoria: cat || CATEGORIAS_IDEIAS[0], descricao: '', fav: false, criada: 0 })}>Nova ideia</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {['', ...CATEGORIAS_IDEIAS].map(c => <button key={c || 'todas'} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cx('min-h-9 rounded-full border px-3.5 text-sm font-semibold cursor-pointer', cat === c ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva-claro')}>{c || 'Todas'} <span className="num opacity-70">{c ? ideias.filter(i => i.categoria === c).length : ideias.length}</span></button>)}
      </div>
      {lista.length === 0 ? <Vazio titulo="Nenhuma ideia aqui" texto="Registre ideias assim que elas surgirem." /> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {lista.map(i => (
            <Card key={i.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2"><Badge tom="manteiga">{i.categoria}</Badge>
                <button type="button" aria-pressed={i.fav} aria-label={i.fav ? 'Desfavoritar ideia' : 'Favoritar ideia'} onClick={() => setIdeias(ideias.map(x => x.id === i.id ? { ...x, fav: !x.fav } : x))} className={cx('-mr-2 -mt-2 rounded-full p-2.5 cursor-pointer', i.fav ? 'text-rosa-escuro' : 'text-grafite-2 hover:bg-rosa-2')}><Heart className={cx('size-[18px]', i.fav && 'fill-current')} /></button>
              </div>
              <p className="mt-2 font-semibold leading-snug">{i.titulo}</p>
              {i.descricao && <p className="mt-1 flex-1 text-[14.5px] text-grafite-2">{i.descricao}</p>}
              <div className="mt-3 flex gap-1">
                <Button variante="fantasma" tamanho="sm" icon={<Pencil className="size-4" />} onClick={() => setEdit(i)}>Editar</Button>
                <Button variante="fantasma" tamanho="sm" icon={<Trash2 className="size-4" />} onClick={() => setExcluir(i)}>Excluir</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <FormIdeia i={edit} fechar={() => setEdit(null)} salvar={i => { setIdeias(i.id ? ideias.map(x => x.id === i.id ? i : x) : [{ ...i, id: uid(), criada: Date.now() }, ...ideias]); toast(i.id ? 'Ideia atualizada.' : 'Ideia salva.'); setEdit(null) }} />
      <Confirmar aberto={!!excluir} titulo="Excluir ideia?" texto={`“${excluir?.titulo}” será removida.`} onCancelar={() => setExcluir(null)} onConfirmar={() => { setIdeias(ideias.filter(x => x.id !== excluir!.id)); setExcluir(null); toast('Ideia excluída.', 'info') }} />
    </div>
  )
}

function FormIdeia({ i, fechar, salvar }: { i: Ideia | null; fechar: () => void; salvar: (i: Ideia) => void }) {
  const [f, setF] = useState<Ideia | null>(null)
  const [tentou, setTentou] = useState(false)
  useEffect(() => { setF(i); setTentou(false) }, [i])
  if (!f) return null
  const erro = !f.titulo.trim() ? 'Escreva a ideia.' : undefined
  return (
    <Modal aberto={!!i} onFechar={fechar} titulo={f.id ? 'Editar ideia' : 'Nova ideia'}>
      <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (erro) return; salvar({ ...f, titulo: f.titulo.trim() }) }}>
        <Field label="Ideia" erro={tentou ? erro : undefined}>{id => <input id={id} className="field" value={f.titulo} onChange={e => setF({ ...f, titulo: e.target.value })} maxLength={120} />}</Field>
        <Field label="Categoria">{id => <select id={id} className="field" value={f.categoria} onChange={e => setF({ ...f, categoria: e.target.value })}>{CATEGORIAS_IDEIAS.map(c => <option key={c}>{c}</option>)}</select>}</Field>
        <Field label="Descrição">{id => <textarea id={id} className="field min-h-[100px]" value={f.descricao} onChange={e => setF({ ...f, descricao: e.target.value })} />}</Field>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-[#b86b5e]" checked={f.fav} onChange={e => setF({ ...f, fav: e.target.checked })} />Favoritar</label>
        <div className="flex justify-end gap-2"><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button type="submit">Salvar</Button></div>
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Templates

interface Tpl { id: string; nome: string; url: string; categoria: string }

function Templates() {
  const { toast } = useApp()
  const [tpls, setTpls] = usePersistentState<Tpl[]>('studio:templates', [])
  const [f, setF] = useState({ nome: '', url: '', categoria: 'Carrossel' })
  const [tentou, setTentou] = useState(false)
  const [excluir, setExcluir] = useState<Tpl | null>(null)
  let urlOk = false
  try { const u = new URL(f.url); urlOk = u.protocol === 'https:' || u.protocol === 'http:' } catch { /* inválida */ }
  const erros = { nome: !f.nome.trim() ? 'Dê um nome ao template.' : undefined, url: !urlOk ? 'Cole um link completo, começando com https://' : undefined }
  const cats = Array.from(new Set(tpls.map(t => t.categoria)))
  return (
    <div className="fade-in grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <Card className="p-5 sm:p-6 lg:self-start">
        <h3 className="text-[22px]">Adicionar link de template</h3>
        <p className="mt-1 text-[14.5px] text-grafite-2">Organize aqui os links dos seus templates editáveis (Canva ou outra ferramenta).</p>
        <form className="mt-4 space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (Object.values(erros).some(Boolean)) return; setTpls([{ id: uid(), nome: f.nome.trim(), url: f.url.trim(), categoria: f.categoria.trim() || 'Geral' }, ...tpls]); setF({ ...f, nome: '', url: '' }); setTentou(false); toast('Template adicionado.') }}>
          <Field label="Nome" erro={tentou ? erros.nome : undefined}>{id => <input id={id} className="field" value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} placeholder="Ex.: Carrossel educativo — verde" />}</Field>
          <Field label="Link" erro={tentou ? erros.url : undefined}>{id => <input id={id} type="url" inputMode="url" className="field" value={f.url} onChange={e => setF({ ...f, url: e.target.value })} placeholder="https://www.canva.com/design/…" aria-invalid={tentou && !!erros.url} />}</Field>
          <Field label="Categoria">{id => <><input id={id} list="cats-tpl" className="field" value={f.categoria} onChange={e => setF({ ...f, categoria: e.target.value })} /><datalist id="cats-tpl">{['Carrossel', 'Stories', 'Reels (capa)', 'Material para paciente', 'Apresentação', ...cats].map(c => <option key={c} value={c} />)}</datalist></>}</Field>
          <Button type="submit" icon={<Plus className="size-4" />}>Adicionar</Button>
        </form>
        <div className="mt-5"><Aviso tom="salvia">Não há integração com o Canva nesta versão: os links abrem em uma nova aba, na ferramenta de origem. Uma integração oficial exigiria app registrado na Canva Developers e autenticação (futuro).</Aviso></div>
      </Card>
      <div className="space-y-4">
        {tpls.length === 0 ? <Vazio titulo="Nenhum template salvo" texto="Adicione os links dos seus templates para encontrá-los rapidamente." /> : cats.map(c => (
          <div key={c}>
            <p className="mb-2 text-sm font-semibold text-oliva">{c}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {tpls.filter(t => t.categoria === c).map(t => (
                <Card key={t.id} className="flex items-center gap-3 p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-manteiga-2 text-[#6b5617]"><Link2 className="size-5" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{t.nome}</p><p className="truncate text-[13px] text-grafite-2">{new URL(t.url).hostname}</p></div>
                  <a href={t.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${t.nome}`} className="rounded-full p-2.5 text-oliva hover:bg-salvia"><ExternalLink className="size-[18px]" /></a>
                  <button type="button" aria-label={`Excluir ${t.nome}`} onClick={() => setExcluir(t)} className="rounded-full p-2.5 text-grafite-2 hover:bg-rosa-2 hover:text-rosa-escuro cursor-pointer"><Trash2 className="size-4" /></button>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Confirmar aberto={!!excluir} titulo="Remover template?" texto={`O link “${excluir?.nome}” será removido da lista.`} rotulo="Remover" onCancelar={() => setExcluir(null)} onConfirmar={() => { setTpls(tpls.filter(x => x.id !== excluir!.id)); setExcluir(null); toast('Template removido.', 'info') }} />
    </div>
  )
}
