import { useEffect, useRef, useState } from 'react'
import { ClipboardList, Plus, Trash2, Pencil, RotateCcw, Check, X, ListChecks, FileText } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, uid } from '../lib/storage'
import { CATEGORIAS_CONSULTORIO, CHECKLISTS_PADRAO, MODELOS_CONSULTORIO } from '../data/modelos'
import { ModeloEditavel } from '../components/ModeloEditavel'
import { Aviso, Button, Card, Confirmar, cx, FavButton, Field, Modal, PageHeader, ProgressBar, Tabs, Vazio } from '../components/ui'

interface Item { id: string; texto: string; feito: boolean }
interface Checklist { id: string; titulo: string; categoria: string; itens: Item[] }
type Aba = 'checklists' | 'modelos'

const seed = (): Checklist[] => CHECKLISTS_PADRAO.map(c => ({ id: c.id, titulo: c.titulo, categoria: c.categoria, itens: c.itens.map((t, i) => ({ id: `${c.id}-${i}`, texto: t, feito: false })) }))

export default function Consultorio() {
  const { param, clearParam, registrarAcesso } = useApp()
  const [aba, setAba] = usePersistentState<Aba>('consultorio:aba', 'checklists')
  const [cat, setCat] = useState('')
  const [modelo, setModelo] = useState(MODELOS_CONSULTORIO[0].id)
  const [foco, setFoco] = useState<string | null>(null)
  useEffect(() => {
    if (!param) return
    if (MODELOS_CONSULTORIO.some(m => m.id === param)) { setAba('modelos'); setModelo(param); setCat('') }
    else if (param.startsWith('ck-')) { setAba('checklists'); setCat(''); setFoco(param) }
    clearParam()
  }, [param, clearParam, setAba])

  return (
    <div className="space-y-6">
      <PageHeader titulo="Meu Consultório" subtitulo="Checklists interativos e modelos editáveis para organizar cada etapa do atendimento." icon={<ClipboardList className="size-6" />} tom="rosa" />
      <Aviso tom="salvia">Esta área organiza <strong>a sua rotina</strong>. Não é prontuário eletrônico: não registre nomes ou dados clínicos de pacientes aqui. Use um software de atendimento adequado à LGPD para isso.</Aviso>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs<Aba> ativo={aba} onChange={setAba} tabs={[{ id: 'checklists', label: 'Checklists', icon: <ListChecks className="size-4" /> }, { id: 'modelos', label: 'Modelos editáveis', icon: <FileText className="size-4" /> }]} />
        <select aria-label="Filtrar por etapa" className="field w-full rounded-full lg:w-64" value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas as etapas</option>{CATEGORIAS_CONSULTORIO.map(c => <option key={c}>{c}</option>)}</select>
      </div>
      {aba === 'checklists' ? <Checklists cat={cat} foco={foco} /> : (
        <div className="fade-in grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav className="flex gap-2 overflow-x-auto scrollbar-thin lg:flex-col" aria-label="Modelos">
            {MODELOS_CONSULTORIO.filter(m => !cat || m.categoria === cat).map(m => (
              <button key={m.id} type="button" aria-current={modelo === m.id} onClick={() => { setModelo(m.id); registrarAcesso(m.id) }} className={cx('shrink-0 rounded-2xl border px-4 py-3 text-left transition cursor-pointer', modelo === m.id ? 'border-oliva bg-white shadow-sm' : 'border-transparent hover:bg-white/70')}>
                <span className="block font-semibold">{m.titulo}</span><span className="hidden text-[13px] text-grafite-2 lg:block">{m.categoria}</span>
              </button>
            ))}
          </nav>
          {(() => { const m = MODELOS_CONSULTORIO.find(x => x.id === modelo && (!cat || x.categoria === cat)) ?? MODELOS_CONSULTORIO.find(x => !cat || x.categoria === cat); return m ? <ModeloEditavel key={m.id} m={m} /> : <Vazio titulo="Nenhum modelo nesta etapa" /> })()}
        </div>
      )}
    </div>
  )
}

