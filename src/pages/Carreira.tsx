import { useEffect, useMemo, useState } from 'react'
import { BriefcaseBusiness, Calculator, Wallet, Target, Plus, Trash2, Pencil, RotateCcw, TrendingUp, TrendingDown, Check } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, uid, hojeISO } from '../lib/storage'
import { fmtBRL, fmtNum, parseNum, fmtData } from '../lib/format'
import { precificar } from '../lib/calc'
import { Aviso, Badge, Button, Card, Confirmar, cx, FavButton, Field, Modal, NumInput, PageHeader, ProgressBar, Resultado, SectionTitle, Tabs, Vazio } from '../components/ui'

type Aba = 'precificacao' | 'financas' | 'metas'

export default function Carreira() {
  const { param, clearParam } = useApp()
  const [aba, setAba] = usePersistentState<Aba>('carreira:aba', 'precificacao')
  useEffect(() => {
    if (param && ['precificacao', 'financas', 'metas'].includes(param)) setAba(param as Aba)
    if (param) clearParam()
  }, [param, clearParam, setAba])
  return (
    <div className="space-y-6">
      <PageHeader titulo="Minha Carreira" subtitulo="Precificação, organização financeira e planejamento profissional." icon={<BriefcaseBusiness className="size-6" />} tom="oliva" />
      <Tabs<Aba> ativo={aba} onChange={setAba} tabs={[{ id: 'precificacao', label: 'Precificação', icon: <Calculator className="size-4" /> }, { id: 'financas', label: 'Finanças', icon: <Wallet className="size-4" /> }, { id: 'metas', label: 'Metas e tarefas', icon: <Target className="size-4" /> }]} />
      {aba === 'precificacao' && <Precificacao />}
      {aba === 'financas' && <Financas />}
      {aba === 'metas' && <Metas />}
    </div>
  )
}

// ---------------------------------------------------------------- Precificação

const PRECO0 = { remuneracao: '5000', custos: '800', consultas: '20', deducoes: '10', faltas: '0' }

