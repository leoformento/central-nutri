import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Calculator, Flame, PieChart, Scale, Ruler, ArrowLeftRight, Columns3, RotateCcw, Plus, Trash2, Save } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, uid, hojeISO } from '../lib/storage'
import { fmtNum, fmtData, parseNum } from '../lib/format'
import {
  EQUACOES, NIVEIS_ATIVIDADE, tmb, type EquacaoId, type Sexo, macrosPorPercentual, macrosPorGramas, macrosPorGkg,
  type Macro, type ResultadoMacro, imc, classificarIMC, type PopulacaoIMC, densidadeJP3, siri, rce, rcq, VOLUMES, MASSAS, converter, round,
} from '../lib/calc'
import { CALCULADORAS } from '../data/catalogo'
import { Aviso, Button, Card, cx, FavButton, Field, NumInput, PageHeader, Resultado, Vazio } from '../components/ui'

type CalcId = (typeof CALCULADORAS)[number]['id']
const ICONES: Record<CalcId, typeof Flame> = {
  'calc-energia': Flame, 'calc-macros': PieChart, 'calc-comparar': Columns3, 'calc-imc': Scale, 'calc-composicao': Ruler, 'calc-conversao': ArrowLeftRight,
}

export default function Calculadoras() {
  const { param, clearParam, registrarAcesso } = useApp()
  const [ativa, setAtiva] = usePersistentState<CalcId>('calc:ativa', 'calc-energia')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (param && CALCULADORAS.some(c => c.id === param)) { setAtiva(param as CalcId); setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth' }), 60) }
    if (param) clearParam()
  }, [param, clearParam, setAtiva])
  const escolher = (id: CalcId) => { setAtiva(id); registrarAcesso(id) }

  return (
    <div className="space-y-6">
      <PageHeader titulo="Calculadoras" subtitulo="Ferramentas nutricionais com fórmulas explícitas, resultados automáticos e limitações declaradas." icon={<Calculator className="size-6" />} tom="manteiga" />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6" role="tablist" aria-label="Escolha a calculadora">
        {CALCULADORAS.map(c => {
          const Icon = ICONES[c.id]
          const on = ativa === c.id
          return (
            <button key={c.id} type="button" role="tab" aria-selected={on} onClick={() => escolher(c.id)} className={cx('flex min-h-[84px] flex-col items-start justify-between gap-2 rounded-2xl border p-3.5 text-left transition cursor-pointer', on ? 'border-oliva bg-oliva text-creme shadow-md' : 'border-linha bg-white hover:border-oliva-claro hover:shadow-sm')}>
              <Icon className="size-5" strokeWidth={1.8} />
              <span className="text-[14.5px] leading-tight font-semibold">{c.titulo}</span>
            </button>
          )
        })}
      </div>
      <div ref={ref} className="scroll-mt-24">
        {ativa === 'calc-energia' && <CalcEnergia />}
        {ativa === 'calc-macros' && <CalcMacros />}
        {ativa === 'calc-comparar' && <CalcComparar />}
        {ativa === 'calc-imc' && <CalcIMC />}
        {ativa === 'calc-composicao' && <CalcComposicao />}
        {ativa === 'calc-conversao' && <CalcConversao />}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ shell

function Shell({ id, titulo, descricao, form, resultado, onCalcular, onLimpar, rodape }: { id: CalcId; titulo: string; descricao: string; form: ReactNode; resultado: ReactNode; onCalcular: () => void; onLimpar: () => void; rodape?: ReactNode }) {
  const resRef = useRef<HTMLDivElement>(null)
  return (
    <div className="fade-in space-y-5" key={id}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <Card className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-[28px] leading-tight">{titulo}</h2><p className="mt-1 text-grafite-2">{descricao}</p></div>
            <FavButton id={id} titulo={titulo} />
          </div>
          <form className="mt-6 space-y-4" onSubmit={e => { e.preventDefault(); onCalcular(); resRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }} noValidate>
            {form}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" icon={<Calculator className="size-4" />}>Calcular</Button>
              <Button variante="secundario" icon={<RotateCcw className="size-4" />} onClick={onLimpar}>Limpar</Button>
            </div>
          </form>
        </Card>
        <div ref={resRef} className="space-y-4" aria-live="polite">{resultado}</div>
      </div>
      {rodape}
    </div>
  )
}

const num = (s: string) => parseNum(s)
const ok = (n: number, min = 0, max = Infinity) => Number.isFinite(n) && n > min && n <= max

function useValidar() {
  const { toast } = useApp()
  const [tentou, setTentou] = useState(false)
  return {
    tentou,
    reset: () => setTentou(false),
    validar: (erros: Record<string, string | undefined>) => {
      setTentou(true)
      const lista = Object.values(erros).filter(Boolean)
      if (lista.length) toast(`Revise ${lista.length} campo${lista.length > 1 ? 's' : ''} destacado${lista.length > 1 ? 's' : ''}.`, 'erro')
      else toast('Cálculo realizado. Os resultados se atualizam automaticamente ao editar os campos.')
    },
  }
}

function Seg<T extends string>({ value, onChange, opcoes, label }: { value: T; onChange: (v: T) => void; opcoes: { id: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-full border border-linha bg-creme p-1">
      {opcoes.map(o => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={cx('min-h-10 rounded-full px-3 text-sm font-semibold transition cursor-pointer', value === o.id ? 'bg-white text-oliva shadow-sm' : 'text-grafite-2 hover:text-grafite')}>{o.label}</button>
      ))}
    </div>
  )
}

// ------------------------------------------------------------------ Energia

const ENERGIA0 = { sexo: 'feminino' as Sexo, idade: '30', peso: '62', altura: '165', mlg: '', eq: 'mifflin' as EquacaoId, nivel: 'leve', fatorCustom: '', objetivo: 'manter', ajuste: '15' }

function CalcEnergia() {
  const [f, setF, reset] = usePersistentState('calc:energia', ENERGIA0)
  const v = useValidar()
  const set = (k: keyof typeof f) => (val: string) => setF({ ...f, [k]: val })
  const eq = EQUACOES.find(e => e.id === f.eq)!
  const idade = num(f.idade), peso = num(f.peso), altura = num(f.altura), mlg = num(f.mlg), ajuste = num(f.ajuste)
  const nivel = NIVEIS_ATIVIDADE.find(n => n.id === f.nivel)
  const fator = f.nivel === 'custom' ? num(f.fatorCustom) : nivel?.fator ?? NaN

  const erros = {
    idade: !ok(idade, 0, 120) ? 'Informe uma idade entre 1 e 120 anos.' : (f.eq !== 'fao-oms' && idade < 18) ? 'Esta equação foi desenvolvida para adultos (≥ 18 anos).' : undefined,
    peso: !ok(peso, 0, 400) ? 'Informe o peso em kg (até 400).' : undefined,
    altura: f.eq !== 'fao-oms' && !ok(altura, 40, 250) ? 'Informe a altura em cm (40 a 250).' : undefined,
    mlg: eq.exigeMLG && !(ok(mlg) && mlg < peso) ? 'Informe a massa livre de gordura (kg), menor que o peso.' : undefined,
    fator: !(ok(fator, 0.9, 3)) ? 'Informe um fator de atividade entre 1,0 e 3,0.' : undefined,
    ajuste: f.objetivo !== 'manter' && !(Number.isFinite(ajuste) && ajuste >= 0 && ajuste <= 40) ? 'Use um ajuste entre 0% e 40%.' : undefined,
  }
  const valido = !Object.values(erros).some(Boolean)
  const r = useMemo(() => {
    if (!valido) return null
    const b = tmb(f.eq, { sexo: f.sexo, idade, peso, altura, mlg })
    const get = b * fator
    const sinal = f.objetivo === 'reduzir' ? -1 : f.objetivo === 'aumentar' ? 1 : 0
    const alvo = get * (1 + (sinal * ajuste) / 100)
    const todas = EQUACOES.filter(e => !e.exigeMLG || ok(mlg)).map(e => ({ e, v: tmb(e.id, { sexo: f.sexo, idade, peso, altura, mlg }) }))
    return { b, get, alvo, todas }
  }, [valido, f, idade, peso, altura, mlg, fator, ajuste])
  const mostrarErro = (k: keyof typeof erros) => (v.tentou || (f[k as keyof typeof f] ?? '') !== '') ? erros[k] : undefined

  return (
    <Shell id="calc-energia" titulo="Gasto energético" descricao="Estimativa de taxa metabólica basal (TMB) e gasto energético total (GET)."
      onCalcular={() => v.validar(erros)} onLimpar={() => { reset(); v.reset() }}
      form={<>
        <Field label="Equação">{id => (
          <select id={id} className="field" value={f.eq} onChange={e => set('eq')(e.target.value)}>
            {EQUACOES.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
          </select>
        )}</Field>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Sexo utilizado pela equação</p>
          <Seg label="Sexo utilizado pela equação" value={f.sexo} onChange={set('sexo') as (v: Sexo) => void} opcoes={[{ id: 'feminino', label: 'Feminino' }, { id: 'masculino', label: 'Masculino' }]} />
          <p className="mt-1 text-[13px] text-grafite-2">As equações foram desenvolvidas com sexo biológico; para pessoas trans, discuta a escolha com base no contexto clínico.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Idade" erro={mostrarErro('idade')}>{id => <NumInput id={id} value={f.idade} onChange={set('idade')} sufixo="anos" invalido={!!mostrarErro('idade')} />}</Field>
          <Field label="Peso" erro={mostrarErro('peso')}>{id => <NumInput id={id} value={f.peso} onChange={set('peso')} sufixo="kg" invalido={!!mostrarErro('peso')} />}</Field>
          <Field label="Altura" erro={mostrarErro('altura')} hint={f.eq === 'fao-oms' ? 'Não usada nesta equação' : undefined}>{id => <NumInput id={id} value={f.altura} onChange={set('altura')} sufixo="cm" invalido={!!mostrarErro('altura')} />}</Field>
        </div>
        {eq.exigeMLG && <Field label="Massa livre de gordura (MLG)" erro={mostrarErro('mlg')} hint="Use a calculadora de composição corporal para estimar.">{id => <NumInput id={id} value={f.mlg} onChange={set('mlg')} sufixo="kg" invalido={!!mostrarErro('mlg')} />}</Field>}
        <Field label="Nível de atividade física" hint={f.nivel !== 'custom' ? nivel?.desc : 'Informe um fator de atividade próprio.'}>{id => (
          <select id={id} className="field" value={f.nivel} onChange={e => set('nivel')(e.target.value)}>
            {NIVEIS_ATIVIDADE.map(n => <option key={n.id} value={n.id}>{n.nome} (× {fmtNum(n.fator, 3).replace(/0+$/, '').replace(/,$/, '')})</option>)}
            <option value="custom">Fator personalizado</option>
          </select>
        )}</Field>
        {f.nivel === 'custom' && <Field label="Fator de atividade" erro={mostrarErro('fator')}>{id => <NumInput id={id} value={f.fatorCustom} onChange={set('fatorCustom')} step={0.01} placeholder="Ex.: 1,55" invalido={!!mostrarErro('fator')} />}</Field>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.4fr_1fr]">
          <Field label="Objetivo nutricional">{id => (
            <select id={id} className="field" value={f.objetivo} onChange={e => set('objetivo')(e.target.value)}>
              <option value="manter">Manutenção</option><option value="reduzir">Redução (déficit)</option><option value="aumentar">Aumento (superávit)</option>
            </select>
          )}</Field>
          {f.objetivo !== 'manter' && <Field label="Ajuste sobre o GET" erro={mostrarErro('ajuste')}>{id => <NumInput id={id} value={f.ajuste} onChange={set('ajuste')} sufixo="%" invalido={!!mostrarErro('ajuste')} />}</Field>}
        </div>
      </>}
      resultado={r ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Resultado label="Taxa metabólica basal" valor={fmtNum(r.b)} unidade="kcal/dia" />
            <Resultado label="Gasto energético total" valor={fmtNum(r.get)} unidade="kcal/dia" detalhe={`TMB × ${fmtNum(fator, 3).replace(/0+$/, '').replace(/,$/, '')}`} />
            <Resultado destaque label="Estimativa de calorias" valor={fmtNum(r.alvo)} unidade="kcal/dia" detalhe={f.objetivo === 'manter' ? 'Manutenção' : `${f.objetivo === 'reduzir' ? '−' : '+'}${fmtNum(ajuste)}% do GET`} />
          </div>
          <Card className="p-5">
            <p className="text-sm font-semibold text-oliva">Fórmula utilizada</p>
            <p className="mt-1 font-semibold">{eq.nome}</p>
            <p className="num mt-2 rounded-xl bg-creme px-3 py-2 text-[14.5px]">{eq.formula[f.sexo]}</p>
            <p className="mt-3 text-[15px] text-grafite-2"><strong className="text-grafite">Explicação:</strong> a TMB estimada é de {fmtNum(r.b)} kcal/dia. Multiplicada pelo fator de atividade ({fmtNum(fator, 3).replace(/0+$/, '').replace(/,$/, '')}), resulta em um GET estimado de {fmtNum(r.get)} kcal/dia{f.objetivo !== 'manter' && `; com ajuste de ${fmtNum(ajuste)}% para ${f.objetivo === 'reduzir' ? 'redução' : 'aumento'}, a estimativa é de ${fmtNum(r.alvo)} kcal/dia`}.</p>
            <p className="mt-3 text-[14px] text-grafite-2"><strong className="text-grafite">População:</strong> {eq.populacao}</p>
            <p className="mt-1 text-[14px] text-grafite-2"><strong className="text-grafite">Limitações:</strong> {eq.limitacoes}</p>
            <p className="mt-3 text-[13px] text-grafite-2">Ref.: {eq.referencia}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-semibold text-oliva">Comparação entre equações (TMB)</p>
            <div className="mt-3 space-y-2.5">
              {(() => { const max = Math.max(...r.todas.map(t => t.v)); return r.todas.map(t => (
                <div key={t.e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                  <span className={cx('truncate text-[14px]', t.e.id === f.eq && 'font-bold')}>{t.e.nome.split(' (')[0].split(' —')[0]}</span>
                  <span className="num text-[14px] font-semibold">{fmtNum(t.v)} kcal</span>
                  <div className="col-span-2 h-2 rounded-full bg-creme-2"><div className={cx('h-full rounded-full', t.e.id === f.eq ? 'bg-oliva' : 'bg-salvia-2')} style={{ width: `${(t.v / max) * 100}%` }} /></div>
                </div>
              )) })()}
            </div>
            <p className="mt-3 text-[13px] text-grafite-2">Diferenças entre equações mostram a incerteza da estimativa. Equações com MLG aparecem quando ela é informada.</p>
          </Card>
          <Aviso>Resultados são estimativas populacionais. Cada equação tem população de aplicação e limitações próprias; o acompanhamento da resposta individual (peso, composição corporal, sinais clínicos) é indispensável. Fatores de atividade são aproximações de uso comum na prática.</Aviso>
        </>
      ) : <Vazio titulo="Preencha os campos" texto="Os resultados aparecem aqui assim que os dados forem válidos." />}
    />
  )
}

// ------------------------------------------------------------------ Macros

const MACROS: { id: Macro; nome: string; cor: string }[] = [
  { id: 'proteina', nome: 'Proteínas', cor: '#5f6b3a' },
  { id: 'carboidrato', nome: 'Carboidratos', cor: '#d9b84a' },
  { id: 'lipidio', nome: 'Lipídios', cor: '#c98a7d' },
]
type ModoMacro = 'pct' | 'g' | 'gkg'
const MACRO0 = { kcal: '2000', peso: '62', modo: 'pct' as ModoMacro, pct: { proteina: '20', carboidrato: '50', lipidio: '30' }, g: { proteina: '110', carboidrato: '240', lipidio: '65' }, gkg: { proteina: '1.6', carboidrato: '4', lipidio: '1' } }

function calcMacro(f: typeof MACRO0): { r: ResultadoMacro | null; erros: Record<string, string | undefined> } {
  const kcal = num(f.kcal), peso = num(f.peso)
  const vals = Object.fromEntries(MACROS.map(m => [m.id, num(f[f.modo][m.id])])) as Record<Macro, number>
  const erros: Record<string, string | undefined> = {
    peso: !ok(peso, 0, 400) ? 'Informe o peso corporal em kg.' : undefined,
    kcal: f.modo === 'pct' && !ok(kcal, 0, 15000) ? 'Informe as calorias totais.' : undefined,
  }
  for (const m of MACROS) if (!(Number.isFinite(vals[m.id]) && vals[m.id] >= 0)) erros[m.id] = 'Valor inválido.'
  if (f.modo === 'pct') {
    const soma = MACROS.reduce((s, m) => s + (vals[m.id] || 0), 0)
    if (Math.abs(soma - 100) > 0.05) erros.soma = `A soma dos percentuais é ${fmtNum(soma, 1)}%; ajuste para 100%.`
  }
  if (Object.values(erros).some(Boolean)) return { r: null, erros }
  const r = f.modo === 'pct' ? macrosPorPercentual(kcal, peso, vals) : f.modo === 'g' ? macrosPorGramas(vals, peso) : macrosPorGkg(vals, peso)
  return { r, erros }
}

function Donut({ r }: { r: ResultadoMacro }) {
  let acc = 0
  const segs = MACROS.map(m => { const ini = acc; acc += r.pct[m.id]; return `${m.cor} ${ini}% ${acc}%` }).join(', ')
  return (
    <div className="relative mx-auto size-40 shrink-0 rounded-full" style={{ background: r.totalKcal > 0 ? `conic-gradient(${segs})` : '#efe7d8' }} role="img" aria-label={MACROS.map(m => `${m.nome} ${fmtNum(r.pct[m.id])}%`).join(', ')}>
      <div className="absolute inset-[18px] flex flex-col items-center justify-center rounded-full bg-white">
        <span className="num text-[22px] font-semibold">{fmtNum(r.totalKcal)}</span><span className="text-xs text-grafite-2">kcal</span>
      </div>
    </div>
  )
}

function TabelaMacro({ r }: { r: ResultadoMacro }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[14.5px]">
        <thead><tr className="text-left text-[13px] text-grafite-2"><th className="py-2 font-semibold">Macro</th><th className="py-2 text-right font-semibold">g</th><th className="py-2 text-right font-semibold">kcal</th><th className="py-2 text-right font-semibold">%</th><th className="py-2 text-right font-semibold">g/kg</th></tr></thead>
        <tbody className="num">
          {MACROS.map(m => (
            <tr key={m.id} className="border-t border-linha">
              <td className="py-2.5"><span className="inline-flex items-center gap-2 font-semibold"><span className="size-2.5 rounded-full" style={{ background: m.cor }} />{m.nome}</span></td>
              <td className="py-2.5 text-right font-semibold">{fmtNum(r.gramas[m.id])}</td>
              <td className="py-2.5 text-right">{fmtNum(r.kcal[m.id])}</td>
              <td className="py-2.5 text-right">{fmtNum(r.pct[m.id], 1)}</td>
              <td className="py-2.5 text-right">{fmtNum(r.gkg[m.id], 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CalcMacros() {
  const [f, setF, reset] = usePersistentState('calc:macros', MACRO0)
  const v = useValidar()
  const { r, erros } = calcMacro(f)
  const setV = (m: Macro, val: string) => setF({ ...f, [f.modo]: { ...f[f.modo], [m]: val } })
  const suf = f.modo === 'pct' ? '%' : f.modo === 'g' ? 'g' : 'g/kg'
  const somaPct = MACROS.reduce((s, m) => s + (num(f.pct[m.id]) || 0), 0)
  return (
    <Shell id="calc-macros" titulo="Macronutrientes" descricao="Converta entre percentual, gramas e g/kg. Tudo atualiza automaticamente."
      onCalcular={() => v.validar(erros)} onLimpar={() => { reset(); v.reset() }}
      form={<>
        <div><p className="mb-1.5 text-sm font-semibold">Distribuir por</p>
          <Seg label="Modo de distribuição" value={f.modo} onChange={m => setF({ ...f, modo: m })} opcoes={[{ id: 'pct', label: 'Percentual' }, { id: 'g', label: 'Gramas' }, { id: 'gkg', label: 'g/kg' }]} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {f.modo === 'pct' ? (
            <Field label="Calorias totais" erro={erros.kcal}>{id => <NumInput id={id} value={f.kcal} onChange={val => setF({ ...f, kcal: val })} sufixo="kcal" invalido={!!erros.kcal} />}</Field>
          ) : (
            <div className="flex flex-col gap-1.5"><span className="text-sm font-semibold">Calorias totais</span><output className="field num flex items-center bg-creme">{r ? `${fmtNum(r.totalKcal)} kcal` : '—'}</output><span className="text-[13px] text-grafite-2">Calculadas a partir das quantidades.</span></div>
          )}
          <Field label="Peso corporal" erro={erros.peso}>{id => <NumInput id={id} value={f.peso} onChange={val => setF({ ...f, peso: val })} sufixo="kg" invalido={!!erros.peso} />}</Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {MACROS.map(m => <Field key={m.id} label={m.nome} erro={erros[m.id]}>{id => <NumInput id={id} value={f[f.modo][m.id]} onChange={val => setV(m.id, val)} sufixo={suf} invalido={!!erros[m.id]} />}</Field>)}
        </div>
        {f.modo === 'pct' && (
          <div className={cx('flex items-center justify-between rounded-xl px-4 py-2.5 text-sm', Math.abs(somaPct - 100) > 0.05 ? 'bg-rosa-2 text-[#8a4a3f]' : 'bg-salvia/60 text-oliva-escuro')} role="status">
            <span className="font-semibold">Soma dos percentuais</span><span className="num font-bold">{fmtNum(somaPct, 1)}%</span>
          </div>
        )}
        {f.modo === 'pct' && f.kcal === '' && <p className="text-sm text-grafite-2">Dica: use a calculadora de gasto energético para estimar as calorias.</p>}
      </>}
      resultado={r ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            {MACROS.map(m => <Resultado key={m.id} label={m.nome} valor={fmtNum(r.gramas[m.id])} unidade="g" detalhe={`${fmtNum(r.gkg[m.id], 2)} g/kg`} />)}
          </div>
          <Card className="flex flex-col items-center gap-6 p-5 sm:flex-row">
            <Donut r={r} />
            <div className="w-full"><TabelaMacro r={r} /></div>
          </Card>
          <Aviso tom="salvia">Valores de energia: 4 kcal/g para proteínas e carboidratos, 9 kcal/g para lipídios (fatores de Atwater). Para adultos, as faixas de distribuição aceitável (AMDR) do Institute of Medicine são: carboidratos 45–65%, lipídios 20–35% e proteínas 10–35% do valor energético. Ref.: Institute of Medicine. Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids. Washington: National Academies Press; 2005.</Aviso>
        </>
      ) : <Vazio titulo="Ajuste os campos" texto={erros.soma ?? 'Os resultados aparecem quando os valores forem válidos.'} />}
    />
  )
}

// ------------------------------------------------------------------ Comparar

interface Estrategia { id: string; nome: string; p: string; c: string; l: string }
const COMP0 = { kcal: '2000', peso: '62', estrategias: [
  { id: 'e1', nome: 'Estratégia A', p: '20', c: '50', l: '30' },
  { id: 'e2', nome: 'Estratégia B', p: '30', c: '40', l: '30' },
] as Estrategia[] }

function CalcComparar() {
  const [f, setF, reset] = usePersistentState('calc:comparar', COMP0)
  const v = useValidar()
  const kcal = num(f.kcal), peso = num(f.peso)
  const erros: Record<string, string | undefined> = { kcal: !ok(kcal, 0, 15000) ? 'Informe as calorias.' : undefined, peso: !ok(peso, 0, 400) ? 'Informe o peso.' : undefined }
  const res = f.estrategias.map(e => {
    const p = num(e.p), c = num(e.c), l = num(e.l)
    const soma = p + c + l
    const valido = [p, c, l].every(x => Number.isFinite(x) && x >= 0) && Math.abs(soma - 100) <= 0.05
    if (!valido) erros[e.id] = `${e.nome}: percentuais somam ${fmtNum(soma || 0, 1)}%.`
    return { e, soma, r: valido && !erros.kcal && !erros.peso ? macrosPorPercentual(kcal, peso, { proteina: p, carboidrato: c, lipidio: l }) : null }
  })
  const upd = (id: string, patch: Partial<Estrategia>) => setF({ ...f, estrategias: f.estrategias.map(e => (e.id === id ? { ...e, ...patch } : e)) })
  return (
    <Shell id="calc-comparar" titulo="Comparar distribuições" descricao="Teste até três estratégias para o mesmo valor energético e compare gramas e g/kg."
      onCalcular={() => v.validar(erros)} onLimpar={() => { reset(); v.reset() }}
      form={<>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Calorias totais" erro={erros.kcal}>{id => <NumInput id={id} value={f.kcal} onChange={val => setF({ ...f, kcal: val })} sufixo="kcal" invalido={!!erros.kcal} />}</Field>
          <Field label="Peso corporal" erro={erros.peso}>{id => <NumInput id={id} value={f.peso} onChange={val => setF({ ...f, peso: val })} sufixo="kg" invalido={!!erros.peso} />}</Field>
        </div>
        {f.estrategias.map(e => (
          <div key={e.id} className="rounded-2xl border border-linha p-4">
            <div className="mb-3 flex items-center gap-2">
              <input aria-label="Nome da estratégia" className="field min-h-10 flex-1 py-1.5 font-semibold" value={e.nome} onChange={ev => upd(e.id, { nome: ev.target.value })} />
              {f.estrategias.length > 1 && <Button variante="fantasma" tamanho="sm" aria-label={`Remover ${e.nome}`} onClick={() => setF({ ...f, estrategias: f.estrategias.filter(x => x.id !== e.id) })}><Trash2 className="size-4" /></Button>}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['p', 'c', 'l'] as const).map(k => <Field key={k} label={{ p: 'Prot. %', c: 'Carb. %', l: 'Lip. %' }[k]}>{id => <NumInput id={id} value={e[k]} onChange={val => upd(e.id, { [k]: val })} />}</Field>)}
            </div>
            {erros[e.id] && <p className="mt-2 text-[13px] text-rosa-escuro">{erros[e.id]}</p>}
          </div>
        ))}
        {f.estrategias.length < 3 && <Button variante="suave" tamanho="sm" icon={<Plus className="size-4" />} onClick={() => setF({ ...f, estrategias: [...f.estrategias, { id: uid(), nome: `Estratégia ${String.fromCharCode(65 + f.estrategias.length)}`, p: '25', c: '45', l: '30' }] })}>Adicionar estratégia</Button>}
      </>}
      resultado={
        <Card className="p-5">
          <p className="text-sm font-semibold text-oliva">Comparação em gramas</p>
          <div className="mt-4 space-y-6">
            {MACROS.map(m => {
              const max = Math.max(1, ...res.map(x => x.r?.gramas[m.id] ?? 0))
              return (
                <div key={m.id}>
                  <p className="mb-2 font-semibold">{m.nome}</p>
                  <div className="space-y-2">
                    {res.map(({ e, r }) => (
                      <div key={e.id} className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-3 text-[14px]">
                        <span className="truncate text-grafite-2">{e.nome}</span>
                        <div className="h-3 rounded-full bg-creme-2"><div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${r ? (r.gramas[m.id] / max) * 100 : 0}%`, background: m.cor }} /></div>
                        <span className="num w-[110px] text-right font-semibold">{r ? `${fmtNum(r.gramas[m.id])} g · ${fmtNum(r.gkg[m.id], 1)} g/kg` : '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          <p className="mt-5 text-[13px] text-grafite-2">Comparação exploratória para estudo. A escolha da distribuição depende de avaliação individual, preferências e contexto clínico.</p>
        </Card>
      }
    />
  )
}

// ------------------------------------------------------------------ IMC

function CalcIMC() {
  const [f, setF, reset] = usePersistentState('calc:imc', { peso: '62', altura: '165', pop: 'adulto' as PopulacaoIMC })
  const v = useValidar()
  const peso = num(f.peso), altura = num(f.altura)
  const erros = { peso: !ok(peso, 0, 400) ? 'Informe o peso em kg.' : undefined, altura: !ok(altura, 40, 250) ? 'Informe a altura em cm (40 a 250).' : undefined }
  const val = !erros.peso && !erros.altura ? imc(peso, altura) : NaN
  const cls = Number.isFinite(val) ? classificarIMC(val, f.pop) : null
  const faixas = f.pop === 'adulto' ? [[0, 18.5, 'Magreza'], [18.5, 25, 'Eutrofia'], [25, 30, 'Sobrepeso'], [30, 45, 'Obesidade']] : [[0, 22, 'Baixo peso'], [22, 27, 'Eutrofia'], [27, 45, 'Sobrepeso']]
  const pos = Number.isFinite(val) ? Math.min(100, Math.max(0, ((val - 12) / (45 - 12)) * 100)) : 0
  return (
    <Shell id="calc-imc" titulo="IMC" descricao="Índice de massa corporal com classificação para a população selecionada."
      onCalcular={() => v.validar(erros)} onLimpar={() => { reset(); v.reset() }}
      form={<>
        <div><p className="mb-1.5 text-sm font-semibold">População</p>
          <Seg label="População" value={f.pop} onChange={p => setF({ ...f, pop: p })} opcoes={[{ id: 'adulto', label: 'Adultos (20–59 anos)' }, { id: 'idoso', label: 'Idosos (≥ 60 anos)' }]} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Peso" erro={erros.peso}>{id => <NumInput id={id} value={f.peso} onChange={x => setF({ ...f, peso: x })} sufixo="kg" invalido={!!erros.peso} />}</Field>
          <Field label="Altura" erro={erros.altura}>{id => <NumInput id={id} value={f.altura} onChange={x => setF({ ...f, altura: x })} sufixo="cm" invalido={!!erros.altura} />}</Field>
        </div>
        <Aviso tom="salvia">Crianças e adolescentes são avaliados por IMC-para-idade em escore-z (curvas da OMS), não incluído nesta versão. Gestantes têm critérios próprios.</Aviso>
      </>}
      resultado={cls ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Resultado destaque label="IMC" valor={fmtNum(val, 1)} unidade="kg/m²" />
            <div className={cx('rounded-2xl p-4', cls.tom === 'ok' ? 'bg-salvia' : cls.tom === 'atencao' ? 'bg-manteiga-2' : 'bg-rosa-2')}>
              <p className="text-[13px] font-semibold text-grafite-2">Classificação</p>
              <p className="mt-1 text-[19px] leading-snug font-semibold">{cls.faixa}</p>
            </div>
          </div>
          <Card className="p-5">
            <div className="relative h-3 rounded-full" style={{ background: f.pop === 'adulto' ? 'linear-gradient(90deg,#f3dcd6 0 19.7%,#d3dabd 19.7% 39.4%,#f4e3a6 39.4% 54.5%,#e8b9ae 54.5%)' : 'linear-gradient(90deg,#f4e3a6 0 30.3%,#d3dabd 30.3% 45.5%,#f4e3a6 45.5%)' }}>
              <span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-oliva shadow" style={{ left: `${pos}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-[12px] text-grafite-2">{faixas.map(([a, , n]) => <span key={String(n)}>{String(n)} {a ? `≥${String(a).replace('.', ',')}` : ''}</span>)}</div>
          </Card>
          <Aviso><strong>Limitações:</strong> o IMC não distingue massa gorda de massa magra, não mostra a distribuição de gordura e pode classificar de forma inadequada atletas, pessoas com baixa estatura, idosos com perda muscular e diferentes grupos étnicos. Use em conjunto com outros indicadores.
            <span className="mt-2 block text-[13px] text-grafite-2">Refs.: World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894. Geneva: WHO; 2000. · Lipschitz DA. Screening for nutritional status in the elderly. Prim Care. 1994;21(1):55-67 (pontos de corte adotados pelo SISVAN/Ministério da Saúde para pessoas idosas).</span>
          </Aviso>
        </>
      ) : <Vazio titulo="Informe peso e altura" />}
    />
  )
}

// ------------------------------------------------------------------ Composição

interface Registro { id: string; data: string; rotulo: string; metodo: string; pctG?: number; peso?: number; cintura?: number; rce?: number; obs: string }

function CalcComposicao() {
  const [f, setF, reset] = usePersistentState('calc:composicao', { metodo: 'jp3', sexo: 'feminino' as Sexo, idade: '30', peso: '62', altura: '165', d1: '', d2: '', d3: '', cintura: '', quadril: '', pctManual: '', metodoManual: 'Bioimpedância' })
  const [registros, setRegistros] = usePersistentState<Registro[]>('composicao:registros', [])
  const [rotulo, setRotulo] = useState('')
  const { toast } = useApp()
  const v = useValidar()
  const set = (k: keyof typeof f) => (x: string) => setF({ ...f, [k]: x })
  const idade = num(f.idade), peso = num(f.peso), altura = num(f.altura)
  const ds = [num(f.d1), num(f.d2), num(f.d3)]
  const soma = ds.reduce((a, b) => a + b, 0)
  const nomesDobras = f.sexo === 'masculino' ? ['Peitoral', 'Abdominal', 'Coxa'] : ['Tricipital', 'Suprailíaca', 'Coxa']
  const erros: Record<string, string | undefined> = {
    peso: !ok(peso, 0, 400) ? 'Informe o peso.' : undefined,
    ...(f.metodo === 'jp3' ? {
      idade: !ok(idade, 17, 120) ? 'Equação desenvolvida para adultos (18+).' : undefined,
      dobras: !ds.every(d => ok(d, 0, 80)) ? 'Informe as três dobras em mm.' : undefined,
    } : { pct: !ok(num(f.pctManual), 0, 80) ? 'Informe o percentual de gordura estimado.' : undefined }),
  }
  const valido = !Object.values(erros).some(Boolean)
  const dens = f.metodo === 'jp3' && valido ? densidadeJP3(f.sexo, soma, idade) : NaN
  const pctG = f.metodo === 'jp3' ? (valido ? siri(dens) : NaN) : num(f.pctManual)
  const mg = valido ? (peso * pctG) / 100 : NaN
  const mlg = valido ? peso - mg : NaN
  const cint = num(f.cintura), quad = num(f.quadril)
  const vRce = ok(cint) && ok(altura) ? rce(cint, altura) : NaN
  const vRcq = ok(cint) && ok(quad) ? rcq(cint, quad) : NaN

  const salvar = () => {
    if (!valido) { v.validar(erros); return }
    setRegistros([{ id: uid(), data: hojeISO(), rotulo: rotulo.trim() || 'Registro de treino', metodo: f.metodo === 'jp3' ? 'Jackson & Pollock 3 dobras + Siri' : f.metodoManual, pctG: round(pctG, 1), peso, cintura: ok(cint) ? cint : undefined, rce: Number.isFinite(vRce) ? round(vRce, 2) : undefined, obs: '' }, ...registros])
    setRotulo('')
    toast('Registro salvo neste navegador.')
  }

  return (
    <Shell id="calc-composicao" titulo="Composição corporal" descricao="Estimativas a partir de dobras cutâneas ou de outro método, com registro de medidas."
      onCalcular={() => v.validar(erros)} onLimpar={() => { reset(); v.reset() }}
      form={<>
        <Field label="Método">{id => (
          <select id={id} className="field" value={f.metodo} onChange={e => set('metodo')(e.target.value)}>
            <option value="jp3">Dobras cutâneas — Jackson & Pollock (3 dobras) + Siri</option>
            <option value="manual">Registrar resultado de outro método (BIA, DXA, etc.)</option>
          </select>
        )}</Field>
        {f.metodo === 'jp3' ? (
          <>
            <Seg label="Sexo utilizado pela equação" value={f.sexo} onChange={set('sexo') as (v: Sexo) => void} opcoes={[{ id: 'feminino', label: 'Feminino' }, { id: 'masculino', label: 'Masculino' }]} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Idade" erro={erros.idade}>{id => <NumInput id={id} value={f.idade} onChange={set('idade')} sufixo="anos" invalido={!!erros.idade} />}</Field>
              <Field label="Peso" erro={erros.peso}>{id => <NumInput id={id} value={f.peso} onChange={set('peso')} sufixo="kg" invalido={!!erros.peso} />}</Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['d1', 'd2', 'd3'] as const).map((k, i) => <Field key={k} label={nomesDobras[i]}>{id => <NumInput id={id} value={f[k]} onChange={set(k)} sufixo="mm" invalido={v.tentou && !!erros.dobras} />}</Field>)}
            </div>
            {(v.tentou || ds.some(Number.isFinite)) && erros.dobras && <p className="text-[13px] text-rosa-escuro">{erros.dobras}</p>}
          </>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Método utilizado">{id => <input id={id} className="field" value={f.metodoManual} onChange={e => set('metodoManual')(e.target.value)} />}</Field>
            <Field label="% de gordura" erro={erros.pct}>{id => <NumInput id={id} value={f.pctManual} onChange={set('pctManual')} sufixo="%" invalido={!!erros.pct} />}</Field>
            <Field label="Peso" erro={erros.peso}>{id => <NumInput id={id} value={f.peso} onChange={set('peso')} sufixo="kg" invalido={!!erros.peso} />}</Field>
          </div>
        )}
        <p className="pt-2 text-sm font-semibold text-oliva">Circunferências (opcional)</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Altura">{id => <NumInput id={id} value={f.altura} onChange={set('altura')} sufixo="cm" />}</Field>
          <Field label="Cintura">{id => <NumInput id={id} value={f.cintura} onChange={set('cintura')} sufixo="cm" />}</Field>
          <Field label="Quadril">{id => <NumInput id={id} value={f.quadril} onChange={set('quadril')} sufixo="cm" />}</Field>
        </div>
      </>}
      resultado={<>
        {valido ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1"><Resultado destaque label="Gordura corporal" valor={fmtNum(pctG, 1)} unidade="%" /></div>
            <Resultado label="Massa gorda" valor={fmtNum(mg, 1)} unidade="kg" />
            <Resultado label="Massa livre de gordura" valor={fmtNum(mlg, 1)} unidade="kg" />
            {f.metodo === 'jp3' && <Resultado label="Densidade corporal" valor={fmtNum(dens, 4)} unidade="g/cm³" detalhe={`Σ dobras: ${fmtNum(soma, 1)} mm`} />}
          </div>
        ) : <Vazio titulo="Preencha as medidas" texto="Informe as três dobras (mm), idade e peso." />}
        {(Number.isFinite(vRce) || Number.isFinite(vRcq)) && (
          <div className="grid grid-cols-2 gap-3">
            {Number.isFinite(vRce) && <Resultado label="Relação cintura-estatura" valor={fmtNum(vRce, 2)} detalhe="Valores ≥ 0,5 são frequentemente usados como sinal de atenção (Ashwell)." />}
            {Number.isFinite(vRcq) && <Resultado label="Relação cintura-quadril" valor={fmtNum(vRcq, 2)} detalhe="Interpretar segundo sexo e população (OMS, 2008)." />}
          </div>
        )}
        {f.metodo === 'jp3' && (
          <Card className="p-5 text-[14.5px] text-grafite-2">
            <p className="text-sm font-semibold text-oliva">Fórmulas</p>
            <p className="num mt-2 rounded-xl bg-creme px-3 py-2 text-grafite">{f.sexo === 'masculino' ? 'D = 1,10938 − 0,0008267·Σ + 0,0000016·Σ² − 0,0002574·idade' : 'D = 1,0994921 − 0,0009929·Σ + 0,0000023·Σ² − 0,0001392·idade'}</p>
            <p className="num mt-2 rounded-xl bg-creme px-3 py-2 text-grafite">%G = (4,95 / D − 4,50) × 100</p>
            <p className="mt-3 text-[13px]">Refs.: Jackson AS, Pollock ML. Generalized equations for predicting body density of men. Br J Nutr. 1978;40(3):497-504. · Jackson AS, Pollock ML, Ward A. Generalized equations for predicting body density of women. Med Sci Sports Exerc. 1980;12(3):175-81. · Siri WE, 1961.</p>
          </Card>
        )}
        <Aviso><strong>Limitações:</strong> equações de dobras cutâneas são válidas para populações semelhantes às de origem (adultos norte-americanos, majoritariamente brancos e não obesos) e dependem muito da técnica do avaliador. Bioimpedância é sensível à hidratação. Compare a pessoa com ela mesma, usando o mesmo método.</Aviso>
        <Card className="p-5">
          <p className="text-sm font-semibold text-oliva">Registro de medidas</p>
          <p className="mt-1 text-[13px] text-grafite-2">Para treino e autoacompanhamento. <strong>Não registre dados identificáveis de pacientes</strong>: esta versão não é prontuário e salva apenas neste navegador.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input aria-label="Rótulo do registro" className="field flex-1" placeholder="Rótulo (ex.: Treino de técnica — semana 1)" value={rotulo} onChange={e => setRotulo(e.target.value)} maxLength={60} />
            <Button icon={<Save className="size-4" />} onClick={salvar}>Salvar registro</Button>
          </div>
          {registros.length > 0 && (
            <ul className="mt-4 divide-y divide-linha">
              {registros.map(r => (
                <li key={r.id} className="flex items-center gap-3 py-2.5 text-[14px]">
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.rotulo}</p><p className="text-[13px] text-grafite-2">{fmtData(r.data)} · {r.metodo}</p></div>
                  <span className="num shrink-0 font-semibold">{r.pctG != null ? `${fmtNum(r.pctG, 1)}%` : '—'}</span>
                  <button type="button" aria-label="Excluir registro" className="rounded-full p-2 text-grafite-2 hover:bg-rosa-2 hover:text-rosa-escuro cursor-pointer" onClick={() => { setRegistros(registros.filter(x => x.id !== r.id)); toast('Registro excluído.', 'info') }}><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </>}
    />
  )
}

// ------------------------------------------------------------------ Conversão

/** Densidades aproximadas (g/mL), apenas para demonstração — confira em tabelas de medidas caseiras. */
const ALIMENTOS = [
  { id: 'agua', nome: 'Água', d: 1 },
  { id: 'leite', nome: 'Leite integral', d: 1.03 },
  { id: 'oleo', nome: 'Óleo vegetal', d: 0.92 },
  { id: 'mel', nome: 'Mel', d: 1.42 },
  { id: 'acucar', nome: 'Açúcar refinado', d: 0.85 },
  { id: 'farinha', nome: 'Farinha de trigo', d: 0.53 },
  { id: 'aveia', nome: 'Aveia em flocos', d: 0.38 },
  { id: 'arroz', nome: 'Arroz cru', d: 0.85 },
  { id: 'custom', nome: 'Outro (informar densidade)', d: NaN },
]

function CalcConversao() {
  const [f, setF, reset] = usePersistentState('calc:conversao', { valor: '1', de: 'xicara', para: 'g', alimento: 'farinha', densidade: '' })
  const v = useValidar()
  const al = ALIMENTOS.find(a => a.id === f.alimento)!
  const dens = f.alimento === 'custom' ? num(f.densidade) : al.d
  const valor = num(f.valor)
  const precisaDens = !!(VOLUMES[f.de] && MASSAS[f.para]) || !!(MASSAS[f.de] && VOLUMES[f.para])
  const erros = { valor: !(Number.isFinite(valor) && valor >= 0) ? 'Informe um valor.' : undefined, densidade: precisaDens && !(dens > 0) ? 'Informe a densidade (g/mL) do alimento.' : undefined }
  const r = !erros.valor && !erros.densidade ? converter(valor, f.de, f.para, dens) : null
  const unidades = [...Object.entries(MASSAS).map(([k, u]) => ({ k, n: u.nome })), ...Object.entries(VOLUMES).map(([k, u]) => ({ k, n: u.nome }))]
  const nome = (k: string) => (MASSAS[k] ?? VOLUMES[k]).nome
  return (
    <Shell id="calc-conversao" titulo="Conversão de medidas" descricao="Converte massa e volume. Entre gramas e mililitros, a densidade do alimento é obrigatória."
      onCalcular={() => v.validar(erros)} onLimpar={() => { reset(); v.reset() }}
      form={<>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1.3fr]">
          <Field label="Quantidade" erro={erros.valor}>{id => <NumInput id={id} value={f.valor} onChange={x => setF({ ...f, valor: x })} invalido={!!erros.valor} />}</Field>
          <Field label="De">{id => <select id={id} className="field" value={f.de} onChange={e => setF({ ...f, de: e.target.value })}>{unidades.map(u => <option key={u.k} value={u.k}>{u.n}</option>)}</select>}</Field>
        </div>
        <div className="flex items-center gap-2">
          <Button variante="suave" tamanho="sm" icon={<ArrowLeftRight className="size-4" />} onClick={() => setF({ ...f, de: f.para, para: f.de })}>Inverter</Button>
        </div>
        <Field label="Para">{id => <select id={id} className="field" value={f.para} onChange={e => setF({ ...f, para: e.target.value })}>{unidades.map(u => <option key={u.k} value={u.k}>{u.n}</option>)}</select>}</Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.3fr_1fr]">
          <Field label="Alimento" hint={precisaDens ? undefined : 'Conversão entre unidades do mesmo tipo: densidade não é usada.'}>{id => <select id={id} className="field" value={f.alimento} onChange={e => setF({ ...f, alimento: e.target.value })}>{ALIMENTOS.map(a => <option key={a.id} value={a.id}>{a.nome}{Number.isFinite(a.d) ? ` (~${fmtNum(a.d, 2)} g/mL)` : ''}</option>)}</select>}</Field>
          {f.alimento === 'custom' && <Field label="Densidade" erro={erros.densidade}>{id => <NumInput id={id} value={f.densidade} onChange={x => setF({ ...f, densidade: x })} sufixo="g/mL" invalido={!!erros.densidade} />}</Field>}
        </div>
      </>}
      resultado={<>
        {r != null ? (
          <Resultado destaque label={`${fmtNum(valor, 2)} × ${nome(f.de)}`} valor={fmtNum(r, r < 10 ? 2 : 1)} unidade={nome(f.para).replace(/ \(.*\)/, '')} detalhe={precisaDens ? `Usando densidade de ${fmtNum(dens, 2)} g/mL (${al.nome.toLowerCase()})` : 'Conversão direta, sem densidade'} />
        ) : <Vazio titulo="Complete os campos" texto={erros.densidade ?? erros.valor} />}
        <Card className="p-5">
          <p className="text-sm font-semibold text-oliva">Medidas de referência usadas</p>
          <ul className="mt-2 grid grid-cols-1 gap-1 text-[14px] text-grafite-2 sm:grid-cols-2">{Object.values(VOLUMES).filter(x => x.ml > 1 && x.ml < 1000).map(x => <li key={x.nome}>{x.nome}</li>)}</ul>
        </Card>
        <Aviso><strong>Gramas ≠ mililitros.</strong> A equivalência 1 g = 1 mL vale apenas para a água. As densidades listadas são <strong>aproximações demonstrativas</strong> e variam com marca, granulometria e forma de medir (nivelada, rasa, cheia). Para uso profissional, consulte tabelas de medidas caseiras, como Pinheiro ABV et al. Tabela para avaliação de consumo alimentar em medidas caseiras (Ed. Atheneu), ou pese o alimento.</Aviso>
      </>}
    />
  )
}

