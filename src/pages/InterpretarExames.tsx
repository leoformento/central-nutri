import { useState, type ReactNode } from 'react'
import { RotateCcw, SlidersHorizontal, Check, Info } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState } from '../lib/storage'
import { fmtNum, parseNum } from '../lib/format'
import type { Sexo } from '../lib/calc'
import { FAIXAS_PADRAO, GRUPOS, FONTE_REFERENCIAS, type Faixa, type Grupo } from '../data/referencias-exames'
import { Aviso, Button, Card, cx } from '../components/ui'

export { FAIXAS_PADRAO, GRUPOS, FONTE_REFERENCIAS } from '../data/referencias-exames'
export type { Faixa } from '../data/referencias-exames'

/** Texto da faixa: "4,4 a 4,9", "< 100" ou "> 60". */
export function textoFaixa(min: number, max: number) {
  if (!Number.isFinite(max)) return `> ${n(min)}`
  if (min === 0) return `< ${n(max)}`
  return `${n(min)} a ${n(max)}`
}

/** Posição do marcador na barra (25%–75% é a faixa). */
export function posicao(v: number, min: number, max: number) {
  const topo = Number.isFinite(max) ? max : min * 2 || 1
  const largura = topo - min || 1
  return Math.max(2, Math.min(98, ((v - min) / largura) * 50 + 25))
}

export type Status = 'baixo' | 'normal' | 'alto'
export function classificar(v: number, min: number, max: number): Status {
  if (v < min) return 'baixo'
  if (v > max) return 'alto'
  return 'normal'
}

const ESTILO: Record<Status, { rotulo: string; cls: string }> = {
  baixo: { rotulo: 'Baixo', cls: 'bg-manteiga text-[#6b5617]' },
  normal: { rotulo: 'Normal', cls: 'bg-oliva text-creme' },
  alto: { rotulo: 'Alto', cls: 'bg-rosa-escuro text-white' },
}

function n(x: number) { return fmtNum(x, x % 1 ? (Math.round(x * 10) === x * 10 ? 1 : 2) : 0) }

