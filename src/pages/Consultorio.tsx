import { useEffect, useMemo, useState } from 'react'
import { ClipboardList, Plus, Trash2, Pencil, Check, X, ChevronLeft, ChevronRight, CalendarDays, ListChecks, Copy } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, uid, hojeISO, parseISODate } from '../lib/storage'
import { Button, Card, Confirmar, cx, Field, Modal, PageHeader, ProgressBar } from '../components/ui'

// ---------------------------------------------------------------- tipos e constantes

export const CORES = [
  { id: 'oliva', nome: 'Verde', bg: '#e4e8d6', borda: '#5f6b3a', texto: '#33391c' },
  { id: 'rosa', nome: 'Rosa', bg: '#f6e1dc', borda: '#b86b5e', texto: '#6e3328' },
  { id: 'manteiga', nome: 'Amarelo', bg: '#f8ecbf', borda: '#c9a430', texto: '#5c4910' },
  { id: 'azul', nome: 'Azul', bg: '#dde8f0', borda: '#4f7a94', texto: '#24435a' },
  { id: 'lilas', nome: 'Lilás', bg: '#e9e3f3', borda: '#7d6aa8', texto: '#3f3163' },
  { id: 'cinza', nome: 'Cinza', bg: '#ebe7e0', borda: '#7a756c', texto: '#3c3934' },
] as const
type CorId = (typeof CORES)[number]['id']
const cor = (id: string) => CORES.find(c => c.id === id) ?? CORES[0]

interface Evento { id: string; data: string; inicio: string; fim: string; titulo: string; notas: string; cor: CorId }
interface Item { id: string; texto: string; feito: boolean }

const H_INI = 6
const H_FIM = 22
const ALT_HORA = 56 // px por hora
const HORAS = Array.from({ length: H_FIM - H_INI }, (_, i) => H_INI + i)
const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const min = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + (m || 0) }
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const addDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** Distribui eventos sobrepostos lado a lado. */
function layout(evs: Evento[]) {
  const ord = [...evs].sort((a, b) => min(a.inicio) - min(b.inicio) || min(b.fim) - min(a.fim))
  const res: { e: Evento; col: number; cols: number }[] = []
  let grupo: { e: Evento; col: number }[] = []
  let fimGrupo = -1
  const fechar = () => { const cols = Math.max(1, ...grupo.map(g => g.col + 1)); grupo.forEach(g => res.push({ ...g, cols })); grupo = [] }
  for (const e of ord) {
    if (min(e.inicio) >= fimGrupo) { fechar(); fimGrupo = -1 }
    const ocupadas = grupo.filter(g => min(g.e.fim) > min(e.inicio)).map(g => g.col)
    let col = 0
    while (ocupadas.includes(col)) col++
    grupo.push({ e, col })
    fimGrupo = Math.max(fimGrupo, min(e.fim))
  }
  fechar()
  return res
}

// ---------------------------------------------------------------- página

