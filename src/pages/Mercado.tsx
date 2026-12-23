import { useMemo, useState, type ReactNode } from 'react'
import { ShoppingBasket, Search, Info, ExternalLink } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { normalizar, fmtNum } from '../lib/format'
import { MERCADO, type Produto, type CategoriaMercado, type Selo } from '../data/mercado'
import { PageHeader, Modal, Vazio, cx } from '../components/ui'

const SELOS: Record<Selo, { rotulo: string; dica: string; classe: string }> = {
  simples: { rotulo: 'Composição simples', dica: 'Poucos ingredientes, sem aditivos ou pouco processado (NOVA 1 ou 2).', classe: 'bg-salvia text-oliva-escuro' },
  proteina: { rotulo: 'Fonte de proteínas', dica: '5 g ou mais de proteínas na porção do rótulo.', classe: 'bg-oliva text-creme' },
  fibras: { rotulo: 'Fonte de fibras', dica: '2,5 g ou mais de fibras na porção do rótulo.', classe: 'bg-manteiga text-grafite' },
  edulcorante: { rotulo: 'Com edulcorante', dica: 'Tem adoçante (sucralose, estévia, eritritol, maltitol…).', classe: 'border border-linha bg-white text-grafite-2' },
}
const ORDEM_SELOS: Selo[] = ['simples', 'proteina', 'fibras', 'edulcorante']
const COR_NS: Record<string, string> = { a: '#1e8f4e', b: '#7ac143', c: '#f5c400', d: '#ef7d00', e: '#e63e11' }
const dataBR = (iso: string) => iso.split('-').reverse().join('/')

function Selos({ selos }: { selos: Selo[] }) {
  if (!selos.length) return <span />
  return (
    <span className="inline-flex flex-wrap gap-1">
      {ORDEM_SELOS.filter(x => selos.includes(x)).map(x => <span key={x} title={SELOS[x].dica} className={cx('inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-bold', SELOS[x].classe)}>{SELOS[x].rotulo}</span>)}
    </span>
  )
}

function NutriScore({ nota }: { nota: string | null }) {
  if (!nota) return null
  return <span title={`Nutri-Score ${nota.toUpperCase()}`} className="inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold uppercase text-white" style={{ background: COR_NS[nota] }}>{nota}</span>
}

function Foto({ p, grande }: { p: Produto; grande?: boolean }) {
  const [erro, setErro] = useState(false)
  return (
    <div className={cx('flex items-center justify-center overflow-hidden rounded-xl bg-white', grande ? 'h-56' : 'aspect-square')}>
      {erro ? <ShoppingBasket className="size-8 text-linha" aria-hidden /> : (
        <img src={p.foto} alt={`Embalagem de ${p.nome}, ${p.marca}`} loading="lazy" decoding="async" onError={() => setErro(true)} className="max-h-full max-w-full object-contain p-2" />
      )}
    </div>
  )
}

const g = (v: number | null, casas = 1) => (v == null ? '—' : fmtNum(v, v % 1 ? casas : 0))