export default function InterpretarExames() {
  const { toast } = useApp()
  const [ajustes, setAjustes, resetAjustes] = usePersistentState<Record<string, [number, number]>>('exames:faixas', {})
  const [sexo, setSexo] = usePersistentState<Sexo>('exames:sexo', 'feminino')
  // Resultados ficam só na memória da página (não são salvos), por serem dados de saúde.
  const [valores, setValores] = useState<Record<string, string>>({})
  const [editando, setEditando] = useState<string | null>(null)
  const [rascunho, setRascunho] = useState({ min: '', max: '' })
  const [grupo, setGrupo] = useState<Grupo | 'todos'>('todos')
  const [info, setInfo] = useState<string | null>(null)
  const visiveis = grupo === 'todos' ? GRUPOS : [grupo]

  const faixaDe = (f: Faixa): [number, number] => ajustes[f.id] ?? (f.porSexo ? f.porSexo[sexo] : [f.min, f.max])
  const preenchidos = FAIXAS_PADRAO.filter(f => Number.isFinite(parseNum(valores[f.id] ?? '')))
  const contagem = { baixo: 0, normal: 0, alto: 0 }
  preenchidos.forEach(f => { const [a, b] = faixaDe(f); contagem[classificar(parseNum(valores[f.id]), a, b)]++ })

  return (
    <div className="fade-in space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="max-w-xl">
          <h2 className="text-[26px] leading-tight">Interpretar resultados</h2>
          <p className="mt-1 text-grafite-2">Digite o valor que veio no exame. O resultado aparece na hora como <strong>baixo</strong>, <strong>normal</strong> ou <strong>alto</strong>, pelas faixas ideais da planilha de referências da equipe ({FAIXAS_PADRAO.length} exames).</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="grid grid-cols-2 gap-1 rounded-full border border-linha bg-creme p-1" role="radiogroup" aria-label="Sexo (muda as faixas de alguns exames)">
            {(['feminino', 'masculino'] as const).map(s => <button key={s} type="button" role="radio" aria-checked={sexo === s} onClick={() => setSexo(s)} className={cx('min-h-9 rounded-full px-3 text-sm font-semibold capitalize cursor-pointer', sexo === s ? 'bg-white text-oliva shadow-sm' : 'text-grafite-2')}>{s}</button>)}
          </div>
          <Button variante="secundario" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { setValores({}); toast('Resultados apagados.', 'info') }}>Limpar resultados</Button>
        </div>
      </Card>

      {preenchidos.length > 0 && (
        <div className="grid grid-cols-3 gap-3" aria-live="polite">
          {(['baixo', 'normal', 'alto'] as const).map(s => (
            <div key={s} className={cx('rounded-2xl p-4', s === 'normal' ? 'bg-salvia' : s === 'baixo' ? 'bg-manteiga-2' : 'bg-rosa-2')}>
              <p className="text-[13px] font-semibold text-grafite-2">{ESTILO[s].rotulo}</p>
              <p className="num text-[28px] leading-tight font-semibold">{contagem[s]}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Grupo de exames">
        <Chip ativo={grupo === 'todos'} onClick={() => setGrupo('todos')}>Todos</Chip>
        {GRUPOS.map(g => <Chip key={g} ativo={grupo === g} onClick={() => setGrupo(g)}>{g}</Chip>)}
      </div>

      {visiveis.map(g => (
      <section key={g} className="card px-4 pb-2 pt-4 sm:px-5" aria-labelledby={'grupo-' + g}>
      <h3 id={'grupo-' + g} className="serif text-[20px] leading-tight">{g}</h3>
      <div className="mt-1 grid grid-cols-1 gap-x-6 md:grid-cols-2 xl:grid-cols-3">
        {FAIXAS_PADRAO.filter(f => f.grupo === g).map(f => {
          const [min, max] = faixaDe(f)
          const v = parseNum(valores[f.id] ?? '')
          const st = Number.isFinite(v) ? classificar(v, min, max) : null
          const ajustado = !!ajustes[f.id]
          return (
            <div key={f.id} className="border-b border-linha/60 py-2 last:border-b-0">
              <div className={cx('-mx-2 flex items-center gap-2 rounded-xl px-2 py-1 transition', st === 'baixo' && 'bg-manteiga-2/70', st === 'alto' && 'bg-rosa-2/70', st === 'normal' && 'bg-salvia/60')}>
                <div className="min-w-0 flex-1">
                  <label htmlFor={'ex-' + f.id} className="block text-[14px] font-semibold leading-tight">{f.nome}</label>
                  <p className="num mt-0.5 text-[12px] leading-tight text-grafite-2">
                    {textoFaixa(min, max)} {f.unidade}
                    {f.porSexo && !ajustado && <> · {sexo === 'feminino' ? 'F' : 'M'}</>}
                    {ajustado && <> · ajustada</>}
                  </p>
                </div>
                <input id={'ex-' + f.id} type="text" inputMode="decimal" autoComplete="off" placeholder="—" aria-describedby={'st-' + f.id} className="field num shrink-0 text-center" style={{ width: 84, minHeight: 36, padding: '4px 8px', fontSize: 15 }} value={valores[f.id] ?? ''} onChange={e => setValores({ ...valores, [f.id]: e.target.value })} />
                <span id={'st-' + f.id} className={cx('flex h-8 w-[58px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold', st ? ESTILO[st].cls : 'bg-creme-2 text-grafite-2/60')} aria-live="polite">{st ? ESTILO[st].rotulo : '—'}</span>
                <div className="flex shrink-0 flex-col">
                  <button type="button" aria-label={`Ajustar faixa de ${f.nome}`} title="Ajustar faixa" onClick={() => { setEditando(editando === f.id ? null : f.id); setRascunho({ min: String(min), max: Number.isFinite(max) ? String(max) : '' }) }} className="rounded-full p-1 text-grafite-2 hover:bg-creme cursor-pointer"><SlidersHorizontal className="size-3.5" /></button>
                  {f.detalhe && <button type="button" aria-label={`Ver faixas da planilha para ${f.nome}`} aria-expanded={info === f.id} title="Faixas da planilha" onClick={() => setInfo(info === f.id ? null : f.id)} className={cx('rounded-full p-1 hover:bg-creme cursor-pointer', info === f.id ? 'text-oliva' : 'text-grafite-2')}><Info className="size-3.5" /></button>}
                </div>
              </div>
              {info === f.id && f.detalhe && <p className="mt-1 rounded-lg bg-creme px-2.5 py-1.5 text-[12.5px] leading-snug text-grafite-2"><span className="font-semibold text-grafite">Planilha:</span> {f.detalhe}</p>}
              {editando === f.id && (
                <form className="mt-1 flex flex-wrap items-end gap-2 rounded-xl bg-creme p-2" onSubmit={e => {
                  e.preventDefault()
                  const a = parseNum(rascunho.min), b = rascunho.max.trim() ? parseNum(rascunho.max) : Infinity
                  if (!(Number.isFinite(a) && b > a && a >= 0)) { toast('O mínimo precisa ser menor que o máximo.', 'erro'); return }
                  setAjustes({ ...ajustes, [f.id]: [a, b] }); setEditando(null); toast(`Faixa de ${f.nome} ajustada.`)
                }}>
                  <label className="flex w-20 flex-col text-xs font-semibold">Mín.<input className="field num min-h-9 py-1 text-sm" inputMode="decimal" value={rascunho.min} onChange={e => setRascunho({ ...rascunho, min: e.target.value })} /></label>
                  <label className="flex w-20 flex-col text-xs font-semibold">Máx.<input className="field num min-h-9 py-1 text-sm" inputMode="decimal" value={rascunho.max} onChange={e => setRascunho({ ...rascunho, max: e.target.value })} /></label>
                  <Button type="submit" tamanho="sm" aria-label="Salvar faixa"><Check className="size-4" /></Button>
                  {ajustado && <Button variante="fantasma" tamanho="sm" onClick={() => { const c = { ...ajustes }; delete c[f.id]; setAjustes(c); setEditando(null) }}>Padrão</Button>}
                </form>
              )}
              {valores[f.id] && !Number.isFinite(v) && <p className="mt-1 text-[12px] text-rosa-escuro">Digite apenas números (ex.: 85 ou 1,2).</p>}
            </div>
          )
        })}
      </div>
      </section>
      ))}

      {Object.keys(ajustes).length > 0 && <Button variante="fantasma" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { resetAjustes(); toast('Todas as faixas voltaram ao padrão.', 'info') }}>Restaurar todas as faixas</Button>}

      <Aviso tom="rosa" titulo="Como ler estas faixas">
        As faixas são os <strong>valores ideais (funcionais)</strong> da planilha da equipe, mais restritos que os intervalos de muitos laboratórios. Um resultado fora delas não significa doença. Os laboratórios usam métodos e unidades diferentes, então confira sempre a unidade do laudo e, se precisar, ajuste a faixa no botão de ajuste de cada exame. O botão (i) mostra as faixas graduadas da planilha. Para deixar uma faixa sem limite máximo, deixe o campo "Máx." vazio. O resultado é apenas um apoio: não substitui avaliação clínica nem fecha diagnóstico. Os valores digitados não são salvos.
      </Aviso>

      <Card className="p-5">
        <h3 className="serif text-[20px]">Fonte das faixas</h3>
        <p className="mt-1 text-[14px] text-grafite-2"><strong className="text-grafite">{FONTE_REFERENCIAS.titulo}</strong>, recebida em {dataBR(FONTE_REFERENCIAS.recebidaEm)}. {FONTE_REFERENCIAS.descricao}</p>
        <details className="mt-3 text-[14px]">
          <summary className="cursor-pointer font-semibold text-oliva">Referências citadas na planilha ({FONTE_REFERENCIAS.referencias.length})</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-grafite-2">{FONTE_REFERENCIAS.referencias.map(r => <li key={r}>{r}</li>)}</ul>
          <p className="mt-2 text-grafite-2">A planilha não indica qual referência sustenta cada faixa. Parte delas vem de livros de medicina funcional, não de diretrizes de sociedades científicas.</p>
        </details>
      </Card>
    </div>
  )
}

const dataBR = (iso: string) => iso.split('-').reverse().join('/')

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick} className={cx('min-h-9 rounded-full border px-3.5 text-sm font-semibold transition cursor-pointer', ativo ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva/40')}>
      {children}
    </button>
  )
}