export default function Consultorio() {
  const [dia, setDia] = useState(hojeISO())
  return (
    <div className="space-y-6">
      <PageHeader titulo="Meu Consultório" subtitulo="Sua agenda de atendimentos e o checklist do dia, em um só lugar." icon={<ClipboardList className="size-6" />} tom="rosa" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Agenda dia={dia} setDia={setDia} />
        <ChecklistDoDia dia={dia} setDia={setDia} />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- agenda

function Agenda({ dia, setDia }: { dia: string; setDia: (d: string) => void }) {
  const { toast } = useApp()
  const [eventos, setEventos] = usePersistentState<Evento[]>('consultorio:agenda', [])
  const [modo, setModo] = usePersistentState<'semana' | 'dia'>('consultorio:modo', typeof window !== 'undefined' && window.innerWidth < 768 ? 'dia' : 'semana')
  const [edit, setEdit] = useState<Evento | null>(null)
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setAgora(new Date()), 60_000); return () => clearInterval(t) }, [])

  const ref = parseISODate(dia)
  const dias = useMemo(() => {
    if (modo === 'dia') return [ref]
    const ini = addDias(ref, -ref.getDay())
    return Array.from({ length: 7 }, (_, i) => addDias(ini, i))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dia, modo])
  const hoje = hojeISO()
  const mover = (n: number) => setDia(hojeISO(addDias(ref, n * (modo === 'semana' ? 7 : 1))))
  const titulo = modo === 'dia'
    ? ref.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
    : `${dias[0].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} – ${dias[6].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}`

  const novo = (data: string, inicioMin: number) => {
    const ini = Math.min(inicioMin, H_FIM * 60 - 30)
    setEdit({ id: '', data, inicio: hhmm(ini), fim: hhmm(Math.min(ini + 60, 23 * 60 + 59)), titulo: '', notas: '', cor: 'oliva' })
  }
  const agoraMin = agora.getHours() * 60 + agora.getMinutes()

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linha p-4">
        <div className="flex items-center gap-1">
          <Button variante="secundario" tamanho="sm" aria-label="Anterior" onClick={() => mover(-1)}><ChevronLeft className="size-4" /></Button>
          <Button variante="secundario" tamanho="sm" onClick={() => setDia(hoje)}>Hoje</Button>
          <Button variante="secundario" tamanho="sm" aria-label="Próximo" onClick={() => mover(1)}><ChevronRight className="size-4" /></Button>
          <h2 className="ml-2 flex items-center gap-2 text-[20px] first-letter:uppercase sm:text-[24px]"><CalendarDays className="size-5 text-oliva" />{titulo}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" aria-label="Ir para a data" className="field min-h-10 w-[150px] shrink-0 rounded-full px-3 py-1.5 text-sm" value={dia} onChange={e => e.target.value && setDia(e.target.value)} />
          <div className="flex shrink-0 rounded-full border border-linha bg-white p-1" role="radiogroup" aria-label="Visualização">
            {(['dia', 'semana'] as const).map(m => <button key={m} type="button" role="radio" aria-checked={modo === m} onClick={() => setModo(m)} className={cx('min-h-9 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold capitalize cursor-pointer', modo === m ? 'bg-oliva text-creme' : 'text-grafite-2')}>{m}</button>)}
          </div>
          <Button tamanho="sm" icon={<Plus className="size-4" />} onClick={() => novo(dia, Math.max(H_INI * 60, Math.ceil(agoraMin / 30) * 30))}>Novo</Button>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-auto scrollbar-thin">
        <div className={cx('relative', modo === 'semana' && 'min-w-[760px]')}>
          {/* cabeçalho dos dias */}
          <div className="sticky top-0 z-10 grid border-b border-linha bg-white" style={{ gridTemplateColumns: `56px repeat(${dias.length}, minmax(0,1fr))` }}>
            <div />
            {dias.map(d => {
              const iso = hojeISO(d)
              return (
                <button key={iso} type="button" onClick={() => setDia(iso)} className={cx('flex flex-col items-center py-2 transition cursor-pointer hover:bg-creme', iso === dia && modo === 'semana' && 'bg-salvia/50')}>
                  <span className="text-[12px] font-semibold text-grafite-2">{DIAS_CURTOS[d.getDay()]}</span>
                  <span className={cx('num flex size-8 items-center justify-center rounded-full text-[15px] font-semibold', iso === hoje ? 'bg-oliva text-creme' : 'text-grafite')}>{d.getDate()}</span>
                </button>
              )
            })}
          </div>

          {/* grade de horas */}
          <div className="grid" style={{ gridTemplateColumns: `56px repeat(${dias.length}, minmax(0,1fr))` }}>
            <div className="relative">
              {HORAS.map(h => <div key={h} style={{ height: ALT_HORA }} className="relative"><span className="num absolute -top-2.5 right-2 text-[12px] text-grafite-2">{h > H_INI ? `${String(h).padStart(2, '0')}:00` : ''}</span></div>)}
            </div>
            {dias.map(d => {
              const iso = hojeISO(d)
              const doDia = layout(eventos.filter(e => e.data === iso))
              return (
                <div key={iso} className="relative border-l border-linha">
                  {HORAS.map(h => (
                    <div key={h} style={{ height: ALT_HORA }} className="border-b border-linha/70">
                      {[0, 30].map(m => (
                        <button key={m} type="button" aria-label={`Adicionar em ${d.toLocaleDateString('pt-BR')} às ${hhmm(h * 60 + m)}`} onClick={() => novo(iso, h * 60 + m)}
                          className={cx('group block w-full transition hover:bg-salvia/40 cursor-pointer', m === 30 && 'border-t border-dashed border-linha/60')} style={{ height: ALT_HORA / 2 }}>
                          <span className="hidden items-center gap-1 pl-2 text-[12px] font-semibold text-oliva group-hover:flex"><Plus className="size-3.5" />{hhmm(h * 60 + m)}</span>
                        </button>
                      ))}
                    </div>
                  ))}
                  {iso === hoje && agoraMin >= H_INI * 60 && agoraMin <= H_FIM * 60 && (
                    <div className="pointer-events-none absolute inset-x-0 z-[5] flex items-center" style={{ top: ((agoraMin - H_INI * 60) / 60) * ALT_HORA }}>
                      <span className="-ml-1 size-2.5 rounded-full bg-rosa-escuro" /><span className="h-0.5 flex-1 bg-rosa-escuro" />
                    </div>
                  )}
                  {doDia.map(({ e, col, cols }) => {
                    const ini = Math.max(min(e.inicio), H_INI * 60)
                    const fim = Math.min(Math.max(min(e.fim), ini + 20), H_FIM * 60)
                    const c = cor(e.cor)
                    const curto = fim - ini <= 35
                    return (
                      <button key={e.id} type="button" onClick={() => setEdit(e)}
                        className="absolute z-[6] overflow-hidden rounded-lg border-l-[3px] px-1.5 py-1 text-left text-[12.5px] leading-tight shadow-sm transition hover:shadow-md hover:brightness-[.98] cursor-pointer"
                        style={{ top: ((ini - H_INI * 60) / 60) * ALT_HORA + 1, height: ((fim - ini) / 60) * ALT_HORA - 2, left: `calc(${(col / cols) * 100}% + 2px)`, width: `calc(${100 / cols}% - 4px)`, background: c.bg, borderColor: c.borda, color: c.texto }}
                        title={`${e.inicio}–${e.fim} · ${e.titulo}`}>
                        <span className="block truncate font-bold">{curto ? `${e.inicio} ${e.titulo}` : e.titulo}</span>
                        {!curto && <span className="num block truncate opacity-80">{e.inicio}–{e.fim}</span>}
                        {!curto && fim - ini >= 90 && e.notas && <span className="mt-0.5 line-clamp-2 block opacity-80">{e.notas}</span>}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <p className="border-t border-linha px-4 py-2.5 text-[13px] text-grafite-2">Clique em um horário para escrever. Os dados ficam salvos só neste navegador; evite colocar dados de saúde dos pacientes (use primeiro nome ou iniciais).</p>

      <FormEvento ev={edit} fechar={() => setEdit(null)}
        salvar={e => { setEventos(e.id ? eventos.map(x => x.id === e.id ? e : x) : [...eventos, { ...e, id: uid() }]); setDia(e.data); toast(e.id ? 'Horário atualizado.' : 'Adicionado à agenda.'); setEdit(null) }}
        excluir={id => { setEventos(eventos.filter(x => x.id !== id)); toast('Removido da agenda.', 'info'); setEdit(null) }}
        duplicar={e => { setEventos([...eventos, { ...e, id: uid(), data: hojeISO(addDias(parseISODate(e.data), 7)) }]); toast('Copiado para a semana seguinte.'); setEdit(null) }} />
    </Card>
  )
}

function FormEvento({ ev, fechar, salvar, excluir, duplicar }: { ev: Evento | null; fechar: () => void; salvar: (e: Evento) => void; excluir: (id: string) => void; duplicar: (e: Evento) => void }) {
  const [f, setF] = useState<Evento | null>(null)
  const [tentou, setTentou] = useState(false)
  const [conf, setConf] = useState(false)
  useEffect(() => { setF(ev); setTentou(false) }, [ev])
  if (!f) return null
  const erros = {
    titulo: !f.titulo.trim() ? 'Escreva o atendimento ou o compromisso.' : undefined,
    data: !f.data ? 'Escolha a data.' : undefined,
    fim: !/^\d{2}:\d{2}$/.test(f.inicio) || !/^\d{2}:\d{2}$/.test(f.fim) ? 'Informe os horários.' : min(f.fim) <= min(f.inicio) ? 'O fim precisa ser depois do início.' : undefined,
  }
  const c = cor(f.cor)
  return (
    <Modal aberto={!!ev} onFechar={fechar} titulo={f.id ? 'Editar horário' : 'Novo na agenda'}>
      <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (Object.values(erros).some(Boolean)) return; salvar({ ...f, titulo: f.titulo.trim() }) }}>
        <Field label="O que tem neste horário" erro={tentou ? erros.titulo : undefined}>{id => (
          <input id={id} className="field font-semibold" style={{ background: c.bg, color: c.texto, borderColor: c.borda }} value={f.titulo} onChange={e => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Consulta — Maria (retorno)" maxLength={80} aria-invalid={tentou && !!erros.titulo} />
        )}</Field>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Cor</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Cor">
            {CORES.map(k => (
              <button key={k.id} type="button" role="radio" aria-checked={f.cor === k.id} aria-label={k.nome} title={k.nome} onClick={() => setF({ ...f, cor: k.id })}
                className={cx('flex size-10 items-center justify-center rounded-full border-2 transition cursor-pointer', f.cor === k.id ? 'scale-110 shadow' : 'border-transparent hover:scale-105')}
                style={{ background: k.bg, borderColor: f.cor === k.id ? k.borda : 'transparent' }}>
                {f.cor === k.id ? <Check className="size-4" style={{ color: k.borda }} /> : <span className="size-3 rounded-full" style={{ background: k.borda }} />}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Data" erro={tentou ? erros.data : undefined}>{id => <input id={id} type="date" className="field px-2" value={f.data} onChange={e => setF({ ...f, data: e.target.value })} />}</Field>
          <Field label="Início">{id => <input id={id} type="time" step={300} className="field px-2" value={f.inicio} onChange={e => setF({ ...f, inicio: e.target.value })} />}</Field>
          <Field label="Fim" erro={tentou ? erros.fim : undefined}>{id => <input id={id} type="time" step={300} className="field px-2" value={f.fim} onChange={e => setF({ ...f, fim: e.target.value })} />}</Field>
        </div>
        <Field label="Anotações">{id => <textarea id={id} className="field min-h-[90px]" value={f.notas} onChange={e => setF({ ...f, notas: e.target.value })} placeholder="Ex.: levar material, confirmar por mensagem…" />}</Field>
        <div className="flex flex-wrap justify-between gap-2 pt-1">
          <div className="flex gap-2">
            {f.id && <Button variante="perigo" icon={<Trash2 className="size-4" />} onClick={() => setConf(true)}>Excluir</Button>}
            {f.id && <Button variante="fantasma" icon={<Copy className="size-4" />} onClick={() => duplicar(f)}>Repetir na próxima semana</Button>}
          </div>
          <div className="flex gap-2"><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button type="submit">Salvar</Button></div>
        </div>
      </form>
      <Confirmar aberto={conf} titulo="Excluir da agenda?" texto={`“${f.titulo}” (${f.inicio}–${f.fim}) será removido.`} onCancelar={() => setConf(false)} onConfirmar={() => { setConf(false); excluir(f.id) }} />
    </Modal>
  )
}

// ---------------------------------------------------------------- checklist do dia

function ChecklistDoDia({ dia, setDia }: { dia: string; setDia: (d: string) => void }) {
  const { toast } = useApp()
  const [listas, setListas] = usePersistentState<Record<string, Item[]>>('consultorio:checklistDia', {})
  const [novo, setNovo] = useState('')
  const [editando, setEditando] = useState<string | null>(null)
  const [txt, setTxt] = useState('')
  const itens = listas[dia] ?? []
  const setItens = (fn: (i: Item[]) => Item[]) => setListas(l => ({ ...l, [dia]: fn(l[dia] ?? []) }))
  const feitos = itens.filter(i => i.feito).length
  const d = parseISODate(dia)
  const anterior = Object.keys(listas).filter(k => k < dia && listas[k]?.length).sort().pop()

  return (
    <Card className="flex flex-col p-5 xl:sticky xl:top-24 xl:self-start">
      <p className="text-[13px] font-semibold text-oliva">Antes da consulta</p>
      <h2 className="flex items-center gap-2 text-[24px] leading-tight"><ListChecks className="size-5 text-oliva" />Checklist do dia</h2>
      <div className="mt-3 flex items-center justify-between gap-1 rounded-full bg-creme p-1">
        <button type="button" aria-label="Dia anterior" onClick={() => setDia(hojeISO(addDias(d, -1)))} className="rounded-full p-2 hover:bg-white cursor-pointer"><ChevronLeft className="size-4" /></button>
        <span className="text-sm font-semibold first-letter:uppercase">{dia === hojeISO() ? 'Hoje, ' : ''}{d.toLocaleDateString('pt-BR', { weekday: dia === hojeISO() ? undefined : 'short', day: '2-digit', month: 'short' })}</span>
        <button type="button" aria-label="Próximo dia" onClick={() => setDia(hojeISO(addDias(d, 1)))} className="rounded-full p-2 hover:bg-white cursor-pointer"><ChevronRight className="size-4" /></button>
      </div>
      {itens.length > 0 && <div className="mt-3 flex items-center gap-3"><ProgressBar pct={(feitos / itens.length) * 100} className="flex-1" /><span className="num text-sm font-semibold">{feitos}/{itens.length}</span></div>}

      <form className="mt-3 flex gap-2" onSubmit={e => { e.preventDefault(); if (!novo.trim()) { toast('Escreva o item antes de adicionar.', 'erro'); return } setItens(i => [...i, { id: uid(), texto: novo.trim(), feito: false }]); setNovo('') }}>
        <input aria-label="Novo item do checklist do dia" className="field min-h-11 flex-1" placeholder="Adicionar item…" value={novo} onChange={e => setNovo(e.target.value)} maxLength={120} />
        <Button type="submit" variante="suave" aria-label="Adicionar item"><Plus className="size-4" /></Button>
      </form>

      {itens.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-salvia-2 px-4 py-6 text-center text-[14.5px] text-grafite-2">
          Nenhum item para este dia.
          {anterior && <div className="mt-3"><Button variante="secundario" tamanho="sm" icon={<Copy className="size-4" />} onClick={() => { setItens(() => listas[anterior].map(i => ({ id: uid(), texto: i.texto, feito: false }))); toast('Itens copiados do último checklist.') }}>Copiar do último dia</Button></div>}
        </div>
      ) : (
        <ul className="mt-3 space-y-0.5">
          {itens.map(i => (
            <li key={i.id} className="group flex items-center gap-1">
              {editando === i.id ? (
                <form className="flex flex-1 items-center gap-1" onSubmit={e => { e.preventDefault(); if (!txt.trim()) return; setItens(l => l.map(x => x.id === i.id ? { ...x, texto: txt.trim() } : x)); setEditando(null) }}>
                  <input autoFocus aria-label="Editar item" className="field min-h-10 flex-1 py-1.5" value={txt} onChange={e => setTxt(e.target.value)} onKeyDown={e => e.key === 'Escape' && setEditando(null)} />
                  <button type="submit" aria-label="Salvar item" className="rounded-full p-2 text-oliva hover:bg-salvia cursor-pointer"><Check className="size-4" /></button>
                  <button type="button" aria-label="Cancelar edição" onClick={() => setEditando(null)} className="rounded-full p-2 text-grafite-2 hover:bg-creme cursor-pointer"><X className="size-4" /></button>
                </form>
              ) : (
                <>
                  <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-creme">
                    <input type="checkbox" className="size-5 shrink-0 accent-[#5f6b3a]" checked={i.feito} onChange={() => { setItens(l => l.map(x => x.id === i.id ? { ...x, feito: !x.feito } : x)); if (!i.feito && feitos + 1 === itens.length) toast('Checklist do dia concluído!') }} />
                    <span className={cx('text-[15px]', i.feito && 'text-grafite-2 line-through')}>{i.texto}</span>
                  </label>
                  <button type="button" aria-label={`Editar item ${i.texto}`} onClick={() => { setEditando(i.id); setTxt(i.texto) }} className="rounded-full p-2 text-grafite-2 opacity-60 hover:bg-creme hover:opacity-100 group-hover:opacity-100 cursor-pointer"><Pencil className="size-3.5" /></button>
                  <button type="button" aria-label={`Excluir item ${i.texto}`} onClick={() => setItens(l => l.filter(x => x.id !== i.id))} className="rounded-full p-2 text-grafite-2 opacity-60 hover:bg-rosa-2 hover:text-rosa-escuro hover:opacity-100 group-hover:opacity-100 cursor-pointer"><Trash2 className="size-3.5" /></button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