function TabelaNutricional({ p }: { p: Produto }) {
  const u = p.liquido ? 'ml' : 'g'
  const linhas: [string, keyof Produto['por100'], string, number?][] = [
    ['Valor energético', 'kcal', 'kcal', 0],
    ['Carboidratos', 'carboidratos', 'g'],
    ['Açúcares totais', 'acucares', 'g'],
    ['Açúcares adicionados', 'acucaresAdicionados', 'g'],
    ['Proteínas', 'proteinas', 'g'],
    ['Gorduras totais', 'gorduras', 'g'],
    ['Gorduras saturadas', 'saturadas', 'g'],
    ['Gorduras trans', 'trans', 'g'],
    ['Fibras', 'fibras', 'g'],
    ['Sódio', 'sodioMg', 'mg', 0],
  ]
  const pp = p.porPorcao
  return (
    <table className="w-full border-collapse text-[13.5px]">
      <caption className="mb-1 text-left text-[12px] font-semibold uppercase tracking-wide text-grafite-2">Tabela nutricional</caption>
      <thead>
        <tr className="border-y-2 border-grafite text-left">
          <th scope="col" className="py-1.5 font-semibold"></th>
          <th scope="col" className="py-1.5 text-right font-semibold">100 {u}</th>
          {pp && <th scope="col" className="py-1.5 pl-3 text-right font-semibold">Porção{p.porcao ? ` (${p.porcao})` : ''}</th>}
        </tr>
      </thead>
      <tbody>
        {linhas.filter(([, k]) => p.por100[k] != null || pp?.[k] != null).map(([rot, k, un, casas]) => (
          <tr key={k} className="border-b border-linha">
            <th scope="row" className={cx('py-1.5 text-left font-normal', (k === 'acucares' || k === 'saturadas' || k === 'trans' || k === 'acucaresAdicionados') && 'pl-3 text-grafite-2')}>{rot}</th>
            <td className="num py-1.5 text-right">{g(p.por100[k], casas ?? 1)} {un}</td>
            {pp && <td className="num py-1.5 pl-3 text-right">{g(pp[k], casas ?? 1)} {un}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function CardProduto({ p, abrir }: { p: Produto; abrir: () => void }) {
  return (
    <button type="button" onClick={abrir} className="card group flex flex-col gap-2 p-2.5 text-left transition hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-oliva">
      <Foto p={p} />
      <div className="min-w-0 px-0.5">
        <p className="truncate text-[11.5px] font-semibold uppercase tracking-wide text-grafite-2">{p.marca}</p>
        <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug">{p.nome}</p>
        <p className="num mt-0.5 text-[12px] text-grafite-2">{g(p.por100.kcal, 0)} kcal · {g(p.por100.proteinas)} g prot. · {g(p.por100.sodioMg, 0)} mg sódio <span className="text-grafite-2/70">/100 {p.liquido ? 'ml' : 'g'}</span></p>
      </div>
      <div className="mt-auto flex items-end justify-between gap-1 px-0.5"><Selos selos={p.selos} /><NutriScore nota={p.nutriscore} /></div>
    </button>
  )
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick} className={cx('min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-sm font-semibold transition cursor-pointer', ativo ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva/40')}>
      {children}
    </button>
  )
}

export default function Mercado() {
  const { param } = useApp()
  const [cat, setCat] = useState<string>(() => MERCADO.categorias.find(c => c.id === param)?.id ?? MERCADO.categorias[0].id)
  const [busca, setBusca] = useState('')
  const [filtros, setFiltros] = useState<Selo[]>([])
  const [semEdulcorante, setSemEdulcorante] = useState(false)
  const [aberto, setAberto] = useState<{ p: Produto; c: CategoriaMercado } | null>(null)
  const [comoEscolhemos, setComoEscolhemos] = useState(false)

  const termo = normalizar(busca.trim())
  const lista = useMemo(() => {
    const base = termo
      ? MERCADO.categorias.flatMap(c => c.produtos.map(p => ({ p, c }))).filter(({ p, c }) => normalizar(`${p.nome} ${p.marca} ${c.nome}`).includes(termo))
      : (MERCADO.categorias.find(c => c.id === cat)?.produtos ?? []).map(p => ({ p, c: MERCADO.categorias.find(c => c.id === cat)! }))
    return base.filter(({ p }) => filtros.every(f => p.selos.includes(f)) && !(semEdulcorante && p.selos.includes('edulcorante')))
  }, [termo, cat, filtros, semEdulcorante])
  const atual = MERCADO.categorias.find(c => c.id === cat)!

  return (
    <div className="space-y-5">
      <PageHeader titulo="Mercado Saudável" subtitulo={`${MERCADO.total} industrializados saudáveis vendidos no Brasil, em ${MERCADO.categorias.length} categorias, com foto e tabela nutricional. Nenhum tem selo “Alto em” na frente da embalagem.`} icon={<ShoppingBasket className="size-6" />} tom="salvia" />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-grafite-2" aria-hidden />
          <input type="search" aria-label="Buscar produto ou marca" placeholder="Buscar produto ou marca" className="field" style={{ paddingLeft: 38 }} value={busca} onChange={e => setBusca(e.target.value)} />
        </div>
        {(['simples', 'proteina', 'fibras'] as Selo[]).map(f => <Chip key={f} ativo={filtros.includes(f)} onClick={() => setFiltros(v => v.includes(f) ? v.filter(x => x !== f) : [...v, f])}>{SELOS[f].rotulo}</Chip>)}
        <Chip ativo={semEdulcorante} onClick={() => setSemEdulcorante(v => !v)}>Sem edulcorante</Chip>
        <button type="button" onClick={() => setComoEscolhemos(true)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-oliva hover:bg-salvia/60 cursor-pointer"><Info className="size-4" /> Como escolhemos</button>
      </div>

      {!termo && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Categorias">
          {MERCADO.categorias.map(c => <Chip key={c.id} ativo={c.id === cat} onClick={() => setCat(c.id)}>{c.nome}</Chip>)}
        </div>
      )}

      <div className="flex items-baseline justify-between gap-2">
        <h2 className="serif text-[24px] leading-tight">{termo ? `Resultados para “${busca.trim()}”` : atual.nome}</h2>
        <p className="num text-sm text-grafite-2">{lista.length} {lista.length === 1 ? 'produto' : 'produtos'}</p>
      </div>

      {lista.length === 0 ? <Vazio titulo="Nenhum produto encontrado" texto="Tente outro nome ou marca, ou desligue algum filtro." /> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {lista.map(({ p, c }) => <CardProduto key={c.id + p.codigo} p={p} abrir={() => setAberto({ p, c })} />)}
        </div>
      )}

      <p className="text-[12.5px] text-grafite-2">
        Fotos e dados: <a href="https://br.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline">Open Food Facts</a> e seus colaboradores ({MERCADO.licenca}), consultados em {dataBR(MERCADO.atualizadoEm)}. Os dados são colaborativos: confira sempre o rótulo da embalagem.
      </p>

      <Modal aberto={!!aberto} onFechar={() => setAberto(null)} titulo={aberto ? aberto.p.nome : ''} largura="max-w-2xl">
        {aberto && (() => { const { p, c } = aberto; return (
          <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
            <div className="space-y-2">
              <Foto p={p} grande />
              <p className="text-[13px]"><span className="font-semibold">{p.marca}</span>{p.quantidade && <> · {p.quantidade}</>}</p>
              <p className="text-[12.5px] text-grafite-2">{c.nome}</p>
              <div className="flex flex-wrap items-center gap-1.5"><Selos selos={p.selos} /><NutriScore nota={p.nutriscore} />{p.nova && <span title="Classificação NOVA (grau de processamento)" className="rounded-md bg-creme-2 px-1.5 py-0.5 text-[11px] font-bold">NOVA {p.nova}</span>}</div>
            </div>
            <div className="space-y-4">
              <TabelaNutricional p={p} />
              {p.ingredientes && <div><p className="text-[12px] font-semibold uppercase tracking-wide text-grafite-2">Ingredientes</p><p className="mt-1 text-[13px] leading-relaxed">{p.ingredientes}</p></div>}
              <p className="text-[12px] text-grafite-2">Código de barras {p.codigo} · dados atualizados no Open Food Facts em {dataBR(p.atualizadoEm)}. <a href={`https://br.openfoodfacts.org/produto/${p.codigo}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-oliva underline">Ver no Open Food Facts <ExternalLink className="size-3" /></a></p>
            </div>
          </div>
        ) })()}
      </Modal>

      <Modal aberto={comoEscolhemos} onFechar={() => setComoEscolhemos(false)} titulo="Como escolhemos os produtos">
        <div className="space-y-3 text-[14px] leading-relaxed">
          <p>Os produtos vêm do <strong>Open Food Facts</strong>, um banco aberto e colaborativo. Entram só os que têm foto, marca e tabela nutricional completa. Valores impossíveis para a categoria são descartados como erro de cadastro.</p>
          <p>Só ficam os industrializados <strong>saudáveis</strong>:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Nenhum alerta “Alto em”</strong> da rotulagem frontal da ANVISA, por 100 g (ou 100 ml): açúcar adicionado a partir de 15 g (7,5 g), gordura saturada a partir de 6 g (3 g) e sódio a partir de 600 mg (300 mg). Em azeites, castanhas, pastas de oleaginosas e homus, a gordura é do próprio alimento e não conta.</li>
            <li><strong>Nutri-Score até C</strong>, quando informado.</li>
            <li><strong>Sem gordura hidrogenada</strong> e <strong>sem açúcar como primeiro ingrediente</strong>.</li>
            <li>Ficam de fora grupos tipicamente ultraprocessados e pouco nutritivos: recheados, salgadinhos, embutidos (presunto, salsicha, linguiça), achocolatados, empanados e instantâneos.</li>
          </ul>
          <p>Dentro de cada categoria, a ordem considera o Nutri-Score, o grau de processamento (NOVA), os aditivos e o sódio.</p>
          <p><strong>Selos:</strong> composição simples (poucos ingredientes, sem aditivos ou NOVA 1–2); fonte de proteínas (5 g ou mais na porção); fonte de fibras (2,5 g ou mais na porção); com edulcorante (tem adoçante, de qualquer tipo).</p>
          <p>Mostramos até 16 produtos por categoria e no máximo 3 da mesma marca. É uma seleção para orientar escolhas, não uma lista de todos os produtos à venda, e não substitui a orientação individual. Os critérios usam os dados do banco e podem não coincidir com o rótulo impresso.</p>
        </div>
      </Modal>
    </div>
  )
}
