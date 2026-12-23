import { useState, type ReactNode } from 'react'
import { RotateCcw, SlidersHorizontal, Check } from 'lucide-react'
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
      <section key={g} aria-labelledby={'grupo-' + g}>
      <h3 id={'grupo-' + g} className="serif mb-3 text-[22px]">{g}</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {FAIXAS_PADRAO.filter(f => f.grupo === g).map(f => {
          const [min, max] = faixaDe(f)
          const v = parseNum(valores[f.id] ?? '')
          const st = Number.isFinite(v) ? classificar(v, min, max) : null
          const ajustado = !!ajustes[f.id]
          const pos = st ? posicao(v, min, max) : 0
          return (
            <Card key={f.id} className={cx('flex flex-col p-4 transition', st === 'baixo' && 'ring-2 ring-manteiga', st === 'alto' && 'ring-2 ring-rosa', st === 'normal' && 'ring-2 ring-salvia-2')}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <label htmlFor={'ex-' + f.id} className="font-semibold leading-snug">{f.nome}</label>
                  <p className="num text-[13px] text-grafite-2">
                    {ajustado ? 'Faixa' : f.detalhe ? 'Normal no interpretador' : 'Ideal'}: {textoFaixa(min, max)} {f.unidade}
                    {f.porSexo && !ajustado && <> · {sexo}</>}
                    {ajustado && <> · ajustada</>}
                  </p>
                  {f.detalhe && !ajustado && <p className="mt-1 text-[12.5px] leading-snug text-grafite-2"><span className="font-semibold">Planilha:</span> {f.detalhe}</p>}
                </div>
                <button type="button" aria-label={`Ajustar faixa de ${f.nome}`} title="Ajustar faixa" onClick={() => { setEditando(editando === f.id ? null : f.id); setRascunho({ min: String(min), max: Number.isFinite(max) ? String(max) : '' }) }} className="rounded-full p-2 text-grafite-2 hover:bg-creme cursor-pointer"><SlidersHorizontal className="size-4" /></button>
              </div>

              {editando === f.id && (
                <form className="mt-2 flex flex-wrap items-end gap-2 rounded-xl bg-creme p-2" onSubmit={e => {
                  e.preventDefault()
                  const a = parseNum(rascunho.min), b = rascunho.max.trim() ? parseNum(rascunho.max) : Infinity
                  if (!(Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b > a)) { toast('O mínimo precisa ser menor que o máximo.', 'erro'); return }
                  setAjustes({ ...ajustes, [f.id]: [a, b] }); setEditando(null); toast(`Faixa de ${f.nome} ajustada.`)
                }}>
                  <label className="flex w-20 flex-col text-xs font-semibold">Mín.<input className="field num min-h-9 py-1 text-sm" inputMode="decimal" value={rascunho.min} onChange={e => setRascunho({ ...rascunho, min: e.target.value })} /></label>
                  <label className="flex w-20 flex-col text-xs font-semibold">Máx.<input className="field num min-h-9 py-1 text-sm" inputMode="decimal" value={rascunho.max} onChange={e => setRascunho({ ...rascunho, max: e.target.value })} /></label>
                  <Button type="submit" tamanho="sm" aria-label="Salvar faixa"><Check className="size-4" /></Button>
                  {ajustado && <Button variante="fantasma" tamanho="sm" onClick={() => { const c = { ...ajustes }; delete c[f.id]; setAjustes(c); setEditando(null) }}>Padrão</Button>}
                </form>
              )}

              <div className="mt-3 flex items-center gap-2">
                <div className="relative flex-1">
                  <input id={'ex-' + f.id} type="text" inputMode="decimal" autoComplete="off" placeholder="Resultado" className="field num pr-24" value={valores[f.id] ?? ''} onChange={e => setValores({ ...valores, [f.id]: e.target.value })} />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-grafite-2">{f.unidade}</span>
                </div>
                <span className={cx('flex min-h-11 min-w-[84px] items-center justify-center rounded-full px-3 text-sm font-bold', st ? ESTILO[st].cls : 'bg-creme-2 text-grafite-2/70')} aria-live="polite">{st ? ESTILO[st].rotulo : '—'}</span>
              </div>
              {st && (
                <div className="relative mt-3 h-2 rounded-full" style={{ background: 'linear-gradient(90deg,#f4e3a6 0 25%,#d3dabd 25% 75%,#f3dcd6 75%)' }} aria-hidden>
                  <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-grafite shadow" style={{ left: `${pos}%` }} />
                </div>
              )}
              {valores[f.id] && !Number.isFinite(v) && <p className="mt-1 text-[13px] text-rosa-escuro">Digite apenas números (ex.: 85 ou 1,2).</p>}
            </Card>
          )
        })}
      </div>
      </section>
      ))}

      {Object.keys(ajustes).length > 0 && <Button variante="fantasma" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { resetAjustes(); toast('Todas as faixas voltaram ao padrão.', 'info') }}>Restaurar todas as faixas</Button>}

      <Aviso tom="rosa" titulo="Como ler estas faixas">
        As faixas são os <strong>valores ideais (funcionais)</strong> da planilha da equipe, mais restritos que os intervalos de muitos laboratórios. Um resultado fora delas não significa doença. Os laboratórios usam métodos e unidades diferentes, então confira sempre a unidade do laudo e, se precisar, ajuste a faixa no botão ao lado do nome. Para deixar uma faixa sem limite máximo, deixe o campo "Máx." vazio. O resultado é apenas um apoio: não substitui avaliação clínica nem fecha diagnóstico. Os valores digitados não são salvos.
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
