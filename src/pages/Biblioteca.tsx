import { useMemo, useState } from 'react'
import { Library, Heart, ArrowUpRight, Clock, FlaskConical, BookOpenCheck, LayoutGrid } from 'lucide-react'
import { Cientifica, ConsultaRapida } from './BibliotecaCientifica'
import { useApp } from '../store/AppContext'
import { CATALOGO, ROTULO_TIPO, porId } from '../data/catalogo'
import { useAbrirItem } from '../components/GlobalSearch'
import { normalizar, tempoRelativo } from '../lib/format'
import { storage } from '../lib/storage'
import type { ItemCatalogo, TipoItem } from '../data/types'
import { Badge, Button, Card, cx, FavButton, PageHeader, SectionTitle, Tabs, Vazio } from '../components/ui'

const TOM: Partial<Record<TipoItem, 'salvia' | 'rosa' | 'manteiga' | 'cinza'>> = { calculadora: 'manteiga', exame: 'manteiga', caso: 'rosa', trilha: 'rosa', aula: 'rosa', conteudo: 'salvia', ferramenta: 'salvia', evento: 'rosa', artigo: 'salvia', consulta: 'manteiga' }

export function ItemCard({ i, extra }: { i: ItemCatalogo; extra?: string }) {
  const abrir = useAbrirItem()
  return (
    <Card className="group flex flex-col p-4 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <Badge tom={TOM[i.tipo] ?? 'cinza'}>{ROTULO_TIPO[i.tipo].replace(/s$/, '').replace('Casos clínico', 'Caso clínico')}</Badge>
        <FavButton id={i.id} titulo={i.titulo} className="-mr-1.5 -mt-1.5" />
      </div>
      <button type="button" onClick={() => abrir(i)} className="mt-2 flex flex-1 flex-col text-left cursor-pointer">
        <span className="font-semibold leading-snug group-hover:text-oliva">{i.titulo}</span>
        <span className="mt-1 line-clamp-2 text-[14px] text-grafite-2">{i.resumo}</span>
        <span className="mt-auto flex items-center justify-between pt-3 text-[13px] text-grafite-2">
          <span className="truncate">{extra ?? i.categoria}</span>
          <ArrowUpRight className="size-4 shrink-0 transition group-hover:text-oliva" />
        </span>
      </button>
    </Card>
  )
}

const TIPOS: TipoItem[] = ['conteudo', 'exame', 'calculadora', 'ferramenta', 'trilha', 'aula', 'caso', 'modelo', 'checklist', 'material', 'evento', 'artigo', 'consulta']

type Aba = 'cientifica' | 'consulta' | 'acervo'
function abaInicial(param?: string): Aba {
  if (!param) return 'cientifica'
  if (param.startsWith('art-') || param === 'cientifica') return 'cientifica'
  if (param.startsWith('cr-') || param === 'consulta') return 'consulta'
  return param === 'acervo' ? 'acervo' : 'cientifica'
}

export default function Biblioteca() {
  const { param } = useApp()
  const [aba, setAba] = useState<Aba>(() => abaInicial(param))
  return (
    <div className="space-y-7">
      <PageHeader titulo="Biblioteca científica e técnica" subtitulo="Ciência atualizada e materiais de consulta rápida, com fontes, referências e data de atualização, para estudar, consultar e embasar decisões." icon={<Library className="size-6" />} tom="salvia" />
      <Tabs<Aba> tabs={[
        { id: 'cientifica', label: 'Biblioteca científica', icon: <FlaskConical className="size-4" /> },
        { id: 'consulta', label: 'Consulta rápida', icon: <BookOpenCheck className="size-4" /> },
        { id: 'acervo', label: 'Todo o acervo', icon: <LayoutGrid className="size-4" /> },
      ]} ativo={aba} onChange={setAba} />
      {aba === 'cientifica' && <Cientifica inicial={param} />}
      {aba === 'consulta' && <ConsultaRapida inicial={param} />}
      {aba === 'acervo' && <Acervo />}
    </div>
  )
}

