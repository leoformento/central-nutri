import { useState } from 'react'
import { RotateCcw, SlidersHorizontal, Check } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState } from '../lib/storage'
import { fmtNum, parseNum } from '../lib/format'
import type { Sexo } from '../lib/calc'
import { Aviso, Button, Card, cx } from '../components/ui'

/**
 * Faixas usadas pelo interpretador. São editáveis pela usuária (salvas no navegador).
 * - "alvo": faixa adequada definida pela profissional (pedido do produto).
 * - "lab": faixa de referência usual de laboratórios para adultos; varia por método.
 */
export interface Faixa {
  id: string
  nome: string
  unidade: string
  min: number
  max: number
  porSexo?: Record<Sexo, [number, number]>
  origem: 'alvo' | 'lab'
}

export const FAIXAS_PADRAO: Faixa[] = [
  { id: 'ferritina', nome: 'Ferritina', unidade: 'ng/mL', min: 70, max: 150, origem: 'alvo' },
  { id: 'b12', nome: 'Vitamina B12', unidade: 'pg/mL', min: 600, max: 900, origem: 'alvo' },
  { id: 'vitd', nome: 'Vitamina D (25-OH)', unidade: 'ng/mL', min: 50, max: 70, origem: 'alvo' },
  { id: 'ferro', nome: 'Ferro sérico', unidade: 'µg/dL', min: 60, max: 170, origem: 'lab' },
  { id: 'vita', nome: 'Vitamina A (retinol)', unidade: 'µg/dL', min: 30, max: 80, origem: 'lab' },
  { id: 'vite', nome: 'Vitamina E (alfa-tocoferol)', unidade: 'mg/L', min: 5, max: 20, origem: 'lab' },
  { id: 'vitc', nome: 'Vitamina C', unidade: 'mg/dL', min: 0.4, max: 2, origem: 'lab' },
  { id: 'tgo', nome: 'TGO (AST)', unidade: 'U/L', min: 10, max: 40, origem: 'lab' },
  { id: 'tgp', nome: 'TGP (ALT)', unidade: 'U/L', min: 10, max: 41, origem: 'lab' },
  { id: 'creatinina', nome: 'Creatinina', unidade: 'mg/dL', min: 0.5, max: 1.1, origem: 'lab', porSexo: { feminino: [0.5, 0.9], masculino: [0.7, 1.2] } },
  { id: 'tsh', nome: 'TSH', unidade: 'mUI/L', min: 0.4, max: 4, origem: 'lab' },
  { id: 't3l', nome: 'T3 livre', unidade: 'pg/mL', min: 2.3, max: 4.2, origem: 'lab' },
  { id: 't4l', nome: 'T4 livre', unidade: 'ng/dL', min: 0.7, max: 1.8, origem: 'lab' },
]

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

const n = (x: number) => fmtNum(x, x % 1 ? (x < 1 ? 2 : 1) : 0)

export default function InterpretarExames() {
  const { toast } = useApp()
  const [ajustes, setAjustes, resetAjustes] = usePersistentState<Record<string, [number, number]>>('exames:faixas', {})
  const [sexo, setSexo] = usePersistentState<Sexo>('exames:sexo', 'feminino')
  // Resultados ficam só na memória da página (não são salvos), por serem dados de saúde.
  const [valores, setValores] = useState<Record<string, string>>({})
  const [editando, setEditando] = useState<string | null>(null)
  const [rascunho, setRascunho] = useState({ min: '', max: '' })

  const faixaDe = (f: Faixa): [number, number] => ajustes[f.id] ?? (f.porSexo ? f.porSexo[sexo] : [f.min, f.max])
  const preenchidos = FAIXAS_PADRAO.filter(f => Number.isFinite(parseNum(valores[f.id] ?? '')))
  const contagem = { baixo: 0, normal: 0, alto: 0 }
  preenchidos.forEach(f => { const [a, b] = faixaDe(f); contagem[classificar(parseNum(valores[f.id]), a, b)]++ })

  return (
    <div className="fade-in space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="max-w-xl">
          <h2 className="text-[26px] leading-tight">Interpretar resultados</h2>
          <p className="mt-1 text-grafite-2">Digite o valor que veio no exame. O resultado aparece na hora como <strong>baixo</strong>, <strong>normal</strong> ou <strong>alto</strong>.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="grid grid-cols-2 gap-1 rounded-full border border-linha bg-creme p-1" role="radiogroup" aria-label="Sexo (usado na creatinina)">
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

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {FAIXAS_PADRAO.map(f => {
          const [min, max] = faixaDe(f)
          const v = parseNum(valores[f.id] ?? '')
          const st = Number.isFinite(v) ? classificar(v, min, max) : null
          const ajustado = !!ajustes[f.id]
          const pos = st ? Math.max(2, Math.min(98, ((v - min) / (max - min)) * 50 + 25)) : 0
          return (
            <Card key={f.id} className={cx('flex flex-col p-4 transition', st === 'baixo' && 'ring-2 ring-manteiga', st === 'alto' && 'ring-2 ring-rosa', st === 'normal' && 'ring-2 ring-salvia-2')}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <label htmlFor={'ex-' + f.id} className="font-semibold leading-snug">{f.nome}</label>
                  <p className="num text-[13px] text-grafite-2">
                    {f.origem === 'alvo' && !ajustado ? 'Adequado' : 'Referência'}: {n(min)} a {n(max)} {f.unidade}
                    {f.porSexo && !ajustado && <> · {sexo}</>}
                    {ajustado && <> · ajustada</>}
                  </p>
                </div>
                <button type="button" aria-label={`Ajustar faixa de ${f.nome}`} title="Ajustar faixa" onClick={() => { setEditando(editando === f.id ? null : f.id); setRascunho({ min: String(min), max: String(max) }) }} className="rounded-full p-2 text-grafite-2 hover:bg-creme cursor-pointer"><SlidersHorizontal className="size-4" /></button>
              </div>

              {editando === f.id && (
                <form className="mt-2 flex flex-wrap items-end gap-2 rounded-xl bg-creme p-2" onSubmit={e => {
                  e.preventDefault()
                  const a = parseNum(rascunho.min), b = parseNum(rascunho.max)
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
                  <input id={'ex-' + f.id} type="text" inputMode="decimal" autoComplete="off" placeholder="Resultado" className="field num pr-16" value={valores[f.id] ?? ''} onChange={e => setValores({ ...valores, [f.id]: e.target.value })} />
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

      {Object.keys(ajustes).length > 0 && <Button variante="fantasma" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { resetAjustes(); toast('Todas as faixas voltaram ao padrão.', 'info') }}>Restaurar todas as faixas</Button>}

      <Aviso tom="rosa" titulo="Como ler estas faixas">
        Ferritina, vitamina B12 e vitamina D usam as faixas consideradas adequadas definidas pela profissional, que são mais restritas que as de muitos laboratórios. Os demais exames usam faixas de referência usuais para adultos. Os laboratórios usam métodos e unidades diferentes, então confira sempre a unidade e o intervalo do próprio laudo e ajuste a faixa no botão ao lado do nome. O resultado é apenas um apoio: não substitui avaliação clínica nem fecha diagnóstico. Os valores digitados não são salvos.
      </Aviso>
    </div>
  )
}