function Checklists({ cat, foco }: { cat: string; foco: string | null }) {
  const { toast } = useApp()
  const [lists, setLists] = usePersistentState<Checklist[]>('consultorio:checklists', seed)
  const [nova, setNova] = useState<Checklist | null>(null)
  const [excluir, setExcluir] = useState<Checklist | null>(null)
  const vis = lists.filter(l => !cat || l.categoria === cat)
  const upd = (id: string, fn: (c: Checklist) => Checklist) => setLists(ls => ls.map(l => (l.id === id ? fn(l) : l)))

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <Button variante="secundario" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { setLists(lists.map(l => ({ ...l, itens: l.itens.map(i => ({ ...i, feito: false })) }))); toast('Todas as marcações foram limpas.', 'info') }}>Desmarcar tudo</Button>
        <Button tamanho="sm" icon={<Plus className="size-4" />} onClick={() => setNova({ id: '', titulo: '', categoria: cat || CATEGORIAS_CONSULTORIO[0], itens: [] })}>Novo checklist</Button>
      </div>
      {vis.length === 0 ? <Vazio titulo="Nenhum checklist nesta etapa" acao={<Button tamanho="sm" onClick={() => setNova({ id: '', titulo: '', categoria: cat || CATEGORIAS_CONSULTORIO[0], itens: [] })}>Criar checklist</Button>} /> : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vis.map(l => <CardChecklist key={l.id} l={l} destacar={foco === l.id} upd={fn => upd(l.id, fn)} editar={() => setNova(l)} excluir={() => setExcluir(l)} />)}
        </div>
      )}
      <FormChecklist c={nova} fechar={() => setNova(null)} salvar={c => {
        if (c.id) upd(c.id, x => ({ ...x, titulo: c.titulo, categoria: c.categoria }))
        else setLists([...lists, { ...c, id: 'ck-' + uid() }])
        toast(c.id ? 'Checklist atualizado.' : 'Checklist criado.')
        setNova(null)
      }} />
      <Confirmar aberto={!!excluir} titulo="Excluir checklist?" texto={`“${excluir?.titulo}” e seus itens serão removidos.`} onCancelar={() => setExcluir(null)} onConfirmar={() => { setLists(lists.filter(l => l.id !== excluir!.id)); setExcluir(null); toast('Checklist excluído.', 'info') }} />
    </div>
  )
}