function Acervo() {
  const { recentes, isFav } = useApp()
  const [q, setQ] = useState('')
  const [tipos, setTipos] = useState<TipoItem[]>([])
  const [cat, setCat] = useState('')
  const [soFav, setSoFav] = useState(false)
  const [ordem, setOrdem] = useState<'az' | 'tipo'>('tipo')
  const cats = Array.from(new Set(CATALOGO.filter(i => !tipos.length || tipos.includes(i.tipo)).map(i => i.categoria))).sort((a, b) => a.localeCompare(b, 'pt'))
  const lista = useMemo(() => {
    const n = normalizar(q)
    const l = CATALOGO.filter(i => (!tipos.length || tipos.includes(i.tipo)) && (!cat || i.categoria === cat) && (!soFav || isFav(i.id)) && (!n || normalizar(i.titulo + ' ' + i.resumo + ' ' + i.categoria).includes(n)))
    return ordem === 'az' ? [...l].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt')) : [...l].sort((a, b) => TIPOS.indexOf(a.tipo) - TIPOS.indexOf(b.tipo))
  }, [q, tipos, cat, soFav, ordem, isFav])
  const rec = recentes.filter(r => porId.has(r.id)).slice(0, 4)
  const toggle = (t: TipoItem) => { setTipos(ts => ts.includes(t) ? ts.filter(x => x !== t) : [...ts, t]); setCat('') }
  const filtros = tipos.length + (cat ? 1 : 0) + (soFav ? 1 : 0) + (q ? 1 : 0)
  return (
    <div className="space-y-8">
      <p className="text-grafite-2">Todos os <span className="num">{CATALOGO.length}</span> materiais da plataforma em um só lugar: conteúdos, exames, ferramentas, aulas, casos, eventos e a biblioteca científica.</p>
      {rec.length > 0 && (
        <section>
          <SectionTitle><span className="flex items-center gap-2"><Clock className="size-5 text-oliva" />Vistos recentemente</span></SectionTitle>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{rec.map(r => <ItemCard key={r.id} i={porId.get(r.id)!} extra={tempoRelativo(r.ts)} />)}</div>
        </section>
      )}
      <section className="space-y-4">
        <Card className="space-y-3 p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input type="search" aria-label="Pesquisar na biblioteca" className="field flex-1 rounded-full" placeholder="Pesquisar materiais…" value={q} onChange={e => setQ(e.target.value)} />
            <select aria-label="Categoria" className="field rounded-full sm:w-60" value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas as categorias</option>{cats.map(c => <option key={c}>{c}</option>)}</select>
            <select aria-label="Ordenar" className="field rounded-full sm:w-44" value={ordem} onChange={e => setOrdem(e.target.value as 'az' | 'tipo')}><option value="tipo">Por tipo</option><option value="az">A–Z</option></select>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
            <button type="button" aria-pressed={soFav} onClick={() => setSoFav(!soFav)} className={cx('flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold cursor-pointer', soFav ? 'border-rosa-escuro/40 bg-rosa-2 text-rosa-escuro' : 'border-linha bg-white text-grafite-2')}><Heart className={cx('size-4', soFav && 'fill-current')} />Salvos</button>
            {TIPOS.map(t => <button key={t} type="button" aria-pressed={tipos.includes(t)} onClick={() => toggle(t)} className={cx('min-h-9 rounded-full border px-3 text-sm font-semibold transition cursor-pointer', tipos.includes(t) ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva-claro')}>{ROTULO_TIPO[t]} <span className="num opacity-70">{CATALOGO.filter(i => i.tipo === t).length}</span></button>)}
          </div>
        </Card>
        <div className="flex items-center justify-between text-sm text-grafite-2"><span className="num">{lista.length} {lista.length === 1 ? 'material' : 'materiais'}</span>{filtros > 0 && <Button variante="fantasma" tamanho="sm" onClick={() => { setQ(''); setTipos([]); setCat(''); setSoFav(false) }}>Limpar filtros</Button>}</div>
        {lista.length === 0 ? <Vazio titulo="Nada encontrado" texto="Tente outros termos ou remova filtros." /> : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{lista.map(i => <ItemCard key={i.id} i={i} />)}</div>
        )}
      </section>
    </div>
  )
}

export function Favoritos() {
  const { favoritos, navigate } = useApp()
  const itens = favoritos.map(id => porId.get(id)).filter(Boolean) as ItemCatalogo[]
  const ideias = (storage.get<{ id: string; titulo: string; categoria: string; fav: boolean }[]>('studio:ideias') ?? []).filter(i => i.fav)
  const grupos = TIPOS.map(t => ({ t, itens: itens.filter(i => i.tipo === t) })).filter(g => g.itens.length)
  return (
    <div className="space-y-8">
      <PageHeader titulo="Favoritos" subtitulo="Calculadoras, conteúdos, aulas, eventos e materiais que você salvou." icon={<Heart className="size-6" />} tom="rosa" />
      {itens.length === 0 && ideias.length === 0 ? (
        <Vazio titulo="Você ainda não salvou nada" texto="Toque no coração em qualquer conteúdo, calculadora, aula ou modelo para guardá-lo aqui." acao={<Button onClick={() => navigate('biblioteca')}>Explorar a biblioteca</Button>} />
      ) : (
        <>
          {grupos.map(g => (
            <section key={g.t}>
              <SectionTitle>{ROTULO_TIPO[g.t]} <span className="num text-grafite-2">({g.itens.length})</span></SectionTitle>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{g.itens.map(i => <ItemCard key={i.id} i={i} />)}</div>
            </section>
          ))}
          {ideias.length > 0 && (
            <section>
              <SectionTitle acao={<Button variante="fantasma" tamanho="sm" onClick={() => navigate('studio', 'ideias')}>Abrir banco de ideias</Button>}>Ideias de conteúdo favoritas</SectionTitle>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{ideias.map(i => <Card key={i.id} className="p-4"><Badge tom="manteiga">{i.categoria}</Badge><p className="mt-2 font-semibold">{i.titulo}</p></Card>)}</div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