function Precificacao() {
  const [f, setF, reset] = usePersistentState('carreira:preco', PRECO0)
  const { toast, registrarAcesso } = useApp()
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const rem = parseNum(f.remuneracao), cus = parseNum(f.custos), con = parseNum(f.consultas), ded = parseNum(f.deducoes), fal = parseNum(f.faltas)
  const erros = {
    remuneracao: !(rem >= 0) ? 'Informe um valor ≥ 0.' : undefined,
    custos: !(cus >= 0) ? 'Informe um valor ≥ 0.' : undefined,
    consultas: !(con >= 1 && Number.isFinite(con)) ? 'Informe ao menos 1 consulta.' : undefined,
    deducoes: !(ded >= 0 && ded < 100) ? 'Use um percentual entre 0 e 99,9.' : undefined,
    faltas: !(fal >= 0 && fal < 100) ? 'Use um percentual entre 0 e 99.' : undefined,
  }
  const valido = !Object.values(erros).some(Boolean)
  const r = valido ? precificar({ remuneracao: rem, custosFixos: cus, consultas: con, deducoesPct: ded }) : null
  const conEfetivas = con * (1 - (fal || 0) / 100)
  const rFaltas = valido && fal > 0 && conEfetivas > 0 ? precificar({ remuneracao: rem, custosFixos: cus, consultas: conEfetivas, deducoesPct: ded }) : null
  const partes = r ? [
    { n: 'Remuneração', v: rem, c: '#5f6b3a' },
    { n: 'Custos fixos', v: cus, c: '#d9b84a' },
    { n: 'Taxas e tributos', v: r.deducoes, c: '#c98a7d' },
  ] : []
  return (
    <div className="fade-in space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-[28px] leading-tight">Precificação de consultas</h2><p className="mt-1 text-grafite-2">Todos os campos são editáveis e o resultado atualiza na hora.</p></div>
            <FavButton id="fer-precificacao" titulo="Precificação de consultas" />
          </div>
          <form className="mt-6 space-y-4" onSubmit={e => { e.preventDefault(); registrarAcesso('fer-precificacao'); toast(valido ? 'Preço calculado.' : 'Revise os campos destacados.', valido ? 'sucesso' : 'erro') }} noValidate>
            <Field label="Remuneração mensal desejada" erro={erros.remuneracao}>{id => <NumInput id={id} value={f.remuneracao} onChange={set('remuneracao')} sufixo="R$" invalido={!!erros.remuneracao} />}</Field>
            <Field label="Custos fixos profissionais (mês)" erro={erros.custos} hint="Aluguel, softwares, CRN, contador, internet, materiais.">{id => <NumInput id={id} value={f.custos} onChange={set('custos')} sufixo="R$" invalido={!!erros.custos} />}</Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Consultas pagas/mês" erro={erros.consultas}>{id => <NumInput id={id} value={f.consultas} onChange={set('consultas')} step={1} invalido={!!erros.consultas} />}</Field>
              <Field label="Taxas e tributos" erro={erros.deducoes} hint="% sobre o faturamento">{id => <NumInput id={id} value={f.deducoes} onChange={set('deducoes')} sufixo="%" invalido={!!erros.deducoes} />}</Field>
            </div>
            <Field label="Simular faltas/cancelamentos (opcional)" erro={erros.faltas} hint="% das consultas previstas que não são pagas.">{id => <NumInput id={id} value={f.faltas} onChange={set('faltas')} sufixo="%" invalido={!!erros.faltas} />}</Field>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" icon={<Calculator className="size-4" />}>Calcular</Button>
              <Button variante="secundario" icon={<RotateCcw className="size-4" />} onClick={() => { reset(); toast('Valores do exemplo restaurados.', 'info') }}>Limpar / exemplo</Button>
            </div>
          </form>
        </Card>
        <div className="space-y-4" aria-live="polite">
          {r ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Resultado label="Faturamento necessário" valor={fmtBRL(r.faturamento)} detalhe="por mês" />
                <Resultado destaque label="Preço médio por consulta" valor={fmtBRL(r.preco)} detalhe={`${fmtNum(con)} consultas pagas`} />
              </div>
              {rFaltas && (
                <div className="rounded-2xl border border-manteiga bg-manteiga-2 p-4">
                  <p className="text-[13px] font-semibold text-[#6b5617]">Com {fmtNum(fal)}% de faltas ({fmtNum(conEfetivas, 1)} consultas efetivas)</p>
                  <p className="num mt-1 text-[24px] font-semibold">{fmtBRL(rFaltas.preco)} <span className="text-base font-medium text-grafite-2">por consulta</span></p>
                </div>
              )}
              <Card className="p-5">
                <p className="text-sm font-semibold text-oliva">Composição do faturamento</p>
                <div className="mt-3 flex h-4 overflow-hidden rounded-full" role="img" aria-label={partes.map(p => `${p.n} ${fmtBRL(p.v)}`).join(', ')}>
                  {partes.map(p => <div key={p.n} style={{ width: `${(p.v / r.faturamento) * 100}%`, background: p.c }} />)}
                </div>
                <ul className="mt-3 space-y-1.5 text-[14.5px]">
                  {partes.map(p => (
                    <li key={p.n} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: p.c }} />{p.n}</span><span className="num font-semibold">{fmtBRL(p.v)} <span className="font-normal text-grafite-2">({fmtNum((p.v / r.faturamento) * 100, 1)}%)</span></span></li>
                  ))}
                </ul>
              </Card>
              <Card className="p-5 text-[14.5px]">
                <p className="text-sm font-semibold text-oliva">Fórmula</p>
                <p className="num mt-2 rounded-xl bg-creme px-3 py-2">Faturamento = ({fmtBRL(rem)} + {fmtBRL(cus)}) ÷ (1 − {fmtNum(ded, 1)}%) = {fmtBRL(r.faturamento)}</p>
                <p className="num mt-2 rounded-xl bg-creme px-3 py-2">Preço médio = {fmtBRL(r.faturamento)} ÷ {fmtNum(con)} = {fmtBRL(r.preco)}</p>
                <p className="mt-2 text-grafite-2">A divisão por (1 − deduções) garante que, depois de descontadas as taxas sobre o faturamento, sobrem exatamente remuneração + custos.</p>
              </Card>
            </>
          ) : <Vazio titulo="Revise os campos" texto="Preencha valores válidos para ver o preço." />}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ['Faltas e retornos', 'Faltas, cancelamentos e retornos incluídos no pacote reduzem as consultas efetivamente pagas. Use o campo de simulação de faltas para ver o impacto.'],
          ['Custos variáveis', 'Taxas de maquininha, materiais impressos e deslocamentos variam com o volume de atendimentos. Considere incluí-los no percentual de deduções.'],
          ['Reservas', 'Inclua no custo fixo uma reserva para férias, 13º, cursos e meses de menor movimento. Autônomas não têm esses valores garantidos.'],
          ['Tributação efetiva', 'O percentual real depende do regime (carnê-leão, Simples Nacional, etc.) e do faturamento. Confirme com um contador; o valor padrão de 10% é apenas exemplo.'],
        ].map(([t, x]) => <Card key={t} className="p-5"><p className="serif text-lg">{t}</p><p className="mt-1 text-[14.5px] text-grafite-2">{x}</p></Card>)}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Finanças

