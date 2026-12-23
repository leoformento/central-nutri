import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, FlaskConical, Search, Stethoscope, CalendarCheck, UserCheck, AlertTriangle, Gauge } from 'lucide-react'
import InterpretarExames, { FAIXAS_PADRAO, textoFaixa } from './InterpretarExames'
import { useApp } from '../store/AppContext'
import { CONTEUDOS, CATEGORIAS_CLINICA } from '../data/clinica'
import { EXAMES } from '../data/exames'
import { Aviso, Badge, Button, Card, cx, FavButton, PageHeader, Tabs, Vazio } from '../components/ui'
import { fmtData, normalizar } from '../lib/format'
import type { Conteudo, Exame } from '../data/types'

type Aba = 'interpretar' | 'biblioteca' | 'exames'

export default function Clinica() {
  const { param, clearParam, registrarAcesso } = useApp()
  const [aba, setAba] = useState<Aba>('interpretar')
  const [aberto, setAberto] = useState<string | null>(null)

  useEffect(() => {
    if (!param) return
    if (param === 'exames') { setAba('exames'); setAberto(null) }
    else if (param === 'interpretar') { setAba('interpretar'); setAberto(null) }
    else if (param.startsWith('ex-')) { setAba('exames'); setAberto(param) }
    else if (CONTEUDOS.some(c => c.id === param)) { setAba('biblioteca'); setAberto(param) }
    clearParam()
  }, [param, clearParam])

  const abrir = (id: string) => { setAberto(id); registrarAcesso(id); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const conteudo = aberto && CONTEUDOS.find(c => c.id === aberto)
  const exame = aberto?.startsWith('ex-') && EXAMES.find(e => 'ex-' + e.id === aberto)

  return (
    <div className="space-y-6">
      <PageHeader titulo="Central Clínica" subtitulo="Biblioteca clínica pesquisável e guia de exames laboratoriais, com fontes, datas de revisão e limitações." icon={<Stethoscope className="size-6" />} tom="salvia" />
      {conteudo ? (
        <DetalheConteudo c={conteudo} voltar={() => setAberto(null)} />
      ) : exame ? (
        <DetalheExame e={exame} voltar={() => setAberto(null)} />
      ) : (
        <>
          <Tabs<Aba> ativo={aba} onChange={setAba} tabs={[{ id: 'interpretar', label: 'Interpretar resultados', icon: <Gauge className="size-4" /> }, { id: 'biblioteca', label: 'Biblioteca clínica', icon: <BookOpen className="size-4" /> }, { id: 'exames', label: 'Biblioteca de exames', icon: <FlaskConical className="size-4" /> }]} />
          {aba === 'interpretar' ? <InterpretarExames /> : aba === 'biblioteca' ? <ListaConteudos abrir={abrir} /> : <ListaExames abrir={id => abrir(id)} />}
        </>
      )}
    </div>
  )
}

function ListaConteudos({ abrir }: { abrir: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string>('Todas')
  const lista = useMemo(() => {
    const n = normalizar(q)
    return CONTEUDOS.filter(c => (cat === 'Todas' || c.categoria === cat) && (!n || normalizar(c.titulo + c.resumo + c.tags.join(' ')).includes(n)))
  }, [q, cat])
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-grafite-2" />
          <input type="search" aria-label="Pesquisar na biblioteca clínica" className="field rounded-full pl-11" placeholder="Pesquisar por tema, patologia ou palavra-chave" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
          {['Todas', ...CATEGORIAS_CLINICA].map(c => {
            const n = c === 'Todas' ? CONTEUDOS.length : CONTEUDOS.filter(x => x.categoria === c).length
            return (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cx('min-h-9 rounded-full border px-3.5 text-sm font-semibold transition cursor-pointer', cat === c ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva-claro')}>
                {c} <span className="num opacity-70">{n}</span>
              </button>
            )
          })}
        </div>
      </div>
      <Aviso tom="manteiga" titulo="Conteúdo em rascunho">Os textos desta versão foram elaborados como demonstração e estão marcados como “revisão técnica pendente”. Eles precisam ser revisados por nutricionista responsável antes de uso comercial.</Aviso>
      {lista.length === 0 ? (
        <Vazio titulo="Nenhum conteúdo encontrado" texto="Ajuste a busca ou escolha outra categoria." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {lista.map(c => (
            <Card key={c.id} className="group flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <Badge>{c.categoria}</Badge>
                <FavButton id={c.id} titulo={c.titulo} className="-mr-2 -mt-2" />
              </div>
              <button type="button" onClick={() => abrir(c.id)} className="mt-2 flex-1 text-left cursor-pointer">
                <h3 className="text-[21px] leading-snug group-hover:text-oliva">{c.titulo}</h3>
                <p className="mt-2 text-[15px] text-grafite-2">{c.resumo}</p>
              </button>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-grafite-2">
                <span>{c.referencias.length} referência{c.referencias.length > 1 && 's'}</span>
                <span>Rascunho: {fmtData(c.revisao.data)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function Meta({ c }: { c: Conteudo }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex items-center gap-3 rounded-2xl bg-creme px-4 py-3"><CalendarCheck className="size-5 text-oliva" /><div><p className="text-xs text-grafite-2">Última revisão</p><p className="font-semibold">{fmtData(c.revisao.data)} · {c.revisao.status === 'rascunho' ? 'rascunho' : 'revisado'}</p></div></div>
      <div className="flex items-center gap-3 rounded-2xl bg-creme px-4 py-3"><UserCheck className="size-5 text-oliva" /><div><p className="text-xs text-grafite-2">Responsável pela revisão</p><p className="font-semibold">{c.revisao.responsavel}</p></div></div>
    </div>
  )
}

function DetalheConteudo({ c, voltar }: { c: Conteudo; voltar: () => void }) {
  return (
    <article className="fade-in space-y-6">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={voltar}>Voltar à biblioteca</Button>
      <Card className="p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Badge>{c.categoria}</Badge>
          <FavButton id={c.id} titulo={c.titulo} comTexto />
        </div>
        <h2 className="mt-4 max-w-3xl text-[32px] leading-[1.1] sm:text-[40px]">{c.titulo}</h2>
        <p className="mt-3 max-w-3xl text-[17px] text-grafite-2">{c.resumo}</p>
        <div className="mt-6"><Meta c={c} /></div>
        <div className="prose-cn mt-8 max-w-[70ch] text-[16.5px]">
          {c.secoes.map(s => (
            <section key={s.titulo}>
              <h4>{s.titulo}</h4>
              {s.texto.map((t, i) => <p key={i}>{t}</p>)}
            </section>
          ))}
        </div>
        <div className="mt-8 max-w-3xl"><Aviso tom="rosa" titulo="Limitações e observações">{c.limitacoes}</Aviso></div>
        <div className="mt-8 max-w-3xl">
          <h4 className="serif text-lg">Referências</h4>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-[14px] text-grafite-2">{c.referencias.map(r => <li key={r}>{r}</li>)}</ol>
        </div>
      </Card>
    </article>
  )
}

function ListaExames({ abrir }: { abrir: (id: string) => void }) {
  const [nome, setNome] = useState('')
  const [pat, setPat] = useState('')
  const [nut, setNut] = useState('')
  const [esp, setEsp] = useState('')
  const opc = (k: 'patologias' | 'nutrientes' | 'especialidades') => Array.from(new Set(EXAMES.flatMap(e => e[k]))).sort((a, b) => a.localeCompare(b, 'pt'))
  const lista = EXAMES.filter(e =>
    (!nome || normalizar(e.nome + ' ' + (e.sigla ?? '')).includes(normalizar(nome))) &&
    (!pat || e.patologias.includes(pat)) && (!nut || e.nutrientes.includes(nut)) && (!esp || e.especialidades.includes(esp)))
  const ativos = [nome, pat, nut, esp].filter(Boolean).length
  return (
    <div className="space-y-5">
      <Card className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">Nome do exame<input type="search" className="field font-normal" placeholder="Ex.: ferritina" value={nome} onChange={e => setNome(e.target.value)} /></label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Patologia<select className="field font-normal" value={pat} onChange={e => setPat(e.target.value)}><option value="">Todas</option>{opc('patologias').map(o => <option key={o}>{o}</option>)}</select></label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Nutriente<select className="field font-normal" value={nut} onChange={e => setNut(e.target.value)}><option value="">Todos</option>{opc('nutrientes').map(o => <option key={o}>{o}</option>)}</select></label>
        <label className="flex flex-col gap-1 text-sm font-semibold">Especialidade<select className="field font-normal" value={esp} onChange={e => setEsp(e.target.value)}><option value="">Todas</option>{opc('especialidades').map(o => <option key={o}>{o}</option>)}</select></label>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-grafite-2">
        <span className="num">{lista.length} exame{lista.length !== 1 && 's'}</span>
        {ativos > 0 && <Button variante="fantasma" tamanho="sm" onClick={() => { setNome(''); setPat(''); setNut(''); setEsp('') }}>Limpar filtros ({ativos})</Button>}
      </div>
      <Aviso tom="rosa" titulo="Nenhum exame isolado define diagnóstico">Os valores de referência variam por laboratório, método e população. Para classificar um resultado como baixo, normal ou alto, use a aba “Interpretar resultados”, e interprete sempre em conjunto com a avaliação clínica.</Aviso>
      {lista.length === 0 ? <Vazio titulo="Nenhum exame com esses filtros" texto="Remova algum filtro para ver mais resultados." /> : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map(e => (
            <Card key={e.id} className="group flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-manteiga-2 text-[#6b5617]"><FlaskConical className="size-5" /></span>
                <FavButton id={'ex-' + e.id} titulo={e.nome} className="-mr-2 -mt-2" />
              </div>
              <button type="button" onClick={() => abrir('ex-' + e.id)} className="mt-3 flex-1 text-left cursor-pointer">
                <h3 className="text-[20px] leading-snug group-hover:text-oliva">{e.nome}{e.sigla && <span className="text-grafite-2"> · {e.sigla}</span>}</h3>
                <p className="mt-1.5 text-[14.5px] text-grafite-2">{e.avalia}</p>
              </button>
              <div className="mt-3 flex flex-wrap gap-1.5">{e.nutrientes.slice(0, 3).map(n => <Badge key={n} tom="cinza">{n}</Badge>)}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function DetalheExame({ e, voltar }: { e: Exame; voltar: () => void }) {
  const Bloco = ({ t, children }: { t: string; children: React.ReactNode }) => (
    <section className="rounded-2xl bg-creme p-5"><h4 className="serif text-lg">{t}</h4><div className="mt-1.5 text-[15.5px] text-grafite-2">{children}</div></section>
  )
  const Lista = ({ itens }: { itens: string[] }) => <ul className="list-disc space-y-1 pl-5">{itens.map(i => <li key={i}>{i}</li>)}</ul>
  return (
    <article className="fade-in space-y-6">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={voltar}>Voltar aos exames</Button>
      <Card className="p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Badge tom="manteiga">Exame laboratorial</Badge>
          <FavButton id={'ex-' + e.id} titulo={e.nome} comTexto />
        </div>
        <h2 className="mt-4 text-[32px] leading-[1.1] sm:text-[40px]">{e.nome}{e.sigla && <span className="text-grafite-2"> · {e.sigla}</span>}</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Bloco t="O que avalia">{e.avalia}</Bloco>
          <Bloco t="Para que serve">{e.serve}</Bloco>
          <Bloco t="Relação com a nutrição">{e.relacao}</Bloco>
          <Bloco t="Nutrientes associados"><div className="flex flex-wrap gap-1.5 pt-1">{e.nutrientes.map(n => <Badge key={n}>{n}</Badge>)}</div></Bloco>
          <Bloco t="Fatores que podem interferir"><Lista itens={e.interferentes} /></Bloco>
          <Bloco t="Cuidados na interpretação"><Lista itens={e.cuidados} /></Bloco>
        </div>
        <div className="mt-6 flex flex-wrap gap-4 text-sm text-grafite-2">
          <span><strong className="text-grafite">Patologias:</strong> {e.patologias.join(', ')}</span>
          <span><strong className="text-grafite">Especialidades:</strong> {e.especialidades.join(', ')}</span>
        </div>
        <div className="mt-6"><Aviso tom="rosa" titulo="Valores de referência">{(() => { const mapa: Record<string, string> = { hemoglobina: 'hemoglobina', ferritina: 'ferritina', 'vitamina-b12': 'b12', 'vitamina-d': 'vitd', hba1c: 'hba1c', 'glicemia-jejum': 'glicemia', tsh: 'tsh', albumina: 'albumina', pcr: 'pcr', creatinina: 'creatinina', ureia: 'ureia' }; const fx = FAIXAS_PADRAO.find(x => x.id === mapa[e.id]); return fx ? <>Faixa ideal usada no interpretador: <strong className="num">{fx.porSexo ? `F ${textoFaixa(...fx.porSexo.feminino)} · M ${textoFaixa(...fx.porSexo.masculino)}` : textoFaixa(fx.min, fx.max)} {fx.unidade}</strong> (planilha de referências da equipe). Confira o intervalo e a unidade do próprio laudo. </> : <><span className="inline-flex items-center gap-1"><AlertTriangle className="size-4" /> Use o intervalo informado no laudo,</span> considerando população, unidade e método do laboratório. </> })()}Resultado isolado não é diagnóstico.</Aviso></div>
        <div className="mt-6">
          <h4 className="serif text-lg">Referências</h4>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-[14px] text-grafite-2">{e.referencias.map(r => <li key={r}>{r}</li>)}</ol>
          <p className="mt-3 text-[13px] text-grafite-2">Rascunho educativo · revisão técnica pendente.</p>
        </div>
      </Card>
    </article>
  )
}
