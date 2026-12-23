import { useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, ExternalLink, Bell, BellRing, FileText, FlaskConical, Search, Sparkles, BookMarked, CalendarClock, Bot, ArrowUpRight } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState, hojeISO } from '../lib/storage'
import { BASE_ARTIGOS, ARTIGOS } from '../data/artigos'
import { CONSULTA, CATEGORIAS_CONSULTA, AUTORIA_CONSULTA, type MaterialConsulta } from '../data/consulta'
import {
  AREAS, DESENHOS, SITUACOES, type AreaId, type Artigo, type Desenho,
  pontuar, textoArtigo, linkDoi, fmtMesAno, novidadesDaSemana, textoResumoSemanal,
} from '../lib/biblioteca'
import { Aviso, Badge, Button, Card, CopyButton, FavButton, SectionTitle, Vazio, cx } from '../components/ui'

const dataBR = (iso: string) => iso.split('-').reverse().join('/')
const favArt = (a: Artigo) => 'art-' + a.id

function Chip({ ativo, onClick, children, icon }: { ativo: boolean; onClick: () => void; children: ReactNode; icon?: ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={onClick} className={cx('inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition cursor-pointer', ativo ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva/40')}>
      {icon}{children}
    </button>
  )
}

function CampoBusca({ valor, onChange, rotulo, placeholder }: { valor: string; onChange: (v: string) => void; rotulo: string; placeholder: string }) {
  return (
    <div className="relative min-w-0">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-grafite-2" />
      <input type="search" aria-label={rotulo} className="field" style={{ paddingLeft: 40 }} placeholder={placeholder} value={valor} onChange={e => onChange(e.target.value)} />
    </div>
  )
}

function StatusValidacao({ a }: { a: Artigo }) {
  return a.validacao.status === 'validado'
    ? <Badge tom="salvia">Validado pela equipe</Badge>
    : <Badge tom="manteiga">Resumo em rascunho</Badge>
}

/* ───────────────────────── Biblioteca científica ───────────────────────── */

export function Cientifica({ inicial }: { inicial?: string }) {
  const { isFav } = useApp()
  const hoje = hojeISO()
  const [aberto, setAberto] = useState<Artigo | null>(() => ARTIGOS.find(a => favArt(a) === inicial) ?? null)
  const [q, setQ] = useState('')
  const [area, setArea] = useState<AreaId | ''>('')
  const [desenho, setDesenho] = useState<Desenho | ''>('')
  const [soValidados, setSoValidados] = useState(false)
  const [soFav, setSoFav] = useState(false)
  const [seguindo, setSeguindo] = usePersistentState<AreaId[]>('biblioteca:seguindo', [])
  const [verSeguir, setVerSeguir] = useState(false)

  const novosSemana = useMemo(() => new Set(novidadesDaSemana(ARTIGOS, hoje).map(a => a.id)), [hoje])
  const resumoSemana = useMemo(() => novidadesDaSemana(ARTIGOS, BASE_ARTIGOS.atualizadoEm), [])

  const lista = useMemo(() => {
    const r = ARTIGOS
      .filter(a => (!area || a.area === area) && (!desenho || a.desenho === desenho) && (!soValidados || a.validacao.status === 'validado') && (!soFav || isFav(favArt(a))))
      .map(a => ({ a, p: pontuar(q, a.tituloPT + ' ' + a.tituloOriginal, textoArtigo(a)) }))
      .filter(x => x.p > 0)
    return r.sort((x, y) => (q ? y.p - x.p : 0) || y.a.publicadoEm.localeCompare(x.a.publicadoEm)).map(x => x.a)
  }, [q, area, desenho, soValidados, soFav, isFav])

  const filtros = [q, area, desenho].filter(Boolean).length + (soValidados ? 1 : 0) + (soFav ? 1 : 0)
  const limpar = () => { setQ(''); setArea(''); setDesenho(''); setSoValidados(false); setSoFav(false) }

  if (aberto) return <DetalheArtigo a={aberto} voltar={() => setAberto(null)} />

  return (
    <div className="space-y-7">
      <Aviso titulo="Como ler esta biblioteca">
        {BASE_ARTIGOS.metodo} Os resumos não substituem a leitura do artigo original nem a avaliação profissional.
      </Aviso>

      {/* Resumo semanal */}
      <Card className="bg-salvia/50 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-oliva-escuro"><CalendarClock className="size-[18px]" /> Resumo semanal</p>
            <h2 className="serif mt-1 text-[24px] leading-tight">{resumoSemana.length} {resumoSemana.length === 1 ? 'publicação adicionada' : 'publicações adicionadas'} na atualização de {dataBR(BASE_ARTIGOS.atualizadoEm)}</h2>
            <p className="mt-1 text-[14px] text-grafite-2">Inclui as publicações novas da curadoria semanal (PubMed e medRxiv). Os resumos ficam em rascunho até a validação da equipe.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton texto={textoResumoSemanal(resumoSemana, BASE_ARTIGOS.atualizadoEm)} label="Copiar resumo" />
            <Button tamanho="sm" variante="secundario" icon={seguindo.length ? <BellRing className="size-4" /> : <Bell className="size-4" />} onClick={() => setVerSeguir(v => !v)} aria-expanded={verSeguir}>
              {seguindo.length ? `Seguindo ${seguindo.length} ${seguindo.length === 1 ? 'área' : 'áreas'}` : 'Seguir áreas'}
            </Button>
          </div>
        </div>
        {verSeguir && (
          <div className="mt-4 rounded-2xl bg-white/80 p-4">
            <p className="text-[14px]">Escolha as áreas que você quer acompanhar. Quando a biblioteca receber publicações novas dessas áreas, você recebe um aviso no sino. Sem nenhuma área escolhida, você é avisada de todas.</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Áreas seguidas">
              {(Object.keys(AREAS) as AreaId[]).map(id => (
                <Chip key={id} ativo={seguindo.includes(id)} onClick={() => setSeguindo(seguindo.includes(id) ? seguindo.filter(x => x !== id) : [...seguindo, id])}>{AREAS[id]}</Chip>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Filtros */}
      <Card className="space-y-3 p-4">
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_15rem_15rem]">
          <CampoBusca valor={q} onChange={setQ} rotulo="Buscar artigos" placeholder="Busque por tema, nutriente, revista… (ex.: proteína idosos)" />
          <select aria-label="Área da nutrição" className="field" value={area} onChange={e => setArea(e.target.value as AreaId | '')}>
            <option value="">Todas as áreas</option>
            {(Object.keys(AREAS) as AreaId[]).map(id => <option key={id} value={id}>{AREAS[id]} ({ARTIGOS.filter(a => a.area === id).length})</option>)}
          </select>
          <select aria-label="Tipo de estudo" className="field" value={desenho} onChange={e => setDesenho(e.target.value as Desenho | '')}>
            <option value="">Todos os tipos de estudo</option>
            {(Object.keys(DESENHOS) as Desenho[]).map(d => <option key={d} value={d}>{DESENHOS[d].rotulo}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Chip ativo={soValidados} onClick={() => setSoValidados(v => !v)}>Só resumos validados</Chip>
          <Chip ativo={soFav} onClick={() => setSoFav(v => !v)}>Só favoritos</Chip>
          {filtros > 0 && <Button variante="fantasma" tamanho="sm" onClick={limpar}>Limpar filtros</Button>}
        </div>
      </Card>

      <p className="text-grafite-2" aria-live="polite"><span className="num font-semibold text-grafite">{lista.length}</span> {lista.length === 1 ? 'artigo' : 'artigos'}{q && ' · ordenados por relevância'}</p>

      {lista.length === 0 ? (
        soValidados
          ? <Vazio titulo="Ainda não há resumos validados" texto="Todos os resumos desta versão estão em rascunho e aguardam a validação da equipe técnica." acao={<Button variante="secundario" onClick={() => setSoValidados(false)}>Ver rascunhos</Button>} />
          : <Vazio titulo="Nenhum artigo encontrado" texto="Tente outras palavras ou remova filtros." acao={<Button variante="secundario" onClick={limpar}>Limpar filtros</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {lista.map(a => <CartaoArtigo key={a.id} a={a} novo={novosSemana.has(a.id)} abrir={() => setAberto(a)} />)}
        </div>
      )}

      <Futuro />
    </div>
  )
}

function CartaoArtigo({ a, novo, abrir }: { a: Artigo; novo: boolean; abrir: () => void }) {
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge tom="salvia">{AREAS[a.area]}</Badge>
          <Badge tom="cinza">{DESENHOS[a.desenho].rotulo}</Badge>
          <StatusValidacao a={a} />
          {a.situacao !== 'publicado' && <Badge tom="rosa">{SITUACOES[a.situacao]}</Badge>}
          {novo && <Badge tom="rosa">Novo</Badge>}
        </div>
        <FavButton id={favArt(a)} titulo={a.tituloPT} className="-mt-1 -mr-1 shrink-0" />
      </div>
      <button type="button" onClick={abrir} className="group mt-3 text-left cursor-pointer">
        <h3 className="serif text-[20px] leading-snug group-hover:text-oliva">{a.tituloPT}</h3>
        <p className="mt-1 text-[13px] italic text-grafite-2" lang="en">{a.tituloOriginal}</p>
      </button>
      <p className="mt-2 text-[13px] font-semibold text-grafite-2">{a.revista} · {fmtMesAno(a.publicadoEm)}</p>
      <p className="mt-2 line-clamp-3 text-[14px]">{a.resumo}</p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button tamanho="sm" variante="secundario" icon={<FileText className="size-4" />} onClick={abrir}>Resumo completo</Button>
        <a href={linkDoi(a.doi)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-oliva hover:bg-salvia/60">Artigo original <ExternalLink className="size-3.5" /></a>
      </div>
    </Card>
  )
}

function Secao({ titulo, children, icon }: { titulo: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-[17px] font-semibold">{icon}{titulo}</h3>
      <div className="mt-2 text-[15px] leading-relaxed">{children}</div>
    </section>
  )
}

function DetalheArtigo({ a, voltar }: { a: Artigo; voltar: () => void }) {
  const ref = `${a.autores} ${a.tituloOriginal}. ${a.citacao}. doi:${a.doi}`
  const d = DESENHOS[a.desenho]
  return (
    <article className="space-y-5 fade-in">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={voltar}>Voltar para a biblioteca</Button>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <Badge tom="salvia">{AREAS[a.area]}</Badge>
            <Badge tom="cinza">{d.rotulo}</Badge>
            <Badge tom="cinza">{SITUACOES[a.situacao]}</Badge>
            <StatusValidacao a={a} />
          </div>
          <FavButton id={favArt(a)} titulo={a.tituloPT} comTexto />
        </div>
        <h2 className="serif mt-4 text-[28px] leading-tight sm:text-[34px]">{a.tituloPT}</h2>
        <p className="mt-2 text-[15px] italic text-grafite-2" lang="en">{a.tituloOriginal}</p>
        <p className="mt-3 text-[14px] text-grafite-2">{a.autores} · <strong className="text-grafite">{a.revista}</strong> · publicado em {fmtMesAno(a.publicadoEm)}</p>

        {a.validacao.status === 'rascunho' && (
          <div className="mt-5"><Aviso titulo="Resumo aguardando validação">Este resumo e as aplicações práticas foram redigidos pela equipe da plataforma com apoio de IA e ainda não passaram pela validação técnica. Confira no artigo original antes de usar.</Aviso></div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            <Secao titulo="Resumo em português"><p>{a.resumo}</p></Secao>
            <Secao titulo="Principais achados"><ul className="list-disc space-y-1.5 pl-5">{a.achados.map(x => <li key={x}>{x}</li>)}</ul></Secao>
            <Secao titulo="Limitações"><ul className="list-disc space-y-1.5 pl-5">{a.limitacoes.map(x => <li key={x}>{x}</li>)}</ul></Secao>
            <Secao titulo="Possíveis aplicações na prática"><ul className="list-disc space-y-1.5 pl-5">{a.aplicacoes.map(x => <li key={x}>{x}</li>)}</ul>
              <p className="mt-2 text-[13px] text-grafite-2">Sugestões educativas: a conduta depende da avaliação individual de cada paciente.</p>
            </Secao>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl bg-creme p-4">
              <p className="text-xs font-semibold tracking-wide text-grafite-2 uppercase">Nível de evidência</p>
              <p className="mt-1 font-semibold">{d.rotulo}</p>
              <p className="text-[14px] text-oliva-escuro">{d.nivel}</p>
              <p className="mt-2 text-[13px] text-grafite-2">{d.explicacao} Classificação pelo tipo de estudo; não substitui uma avaliação formal de qualidade (como GRADE).</p>
            </div>
            <div className="rounded-2xl bg-creme p-4 text-[14px]">
              <p className="text-xs font-semibold tracking-wide text-grafite-2 uppercase">Referência</p>
              <p className="mt-1 break-words">{ref}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={linkDoi(a.doi)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-oliva px-3.5 text-sm font-semibold text-creme hover:bg-oliva-escuro">Abrir artigo <ExternalLink className="size-3.5" /></a>
                <CopyButton texto={ref} label="Copiar referência" />
              </div>
            </div>
            <div className="rounded-2xl bg-creme p-4 text-[13px] text-grafite-2">
              <p>Adicionado em {dataBR(a.adicionadoEm)} · dados bibliográficos conferidos em {dataBR(a.verificadoEm)}.</p>
              <p className="mt-1">{a.validacao.status === 'validado' ? `Validado por ${a.validacao.por} em ${dataBR(a.validacao.em!)}.` : 'Validação técnica: pendente.'}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">{a.tags.map(t => <Badge key={t} tom="cinza">{t}</Badge>)}</div>
          </aside>
        </div>
      </Card>
    </article>
  )
}

function Futuro() {
  return (
    <section>
      <SectionTitle>Em construção</SectionTitle>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card className="p-4">
          <p className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-oliva" /> Curadoria automática</p>
          <p className="mt-1.5 text-[14px] text-grafite-2">Uma rotina periódica com o Claude busca publicações novas (inclusive publicações antecipadas e preprints), redige o resumo e envia para a fila de validação. Depende de banco de dados, rotina agendada e acesso às bases científicas.</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-2 font-semibold"><Bot className="size-4 text-oliva" /> Assistente da biblioteca</p>
          <p className="mt-1.5 text-[14px] text-grafite-2">Responder dúvidas citando só os materiais da biblioteca. Não está ativo: esta versão não usa IA clínica, e o assistente depende de servidor, conteúdo validado e regras para não gerar diagnóstico nem conduta automática.</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-2 font-semibold"><BellRing className="size-4 text-oliva" /> Resumo semanal por e-mail</p>
          <p className="mt-1.5 text-[14px] text-grafite-2">Hoje o resumo pode ser copiado aqui e os avisos aparecem no sino. O envio por e-mail depende de conta e servidor.</p>
        </Card>
      </div>
    </section>
  )
}

/* ───────────────────────── Consulta rápida ───────────────────────── */

export function ConsultaRapida({ inicial }: { inicial?: string }) {
  const { isFav } = useApp()
  const [aberto, setAberto] = useState<MaterialConsulta | null>(() => CONSULTA.find(m => m.id === inicial) ?? null)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [soFav, setSoFav] = useState(false)

  const lista = useMemo(() => CONSULTA
    .filter(m => (!cat || m.categoria === cat) && (!soFav || isFav(m.id)))
    .map(m => ({ m, p: pontuar(q, m.titulo, [m.resumo, m.categoria, ...m.tags, ...m.blocos.flatMap(b => [b.titulo, ...(b.texto ?? []), ...(b.tabela?.linhas.flat() ?? [])])].join(' ')) }))
    .filter(x => x.p > 0)
    .sort((a, b) => (q ? b.p - a.p : 0))
    .map(x => x.m), [q, cat, soFav, isFav])

  if (aberto) return <DetalheMaterial m={aberto} voltar={() => setAberto(null)} />

  return (
    <div className="space-y-6">
      <Card className="space-y-3 p-4">
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <CampoBusca valor={q} onChange={setQ} rotulo="Buscar na consulta rápida" placeholder="Ex.: metformina, fibra, IMC idosos, creatina…" />
          <select aria-label="Categoria" className="field" value={cat} onChange={e => setCat(e.target.value)}>
            <option value="">Todas as categorias</option>
            {CATEGORIAS_CONSULTA.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip ativo={soFav} onClick={() => setSoFav(v => !v)}>Só favoritos</Chip>
          {(q || cat || soFav) && <Button variante="fantasma" tamanho="sm" onClick={() => { setQ(''); setCat(''); setSoFav(false) }}>Limpar filtros</Button>}
        </div>
      </Card>
      <p className="text-grafite-2" aria-live="polite"><span className="num font-semibold text-grafite">{lista.length}</span> {lista.length === 1 ? 'material' : 'materiais'}</p>
      {lista.length === 0 ? <Vazio titulo="Nenhum material encontrado" texto="Tente outras palavras ou outra categoria." /> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lista.map(m => (
            <Card key={m.id} className="group flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <Badge tom="manteiga">{m.categoria}</Badge>
                <FavButton id={m.id} titulo={m.titulo} className="-mt-1 -mr-1" />
              </div>
              <button type="button" onClick={() => setAberto(m)} className="mt-2 flex flex-1 flex-col text-left cursor-pointer">
                <span className="serif text-[20px] leading-snug group-hover:text-oliva">{m.titulo}</span>
                <span className="mt-1 text-[14px] text-grafite-2">{m.resumo}</span>
                <span className="mt-auto flex items-center justify-between pt-4 text-[13px] text-grafite-2">
                  <span>{m.fontes.length} {m.fontes.length === 1 ? 'fonte' : 'fontes'} · atualizado em {dataBR(m.atualizadoEm)}</span>
                  <ArrowUpRight className="size-4 transition group-hover:text-oliva" />
                </span>
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function DetalheMaterial({ m, voltar }: { m: MaterialConsulta; voltar: () => void }) {
  const { navigate } = useApp()
  return (
    <article className="space-y-5 fade-in">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={voltar}>Voltar para a consulta rápida</Button>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Badge tom="manteiga">{m.categoria}</Badge>
          <FavButton id={m.id} titulo={m.titulo} comTexto />
        </div>
        <h2 className="serif mt-4 text-[28px] leading-tight sm:text-[34px]">{m.titulo}</h2>
        <p className="mt-2 text-grafite-2">{m.resumo}</p>
        {m.ferramenta && (
          <Button className="mt-4" icon={<FlaskConical className="size-4" />} onClick={() => navigate(m.ferramenta!.view, m.ferramenta!.param)}>{m.ferramenta.rotulo}</Button>
        )}
        <div className="mt-6 space-y-7">
          {m.blocos.map(b => (
            <section key={b.titulo}>
              <h3 className="text-[17px] font-semibold">{b.titulo}</h3>
              {b.texto?.map(t => <p key={t} className="mt-2 text-[15px] leading-relaxed">{t}</p>)}
              {b.tabela && <p className="mt-2 text-[12px] text-grafite-2 sm:hidden">Deslize a tabela para o lado para ver todas as colunas.</p>}
              {b.tabela && (
                <div className="mt-3 overflow-x-auto rounded-2xl border border-linha">
                  <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
                    <thead className="bg-creme"><tr>{b.tabela.colunas.map(c => <th key={c} scope="col" className="px-3 py-2.5 font-semibold">{c}</th>)}</tr></thead>
                    <tbody>{b.tabela.linhas.map((l, i) => <tr key={i} className="border-t border-linha align-top">{l.map((c, j) => j === 0 ? <th key={j} scope="row" className="px-3 py-2.5 font-semibold">{c}</th> : <td key={j} className="px-3 py-2.5">{c}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-creme p-5">
          <p className="flex items-center gap-2 font-semibold"><BookMarked className="size-[18px] text-oliva" /> Fontes e referências</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[14px]">{m.fontes.map(f => <li key={f}>{f}</li>)}</ol>
          {m.links && <div className="mt-3 flex flex-wrap gap-2">{m.links.map(l => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-linha bg-white px-3 text-sm font-semibold text-oliva hover:border-oliva/40">{l.titulo} <ExternalLink className="size-3.5" /></a>)}</div>}
          <p className="mt-4 text-[13px] text-grafite-2">Última atualização: {dataBR(m.atualizadoEm)} · Autoria: {AUTORIA_CONSULTA}</p>
          <p className="mt-1 text-[13px] text-grafite-2">Material educativo de consulta. Não substitui diretrizes completas, a avaliação profissional nem a bula de medicamentos.</p>
        </div>
      </Card>
    </article>
  )
}