interface Lanc { id: string; tipo: 'receita' | 'despesa'; descricao: string; valor: number; data: string; categoria: string }
const CAT_REC = ['Consultas', 'Pacotes', 'Palestras', 'Produtos digitais', 'Outras receitas']
const CAT_DESP = ['Aluguel/sala', 'Software', 'Marketing', 'Educação', 'Impostos', 'Materiais', 'Outras despesas']

const mesDe = (iso: string) => iso.slice(0, 7)
const nomeMes = (ym: string, curto = false) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', curto ? { month: 'short' } : { month: 'long', year: 'numeric' }) }
const somarMes = (ym: string, d: number) => { const [y, m] = ym.split('-').map(Number); const dt = new Date(y, m - 1 + d, 1); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}` }

function Financas() {
  const { toast } = useApp()
  const [lancs, setLancs] = usePersistentState<Lanc[]>('fin:lancamentos', [])
  const [metas, setMetas] = usePersistentState<Record<string, number>>('fin:metas', {})
  const [mes, setMes] = useState(mesDe(hojeISO()))
  const [edit, setEdit] = useState<Lanc | null>(null)
  const [excluir, setExcluir] = useState<Lanc | null>(null)
  const [metaTxt, setMetaTxt] = useState('')

  const doMes = lancs.filter(l => mesDe(l.data) === mes).sort((a, b) => b.data.localeCompare(a.data))
  const rec = doMes.filter(l => l.tipo === 'receita').reduce((s, l) => s + l.valor, 0)
  const desp = doMes.filter(l => l.tipo === 'despesa').reduce((s, l) => s + l.valor, 0)
  const lucro = rec - desp
  const meta = metas[mes] ?? 0
  useEffect(() => setMetaTxt(meta ? String(meta) : ''), [mes, meta])

  const historico = useMemo(() => Array.from({ length: 6 }, (_, i) => somarMes(mes, i - 5)).map(m => {
    const l = lancs.filter(x => mesDe(x.data) === m)
    return { m, rec: l.filter(x => x.tipo === 'receita').reduce((s, x) => s + x.valor, 0), desp: l.filter(x => x.tipo === 'despesa').reduce((s, x) => s + x.valor, 0) }
  }), [lancs, mes])
  const maxH = Math.max(1, ...historico.flatMap(h => [h.rec, h.desp]))

  const carregarExemplo = () => {
    const ex: Lanc[] = []
    for (let i = -2; i <= 0; i++) {
      const m = somarMes(mesDe(hojeISO()), i)
      ex.push({ id: uid(), tipo: 'receita', descricao: 'Consultas (exemplo)', valor: 3200 + (i + 2) * 450, data: `${m}-10`, categoria: 'Consultas' })
      ex.push({ id: uid(), tipo: 'receita', descricao: 'Pacotes trimestrais (exemplo)', valor: 1500 + (i + 2) * 200, data: `${m}-15`, categoria: 'Pacotes' })
      ex.push({ id: uid(), tipo: 'despesa', descricao: 'Sublocação de sala (exemplo)', valor: 600, data: `${m}-05`, categoria: 'Aluguel/sala' })
      ex.push({ id: uid(), tipo: 'despesa', descricao: 'Software de atendimento (exemplo)', valor: 120, data: `${m}-06`, categoria: 'Software' })
    }
    setLancs([...ex, ...lancs])
    toast('Lançamentos de exemplo adicionados. Edite ou exclua quando quiser.', 'info')
  }

  return (
    <div className="fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-full border border-linha bg-white p-1">
          <Button variante="fantasma" tamanho="sm" aria-label="Mês anterior" onClick={() => setMes(somarMes(mes, -1))}>‹</Button>
          <span className="min-w-[150px] text-center font-semibold capitalize">{nomeMes(mes)}</span>
          <Button variante="fantasma" tamanho="sm" aria-label="Próximo mês" onClick={() => setMes(somarMes(mes, 1))}>›</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {lancs.length === 0 && <Button variante="secundario" tamanho="sm" onClick={carregarExemplo}>Carregar exemplo</Button>}
          <Button tamanho="sm" icon={<Plus className="size-4" />} onClick={() => setEdit({ id: '', tipo: 'receita', descricao: '', valor: 0, data: mes === mesDe(hojeISO()) ? hojeISO() : `${mes}-01`, categoria: CAT_REC[0] })}>Novo lançamento</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Resultado label="Receitas (faturamento)" valor={fmtBRL(rec)} />
        <Resultado label="Despesas" valor={fmtBRL(desp)} />
        <Resultado destaque label="Lucro estimado" valor={fmtBRL(lucro)} detalhe={rec ? `Margem de ${fmtNum((lucro / rec) * 100, 0)}%` : undefined} />
        <Card className="p-4">
          <p className="text-[13px] font-semibold text-grafite-2">Meta de faturamento</p>
          <form className="mt-1 flex gap-1.5" onSubmit={e => { e.preventDefault(); const v = parseNum(metaTxt); if (!(v >= 0)) { toast('Informe uma meta válida.', 'erro'); return } setMetas({ ...metas, [mes]: v }); toast('Meta do mês salva.') }}>
            <input aria-label="Meta mensal" type="number" inputMode="decimal" className="field num min-h-10 py-1.5" placeholder="R$" value={metaTxt} onChange={e => setMetaTxt(e.target.value)} />
            <Button type="submit" tamanho="sm" aria-label="Salvar meta"><Check className="size-4" /></Button>
          </form>
          {meta > 0 && <><ProgressBar pct={(rec / meta) * 100} className="mt-2" label="Progresso da meta" /><p className="num mt-1 text-[12px] text-grafite-2">{fmtNum((rec / meta) * 100)}% de {fmtBRL(meta)}</p></>}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Card className="p-5">
          <p className="text-sm font-semibold text-oliva">Histórico — últimos 6 meses</p>
          <div className="mt-4 flex h-48 items-end gap-2 sm:gap-4" role="img" aria-label="Gráfico de receitas e despesas por mês">
            {historico.map(h => (
              <button key={h.m} type="button" onClick={() => setMes(h.m)} className={cx('flex h-full flex-1 flex-col items-center justify-end gap-1 rounded-xl px-0.5 pb-1 transition cursor-pointer', h.m === mes ? 'bg-salvia/60' : 'hover:bg-creme')} title={`${nomeMes(h.m)}: receitas ${fmtBRL(h.rec)}, despesas ${fmtBRL(h.desp)}`}>
                <div className="flex w-full flex-1 items-end justify-center gap-1">
                  <div className="w-1/3 max-w-5 rounded-t-md bg-oliva transition-[height]" style={{ height: `${(h.rec / maxH) * 100}%` }} />
                  <div className="w-1/3 max-w-5 rounded-t-md bg-rosa-escuro/70 transition-[height]" style={{ height: `${(h.desp / maxH) * 100}%` }} />
                </div>
                <span className="text-[12px] capitalize text-grafite-2">{nomeMes(h.m, true).replace('.', '')}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-4 text-[13px] text-grafite-2"><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-oliva" />Receitas</span><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-rosa-escuro/70" />Despesas</span></div>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-semibold text-oliva">Lançamentos de {nomeMes(mes)}</p>
          {doMes.length === 0 ? <p className="mt-4 text-grafite-2">Nenhum lançamento neste mês.</p> : (
            <ul className="mt-2 divide-y divide-linha">
              {doMes.map(l => (
                <li key={l.id} className="flex items-center gap-3 py-2.5">
                  <span className={cx('flex size-9 shrink-0 items-center justify-center rounded-full', l.tipo === 'receita' ? 'bg-salvia text-oliva' : 'bg-rosa-2 text-rosa-escuro')}>{l.tipo === 'receita' ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{l.descricao}</p><p className="text-[13px] text-grafite-2">{fmtData(l.data, { day: '2-digit', month: 'short' })} · {l.categoria}</p></div>
                  <span className={cx('num shrink-0 font-semibold', l.tipo === 'despesa' && 'text-rosa-escuro')}>{l.tipo === 'despesa' ? '−' : ''}{fmtBRL(l.valor)}</span>
                  <button type="button" aria-label={`Editar ${l.descricao}`} className="rounded-full p-2 text-grafite-2 hover:bg-creme cursor-pointer" onClick={() => setEdit(l)}><Pencil className="size-4" /></button>
                  <button type="button" aria-label={`Excluir ${l.descricao}`} className="rounded-full p-2 text-grafite-2 hover:bg-rosa-2 hover:text-rosa-escuro cursor-pointer" onClick={() => setExcluir(l)}><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Aviso tom="salvia">Dados salvos apenas neste navegador. Este controle é gerencial e não substitui a escrituração contábil e fiscal.</Aviso>

      <FormLanc l={edit} fechar={() => setEdit(null)} salvar={l => {
        if (l.id) setLancs(lancs.map(x => (x.id === l.id ? l : x)))
        else setLancs([{ ...l, id: uid() }, ...lancs])
        setMes(mesDe(l.data))
        toast(l.id ? 'Lançamento atualizado.' : 'Lançamento adicionado.')
        setEdit(null)
      }} />
      <Confirmar aberto={!!excluir} titulo="Excluir lançamento?" texto={`“${excluir?.descricao}” será removido.`} onCancelar={() => setExcluir(null)} onConfirmar={() => { setLancs(lancs.filter(x => x.id !== excluir!.id)); setExcluir(null); toast('Lançamento excluído.', 'info') }} />
    </div>
  )
}

function FormLanc({ l, fechar, salvar }: { l: Lanc | null; fechar: () => void; salvar: (l: Lanc) => void }) {
  const [f, setF] = useState({ tipo: 'receita' as Lanc['tipo'], descricao: '', valor: '', data: hojeISO(), categoria: CAT_REC[0] })
  const [tentou, setTentou] = useState(false)
  useEffect(() => { if (l) { setF({ tipo: l.tipo, descricao: l.descricao, valor: l.valor ? String(l.valor) : '', data: l.data, categoria: l.categoria }); setTentou(false) } }, [l])
  const valor = parseNum(f.valor)
  const erros = { descricao: !f.descricao.trim() ? 'Descreva o lançamento.' : undefined, valor: !(valor > 0) ? 'Informe um valor maior que zero.' : undefined, data: !/^\d{4}-\d{2}-\d{2}$/.test(f.data) ? 'Informe a data.' : undefined }
  const cats = f.tipo === 'receita' ? CAT_REC : CAT_DESP
  return (
    <Modal aberto={!!l} onFechar={fechar} titulo={l?.id ? 'Editar lançamento' : 'Novo lançamento'}>
      <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (Object.values(erros).some(Boolean)) return; salvar({ id: l!.id, tipo: f.tipo, descricao: f.descricao.trim(), valor, data: f.data, categoria: f.categoria }) }}>
        <div className="grid grid-cols-2 gap-1 rounded-full border border-linha bg-creme p-1" role="radiogroup" aria-label="Tipo">
          {(['receita', 'despesa'] as const).map(t => <button key={t} type="button" role="radio" aria-checked={f.tipo === t} onClick={() => setF({ ...f, tipo: t, categoria: (t === 'receita' ? CAT_REC : CAT_DESP)[0] })} className={cx('min-h-10 rounded-full text-sm font-semibold capitalize cursor-pointer', f.tipo === t ? 'bg-white text-oliva shadow-sm' : 'text-grafite-2')}>{t}</button>)}
        </div>
        <Field label="Descrição" erro={tentou ? erros.descricao : undefined}>{id => <input id={id} className="field" value={f.descricao} onChange={e => setF({ ...f, descricao: e.target.value })} aria-invalid={tentou && !!erros.descricao} maxLength={80} />}</Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Valor" erro={tentou ? erros.valor : undefined}>{id => <NumInput id={id} value={f.valor} onChange={v => setF({ ...f, valor: v })} sufixo="R$" invalido={tentou && !!erros.valor} />}</Field>
          <Field label="Data" erro={tentou ? erros.data : undefined}>{id => <input id={id} type="date" className="field" value={f.data} onChange={e => setF({ ...f, data: e.target.value })} />}</Field>
        </div>
        <Field label="Categoria">{id => <select id={id} className="field" value={f.categoria} onChange={e => setF({ ...f, categoria: e.target.value })}>{cats.map(c => <option key={c}>{c}</option>)}</select>}</Field>
        <div className="flex justify-end gap-2 pt-2"><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button type="submit">Salvar</Button></div>
      </form>
    </Modal>
  )
}

// ---------------------------------------------------------------- Metas e tarefas

interface Meta { id: string; titulo: string; area: string; prazo: string; atual: number; alvo: number; unidade: string }
interface Tarefa { id: string; texto: string; feita: boolean; metaId?: string; prioridade: 'alta' | 'media' | 'baixa' }
const AREAS = ['Clínica', 'Financeira', 'Formação', 'Marketing', 'Pessoal']

function Metas() {
  const { toast } = useApp()
  const [metas, setMetas] = usePersistentState<Meta[]>('carreira:metas', [
    { id: 'm-ex1', titulo: 'Atender 20 consultas pagas por mês (exemplo)', area: 'Clínica', prazo: '', atual: 8, alvo: 20, unidade: 'consultas' },
  ])
  const [tarefas, setTarefas] = usePersistentState<Tarefa[]>('carreira:tarefas', [
    { id: 't-ex1', texto: 'Definir política de cancelamento (exemplo)', feita: false, prioridade: 'alta', metaId: 'm-ex1' },
  ])
  const [edit, setEdit] = useState<Meta | null>(null)
  const [nova, setNova] = useState('')
  const [prio, setPrio] = useState<Tarefa['prioridade']>('media')
  const [filtro, setFiltro] = useState<'todas' | 'abertas' | 'feitas'>('abertas')
  const [excluir, setExcluir] = useState<Meta | null>(null)

  const tarefasVis = tarefas.filter(t => filtro === 'todas' || (filtro === 'feitas' ? t.feita : !t.feita))
  const ordem = { alta: 0, media: 1, baixa: 2 }
  return (
    <div className="fade-in grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <section>
        <SectionTitle acao={<Button tamanho="sm" icon={<Plus className="size-4" />} onClick={() => setEdit({ id: '', titulo: '', area: AREAS[0], prazo: '', atual: 0, alvo: 1, unidade: '' })}>Nova meta</Button>}>Metas profissionais</SectionTitle>
        {metas.length === 0 ? <Vazio titulo="Nenhuma meta ainda" texto="Defina objetivos mensuráveis e acompanhe o progresso." /> : (
          <div className="space-y-3">
            {metas.map(m => {
              const pct = m.alvo > 0 ? (m.atual / m.alvo) * 100 : 0
              return (
                <Card key={m.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><Badge tom="cinza">{m.area}</Badge><p className="mt-2 font-semibold leading-snug">{m.titulo}</p>{m.prazo && <p className="text-[13px] text-grafite-2">Prazo: {fmtData(m.prazo)}</p>}</div>
                    <div className="flex shrink-0">
                      <button type="button" aria-label="Editar meta" className="rounded-full p-2 text-grafite-2 hover:bg-creme cursor-pointer" onClick={() => setEdit(m)}><Pencil className="size-4" /></button>
                      <button type="button" aria-label="Excluir meta" className="rounded-full p-2 text-grafite-2 hover:bg-rosa-2 hover:text-rosa-escuro cursor-pointer" onClick={() => setExcluir(m)}><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3"><ProgressBar pct={pct} className="flex-1" /><span className="num text-sm font-semibold">{fmtNum(Math.min(pct, 999))}%</span></div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <Button variante="secundario" tamanho="sm" aria-label="Diminuir progresso" onClick={() => setMetas(metas.map(x => x.id === m.id ? { ...x, atual: Math.max(0, x.atual - 1) } : x))}>−1</Button>
                    <span className="num font-semibold">{fmtNum(m.atual, m.atual % 1 ? 1 : 0)} / {fmtNum(m.alvo, m.alvo % 1 ? 1 : 0)} {m.unidade}</span>
                    <Button variante="secundario" tamanho="sm" aria-label="Aumentar progresso" onClick={() => { const at = m.atual + 1; setMetas(metas.map(x => x.id === m.id ? { ...x, atual: at } : x)); if (at === m.alvo) toast('Meta alcançada! Parabéns.') }}>+1</Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>
      <section>
        <SectionTitle>Tarefas</SectionTitle>
        <Card className="p-5">
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={e => { e.preventDefault(); if (!nova.trim()) { toast('Escreva a tarefa antes de adicionar.', 'erro'); return } setTarefas([{ id: uid(), texto: nova.trim(), feita: false, prioridade: prio }, ...tarefas]); setNova(''); toast('Tarefa adicionada.') }}>
            <input aria-label="Nova tarefa" className="field flex-1" placeholder="Nova tarefa…" value={nova} onChange={e => setNova(e.target.value)} maxLength={120} />
            <select aria-label="Prioridade" className="field sm:w-32" value={prio} onChange={e => setPrio(e.target.value as Tarefa['prioridade'])}><option value="alta">Alta</option><option value="media">Média</option><option value="baixa">Baixa</option></select>
            <Button type="submit" icon={<Plus className="size-4" />}>Adicionar</Button>
          </form>
          <div className="mt-4 flex gap-1.5">
            {(['abertas', 'feitas', 'todas'] as const).map(x => <button key={x} type="button" aria-pressed={filtro === x} onClick={() => setFiltro(x)} className={cx('min-h-9 rounded-full px-3 text-sm font-semibold capitalize cursor-pointer', filtro === x ? 'bg-salvia text-oliva-escuro' : 'text-grafite-2 hover:bg-creme')}>{x} <span className="num opacity-70">{tarefas.filter(t => x === 'todas' || (x === 'feitas' ? t.feita : !t.feita)).length}</span></button>)}
          </div>
          <ul className="mt-2 divide-y divide-linha">
            {tarefasVis.length === 0 && <li className="py-6 text-center text-grafite-2">Nada por aqui.</li>}
            {[...tarefasVis].sort((a, b) => ordem[a.prioridade] - ordem[b.prioridade]).map(t => (
              <li key={t.id} className="flex items-center gap-3 py-2">
                <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3">
                  <input type="checkbox" className="size-5 accent-[#5f6b3a]" checked={t.feita} onChange={() => setTarefas(tarefas.map(x => x.id === t.id ? { ...x, feita: !x.feita } : x))} />
                  <span className={cx('flex-1', t.feita && 'text-grafite-2 line-through')}>{t.texto}</span>
                </label>
                <Badge tom={t.prioridade === 'alta' ? 'rosa' : t.prioridade === 'media' ? 'manteiga' : 'cinza'}>{t.prioridade === 'media' ? 'média' : t.prioridade}</Badge>
                <button type="button" aria-label={`Excluir tarefa ${t.texto}`} className="rounded-full p-2 text-grafite-2 hover:bg-rosa-2 hover:text-rosa-escuro cursor-pointer" onClick={() => { setTarefas(tarefas.filter(x => x.id !== t.id)); toast('Tarefa excluída.', 'info') }}><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        </Card>
      </section>
      <FormMeta m={edit} fechar={() => setEdit(null)} salvar={m => { setMetas(m.id ? metas.map(x => x.id === m.id ? m : x) : [...metas, { ...m, id: uid() }]); toast(m.id ? 'Meta atualizada.' : 'Meta criada.'); setEdit(null) }} />
      <Confirmar aberto={!!excluir} titulo="Excluir meta?" texto={`“${excluir?.titulo}” será removida.`} onCancelar={() => setExcluir(null)} onConfirmar={() => { setMetas(metas.filter(x => x.id !== excluir!.id)); setExcluir(null); toast('Meta excluída.', 'info') }} />
    </div>
  )
}

function FormMeta({ m, fechar, salvar }: { m: Meta | null; fechar: () => void; salvar: (m: Meta) => void }) {
  const [f, setF] = useState({ titulo: '', area: AREAS[0], prazo: '', atual: '0', alvo: '1', unidade: '' })
  const [tentou, setTentou] = useState(false)
  useEffect(() => { if (m) { setF({ titulo: m.titulo, area: m.area, prazo: m.prazo, atual: String(m.atual), alvo: String(m.alvo), unidade: m.unidade }); setTentou(false) } }, [m])
  const alvo = parseNum(f.alvo), atual = parseNum(f.atual)
  const erros = { titulo: !f.titulo.trim() ? 'Descreva a meta.' : undefined, alvo: !(alvo > 0) ? 'O alvo deve ser maior que zero.' : undefined, atual: !(atual >= 0) ? 'Valor inválido.' : undefined }
  return (
    <Modal aberto={!!m} onFechar={fechar} titulo={m?.id ? 'Editar meta' : 'Nova meta'}>
      <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (Object.values(erros).some(Boolean)) return; salvar({ id: m!.id, titulo: f.titulo.trim(), area: f.area, prazo: f.prazo, atual, alvo, unidade: f.unidade.trim() }) }}>
        <Field label="Meta" erro={tentou ? erros.titulo : undefined}>{id => <input id={id} className="field" value={f.titulo} onChange={e => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: Concluir pós-graduação" maxLength={100} />}</Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Área">{id => <select id={id} className="field" value={f.area} onChange={e => setF({ ...f, area: e.target.value })}>{AREAS.map(a => <option key={a}>{a}</option>)}</select>}</Field>
          <Field label="Prazo">{id => <input id={id} type="date" className="field" value={f.prazo} onChange={e => setF({ ...f, prazo: e.target.value })} />}</Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Atual" erro={tentou ? erros.atual : undefined}>{id => <NumInput id={id} value={f.atual} onChange={v => setF({ ...f, atual: v })} />}</Field>
          <Field label="Alvo" erro={tentou ? erros.alvo : undefined}>{id => <NumInput id={id} value={f.alvo} onChange={v => setF({ ...f, alvo: v })} />}</Field>
          <Field label="Unidade">{id => <input id={id} className="field" value={f.unidade} onChange={e => setF({ ...f, unidade: e.target.value })} placeholder="ex.: consultas" />}</Field>
        </div>
        <div className="flex justify-end gap-2 pt-2"><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button type="submit">Salvar</Button></div>
      </form>
    </Modal>
  )
}