function CardChecklist({ l, upd, editar, excluir, destacar }: { l: Checklist; upd: (fn: (c: Checklist) => Checklist) => void; editar: () => void; excluir: () => void; destacar: boolean }) {
  const { toast } = useApp()
  const [novo, setNovo] = useState('')
  const [editando, setEditando] = useState<string | null>(null)
  const [txt, setTxt] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (destacar) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, [destacar])
  const feitos = l.itens.filter(i => i.feito).length
  const pct = l.itens.length ? (feitos / l.itens.length) * 100 : 0
  return (
    <div ref={ref}>
      <Card className={cx('flex h-full flex-col p-5', destacar && 'ring-2 ring-oliva/50')}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0"><p className="text-[13px] font-semibold text-oliva">{l.categoria}</p><h3 className="text-[20px] leading-snug">{l.titulo}</h3></div>
          <div className="flex shrink-0">
            {CHECKLISTS_PADRAO.some(c => c.id === l.id) && <FavButton id={l.id} titulo={l.titulo} />}
            <button type="button" aria-label="Editar checklist" onClick={editar} className="rounded-full p-2.5 text-grafite-2 hover:bg-creme cursor-pointer"><Pencil className="size-4" /></button>
            <button type="button" aria-label="Excluir checklist" onClick={excluir} className="rounded-full p-2.5 text-grafite-2 hover:bg-rosa-2 hover:text-rosa-escuro cursor-pointer"><Trash2 className="size-4" /></button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3"><ProgressBar pct={pct} className="flex-1" tom={pct === 100 ? 'oliva' : 'manteiga'} /><span className="num text-sm font-semibold">{feitos}/{l.itens.length}</span></div>
        <ul className="mt-3 flex-1 space-y-0.5">
          {l.itens.map(i => (
            <li key={i.id} className="group flex items-center gap-1">
              {editando === i.id ? (
                <form className="flex flex-1 items-center gap-1" onSubmit={e => { e.preventDefault(); if (!txt.trim()) return; upd(c => ({ ...c, itens: c.itens.map(x => x.id === i.id ? { ...x, texto: txt.trim() } : x) })); setEditando(null) }}>
                  <input autoFocus aria-label="Editar item" className="field min-h-10 flex-1 py-1.5" value={txt} onChange={e => setTxt(e.target.value)} onKeyDown={e => e.key === 'Escape' && setEditando(null)} />
                  <button type="submit" aria-label="Salvar item" className="rounded-full p-2 text-oliva hover:bg-salvia cursor-pointer"><Check className="size-4" /></button>
                  <button type="button" aria-label="Cancelar edição" onClick={() => setEditando(null)} className="rounded-full p-2 text-grafite-2 hover:bg-creme cursor-pointer"><X className="size-4" /></button>
                </form>
              ) : (
                <>
                  <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-creme">
                    <input type="checkbox" className="size-5 shrink-0 accent-[#5f6b3a]" checked={i.feito} onChange={() => { upd(c => ({ ...c, itens: c.itens.map(x => x.id === i.id ? { ...x, feito: !x.feito } : x) })); if (!i.feito && feitos + 1 === l.itens.length) toast(`Checklist “${l.titulo}” concluído!`) }} />
                    <span className={cx('text-[15px]', i.feito && 'text-grafite-2 line-through')}>{i.texto}</span>
                  </label>
                  <button type="button" aria-label={`Editar item ${i.texto}`} onClick={() => { setEditando(i.id); setTxt(i.texto) }} className="rounded-full p-2 text-grafite-2 opacity-60 transition hover:bg-creme hover:opacity-100 group-hover:opacity-100 cursor-pointer"><Pencil className="size-3.5" /></button>
                  <button type="button" aria-label={`Excluir item ${i.texto}`} onClick={() => upd(c => ({ ...c, itens: c.itens.filter(x => x.id !== i.id) }))} className="rounded-full p-2 text-grafite-2 opacity-60 transition hover:bg-rosa-2 hover:text-rosa-escuro hover:opacity-100 group-hover:opacity-100 cursor-pointer"><Trash2 className="size-3.5" /></button>
                </>
              )}
            </li>
          ))}
        </ul>
        <form className="mt-3 flex gap-2 border-t border-linha pt-3" onSubmit={e => { e.preventDefault(); if (!novo.trim()) { toast('Escreva o item antes de adicionar.', 'erro'); return } upd(c => ({ ...c, itens: [...c.itens, { id: uid(), texto: novo.trim(), feito: false }] })); setNovo('') }}>
          <input aria-label={`Novo item em ${l.titulo}`} className="field min-h-10 flex-1 py-1.5" placeholder="Adicionar item…" value={novo} onChange={e => setNovo(e.target.value)} maxLength={120} />
          <Button type="submit" tamanho="sm" variante="suave" aria-label="Adicionar item"><Plus className="size-4" /></Button>
        </form>
      </Card>
    </div>
  )
}

function FormChecklist({ c, fechar, salvar }: { c: Checklist | null; fechar: () => void; salvar: (c: Checklist) => void }) {
  const [f, setF] = useState({ titulo: '', categoria: CATEGORIAS_CONSULTORIO[0] as string })
  const [tentou, setTentou] = useState(false)
  useEffect(() => { if (c) { setF({ titulo: c.titulo, categoria: c.categoria }); setTentou(false) } }, [c])
  const erro = !f.titulo.trim() ? 'Dê um nome ao checklist.' : undefined
  return (
    <Modal aberto={!!c} onFechar={fechar} titulo={c?.id ? 'Editar checklist' : 'Novo checklist'}>
      <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (erro) return; salvar({ ...c!, titulo: f.titulo.trim(), categoria: f.categoria }) }}>
        <Field label="Nome" erro={tentou ? erro : undefined}>{id => <input id={id} className="field" value={f.titulo} onChange={e => setF({ ...f, titulo: e.target.value })} maxLength={80} />}</Field>
        <Field label="Etapa">{id => <select id={id} className="field" value={f.categoria} onChange={e => setF({ ...f, categoria: e.target.value })}>{CATEGORIAS_CONSULTORIO.map(x => <option key={x}>{x}</option>)}</select>}</Field>
        {!c?.id && <p className="text-[14px] text-grafite-2">Depois de criar, adicione os itens diretamente no cartão.</p>}
        <div className="flex justify-end gap-2"><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button type="submit">Salvar</Button></div>
      </form>
    </Modal>
  )
}
