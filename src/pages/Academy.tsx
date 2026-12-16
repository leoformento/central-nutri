import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, CheckCircle2, Circle, Clock, GraduationCap, ListChecks, Stethoscope, XCircle, RotateCcw, FileText, ChevronRight, ClipboardList } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { TRILHAS, TODAS_AULAS, TODAS_QUESTOES } from '../data/academy'
import { CASOS } from '../data/casos'
import type { Caso, Questao, Trilha } from '../data/types'
import { Aviso, Badge, Button, Card, cx, FavButton, PageHeader, ProgressBar, Tabs } from '../components/ui'

type Aba = 'trilhas' | 'quizzes' | 'casos'
type Abertura = { tipo: 'trilha'; id: string } | { tipo: 'aula'; id: string } | { tipo: 'caso'; id: string } | null

const TOM_BG = { oliva: 'bg-salvia', rosa: 'bg-rosa-2', manteiga: 'bg-manteiga-2', salvia: 'bg-[#eef1e4]' }

export default function Academy() {
  const { param, clearParam, registrarAcesso } = useApp()
  const [aba, setAba] = useState<Aba>('trilhas')
  const [ab, setAb] = useState<Abertura>(null)

  useEffect(() => {
    if (!param) return
    if (param === 'casos') { setAba('casos'); setAb(null) }
    else if (param === 'quizzes') { setAba('quizzes'); setAb(null) }
    else if (param.startsWith('tr-')) setAb({ tipo: 'trilha', id: param.slice(3) })
    else if (param.startsWith('au-')) setAb({ tipo: 'aula', id: param.slice(3) })
    else if (CASOS.some(c => c.id === param)) { setAba('casos'); setAb({ tipo: 'caso', id: param }) }
    clearParam()
  }, [param, clearParam])

  const abrir = (a: NonNullable<Abertura>) => {
    setAb(a)
    registrarAcesso(a.tipo === 'trilha' ? 'tr-' + a.id : a.tipo === 'aula' ? 'au-' + a.id : a.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      <PageHeader titulo="Nutri Academy" subtitulo="Trilhas de aprendizagem, quizzes com feedback e casos clínicos fictícios para treinar o raciocínio." icon={<GraduationCap className="size-6" />} tom="rosa" />
      {ab?.tipo === 'trilha' ? <DetalheTrilha t={TRILHAS.find(t => t.id === ab.id)!} abrir={abrir} voltar={() => setAb(null)} />
        : ab?.tipo === 'aula' ? <DetalheAula id={ab.id} abrir={abrir} />
        : ab?.tipo === 'caso' ? <DetalheCaso c={CASOS.find(c => c.id === ab.id)!} voltar={() => setAb(null)} />
        : (
          <>
            <Tabs<Aba> ativo={aba} onChange={setAba} tabs={[{ id: 'trilhas', label: 'Trilhas', icon: <BookOpen className="size-4" /> }, { id: 'quizzes', label: 'Quizzes', icon: <ListChecks className="size-4" /> }, { id: 'casos', label: 'Casos clínicos', icon: <Stethoscope className="size-4" /> }]} />
            {aba === 'trilhas' && <ListaTrilhas abrir={abrir} />}
            {aba === 'quizzes' && <BancoQuizzes />}
            {aba === 'casos' && <ListaCasos abrir={abrir} />}
          </>
        )}
    </div>
  )
}

function ListaTrilhas({ abrir }: { abrir: (a: NonNullable<Abertura>) => void }) {
  const { progressoTrilha } = useApp()
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {TRILHAS.map(t => {
        const p = progressoTrilha(t.id)
        const aulas = t.modulos.reduce((s, m) => s + m.aulas.length, 0)
        const min = t.modulos.flatMap(m => m.aulas).reduce((s, a) => s + a.duracao, 0)
        return (
          <Card key={t.id} className={cx('group flex flex-col overflow-hidden transition hover:shadow-md')}>
            <div className={cx('relative px-5 pb-4 pt-5', TOM_BG[t.tom])}>
              <div className="flex items-start justify-between gap-2">
                <Badge tom={p.pct === 100 ? 'oliva' : 'cinza'}>{p.pct === 100 ? 'Concluída' : p.feitas > 0 ? 'Em andamento' : 'Não iniciada'}</Badge>
                <FavButton id={'tr-' + t.id} titulo={t.titulo} className="-mr-2 -mt-2" />
              </div>
              <button type="button" onClick={() => abrir({ tipo: 'trilha', id: t.id })} className="mt-3 block text-left cursor-pointer">
                <h3 className="text-[22px] leading-snug group-hover:text-oliva">{t.titulo}</h3>
              </button>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="flex-1 text-[15px] text-grafite-2">{t.descricao}</p>
              <p className="mt-3 text-[13px] text-grafite-2">{t.modulos.length} módulo{t.modulos.length > 1 && 's'} · {aulas} aulas · {t.quiz.length} questões · {min} min</p>
              <div className="mt-3 flex items-center gap-3"><ProgressBar pct={p.pct} className="flex-1" tom={t.tom === 'rosa' ? 'rosa' : 'oliva'} /><span className="num text-sm font-semibold">{p.pct}%</span></div>
              <Button tamanho="sm" variante={p.feitas ? 'primario' : 'secundario'} className="mt-4 self-start" onClick={() => abrir({ tipo: 'trilha', id: t.id })}>{p.feitas ? 'Continuar' : 'Começar trilha'}</Button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function DetalheTrilha({ t, abrir, voltar }: { t: Trilha; abrir: (a: NonNullable<Abertura>) => void; voltar: () => void }) {
  const { progresso, concluirAula, progressoTrilha } = useApp()
  const p = progressoTrilha(t.id)
  return (
    <div className="fade-in space-y-6">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={voltar}>Todas as trilhas</Button>
      <Card className={cx('p-6 sm:p-8', TOM_BG[t.tom])}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-grafite-2">Trilha · {t.publico}</p>
            <h2 className="mt-1 text-[34px] leading-[1.08]">{t.titulo}</h2>
            <p className="mt-2 text-grafite-2">{t.descricao}</p>
          </div>
          <FavButton id={'tr-' + t.id} titulo={t.titulo} comTexto />
        </div>
        <div className="mt-6 flex max-w-md items-center gap-3"><ProgressBar pct={p.pct} className="flex-1 bg-white/70" /><span className="num font-semibold">{p.pct}%</span></div>
        <p className="mt-1 text-sm text-grafite-2">{p.feitas} de {p.total} atividades (aulas e questões)</p>
      </Card>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {t.modulos.map((m, i) => (
            <Card key={m.id} className="p-5">
              <p className="text-sm font-semibold text-oliva">Módulo {i + 1}</p>
              <h3 className="text-[22px]">{m.titulo}</h3>
              <ul className="mt-3 divide-y divide-linha">
                {m.aulas.map(a => {
                  const feito = progresso.aulas.includes(a.id)
                  return (
                    <li key={a.id} className="flex items-center gap-2 py-2">
                      <button type="button" aria-label={feito ? `Desmarcar ${a.titulo}` : `Marcar ${a.titulo} como concluída`} aria-pressed={feito} onClick={() => concluirAula(a.id, !feito)} className="rounded-full p-2 text-oliva hover:bg-salvia cursor-pointer">
                        {feito ? <CheckCircle2 className="size-[22px] fill-oliva text-white" /> : <Circle className="size-[22px] text-grafite-2/50" />}
                      </button>
                      <button type="button" onClick={() => abrir({ tipo: 'aula', id: a.id })} className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-creme cursor-pointer">
                        <span className="min-w-0 flex-1"><span className={cx('block font-semibold', feito && 'text-grafite-2')}>{a.titulo}</span><span className="block truncate text-[13px] text-grafite-2">{a.resumo}</span></span>
                        <span className="flex shrink-0 items-center gap-1 text-[13px] text-grafite-2"><Clock className="size-3.5" />{a.duracao} min</span>
                        <ChevronRight className="size-4 shrink-0 text-grafite-2" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Card>
          ))}
          <MateriaisTrilha t={t} />
        </div>
        <div>
          <Card className="p-5 lg:sticky lg:top-24">
            <p className="text-sm font-semibold text-oliva">Quiz da trilha</p>
            <h3 className="text-[22px]">Teste seus conhecimentos</h3>
            <div className="mt-4 space-y-5">{t.quiz.map((q, i) => <Quiz key={q.id} q={q} n={i + 1} />)}</div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function MateriaisTrilha({ t }: { t: Trilha }) {
  const mats = t.modulos.flatMap(m => m.aulas.flatMap(a => a.materiais ?? []))
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-oliva">Materiais complementares</p>
      {mats.length ? (
        <ul className="mt-2 space-y-1.5 text-[15px]">{mats.map(m => <li key={m} className="flex gap-2"><FileText className="mt-0.5 size-4 shrink-0 text-grafite-2" />{m}</li>)}</ul>
      ) : <p className="mt-2 text-[15px] text-grafite-2">Os resumos de cada aula funcionam como material de revisão. Materiais em PDF serão adicionados quando houver armazenamento de arquivos (integração futura).</p>}
    </Card>
  )
}

function DetalheAula({ id, abrir }: { id: string; abrir: (a: NonNullable<Abertura>) => void }) {
  const { progresso, concluirAula, toast } = useApp()
  const a = TODAS_AULAS.find(x => x.id === id)
  if (!a) return null
  const t = TRILHAS.find(x => x.id === a.trilhaId)!
  const lista = t.modulos.flatMap(m => m.aulas)
  const idx = lista.findIndex(x => x.id === id)
  const prox = lista[idx + 1]
  const feito = progresso.aulas.includes(id)
  return (
    <div className="fade-in space-y-6">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={() => abrir({ tipo: 'trilha', id: t.id })}>{t.titulo}</Button>
      <Card className="p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-sm font-semibold text-grafite-2">{a.modulo} · Aula {idx + 1} de {lista.length} · {a.duracao} min</p>
          <FavButton id={'au-' + a.id} titulo={a.titulo} comTexto />
        </div>
        <h2 className="mt-3 max-w-3xl text-[32px] leading-[1.1] sm:text-[38px]">{a.titulo}</h2>
        <div className="mt-5 max-w-[70ch] rounded-2xl bg-manteiga-2 px-5 py-4"><p className="text-sm font-semibold text-[#6b5617]">Resumo</p><p className="mt-1">{a.resumo}</p></div>
        <div className="prose-cn mt-6 max-w-[70ch] text-[16.5px]">{a.conteudo.map((p, i) => <p key={i}>{p}</p>)}</div>
        {a.materiais && <div className="mt-4 max-w-[70ch]"><p className="text-sm font-semibold text-oliva">Materiais complementares</p><ul className="mt-1 list-disc pl-5 text-[15px] text-grafite-2">{a.materiais.map(m => <li key={m}>{m}</li>)}</ul></div>}
        <p className="mt-6 text-[13px] text-grafite-2">Conteúdo educativo em rascunho · revisão técnica pendente.</p>
        <div className="mt-6 flex flex-wrap gap-2 border-t border-linha pt-6">
          <Button variante={feito ? 'secundario' : 'primario'} icon={<CheckCircle2 className="size-4" />} onClick={() => { concluirAula(a.id, !feito); toast(feito ? 'Aula marcada como não concluída.' : 'Aula concluída! Progresso atualizado.', feito ? 'info' : 'sucesso') }}>
            {feito ? 'Concluída — desmarcar' : 'Marcar como concluída'}
          </Button>
          {prox ? <Button variante="secundario" onClick={() => { if (!feito) concluirAula(a.id, true); abrir({ tipo: 'aula', id: prox.id }) }}>Próxima aula <ChevronRight className="size-4" /></Button>
            : <Button variante="secundario" onClick={() => abrir({ tipo: 'trilha', id: t.id })}>Ir para o quiz da trilha</Button>}
        </div>
      </Card>
    </div>
  )
}

export function Quiz({ q, n, modo = 'progresso', resposta, onResponder }: { q: Questao; n: number; modo?: 'progresso' | 'livre'; resposta?: number; onResponder?: (i: number) => void }) {
  const { progresso, responderQuiz } = useApp()
  const salva = modo === 'progresso' ? progresso.quizzes[q.id]?.resposta : resposta
  const [sel, setSel] = useState<number | null>(null)
  const respondida = salva !== undefined
  const escolha = respondida ? salva : sel
  const confirmar = () => {
    if (sel === null) return
    if (modo === 'progresso') responderQuiz(q.id, sel, sel === q.correta)
    onResponder?.(sel)
  }
  return (
    <fieldset className="rounded-2xl border border-linha p-4">
      <legend className="px-1 text-sm font-semibold text-grafite-2">Questão {n}</legend>
      <p className="font-semibold leading-snug">{q.enunciado}</p>
      <div className="mt-3 space-y-2">
        {q.opcoes.map((o, i) => {
          const certa = respondida && i === q.correta
          const errada = respondida && i === escolha && i !== q.correta
          return (
            <label key={i} className={cx('flex min-h-11 items-start gap-3 rounded-xl border px-3 py-2.5 text-[15px] transition', respondida ? 'cursor-default' : 'cursor-pointer hover:border-oliva-claro', certa ? 'border-oliva bg-salvia' : errada ? 'border-rosa-escuro/50 bg-rosa-2' : escolha === i ? 'border-oliva bg-salvia/40' : 'border-linha bg-white')}>
              <input type="radio" name={q.id + n} className="mt-1 accent-[#5f6b3a]" disabled={respondida} checked={escolha === i} onChange={() => setSel(i)} />
              <span className="flex-1">{o}</span>
              {certa && <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-oliva" />}
              {errada && <XCircle className="mt-0.5 size-5 shrink-0 text-rosa-escuro" />}
            </label>
          )
        })}
      </div>
      {!respondida ? (
        <Button tamanho="sm" className="mt-3" disabled={sel === null} onClick={confirmar}>Responder</Button>
      ) : (
        <div className={cx('mt-3 rounded-xl px-4 py-3 text-[14.5px] fade-in', escolha === q.correta ? 'bg-salvia/70' : 'bg-rosa-2')}>
          <p className="font-bold">{escolha === q.correta ? 'Resposta correta!' : 'Resposta incorreta.'}</p>
          {escolha !== q.correta && <p className="mt-1"><strong>Resposta adequada:</strong> {q.opcoes[q.correta]}</p>}
          <p className="mt-1"><strong>Explicação:</strong> {q.explicacao}</p>
          {q.justificativa && <p className="mt-1"><strong>Justificativa:</strong> {q.justificativa}</p>}
          {q.referencia && <p className="mt-1 text-[13px] text-grafite-2">Referência: {q.referencia}</p>}
        </div>
      )}
    </fieldset>
  )
}

function BancoQuizzes() {
  const { progresso, reiniciarQuizzes } = useApp()
  const [trilha, setTrilha] = useState('')
  const lista = TODAS_QUESTOES.filter(q => !trilha || q.trilhaId === trilha)
  const resp = lista.filter(q => progresso.quizzes[q.id])
  const acertos = resp.filter(q => progresso.quizzes[q.id].correta).length
  const [chave, setChave] = useState(0)
  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center gap-4 p-5">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm font-semibold">Filtrar por trilha
          <select className="field font-normal" value={trilha} onChange={e => setTrilha(e.target.value)}><option value="">Todas as trilhas</option>{TRILHAS.map(t => <option key={t.id} value={t.id}>{t.titulo}</option>)}</select>
        </label>
        <div className="flex gap-6">
          <div><p className="text-xs text-grafite-2">Respondidas</p><p className="num text-2xl font-semibold">{resp.length}/{lista.length}</p></div>
          <div><p className="text-xs text-grafite-2">Acertos</p><p className="num text-2xl font-semibold text-oliva">{resp.length ? Math.round((acertos / resp.length) * 100) : 0}%</p></div>
        </div>
        {resp.length > 0 && <Button variante="secundario" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { reiniciarQuizzes(resp.map(q => q.id)); setChave(k => k + 1) }}>Refazer</Button>}
      </Card>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{lista.map((q, i) => <Quiz key={q.id + chave} q={q} n={i + 1} />)}</div>
    </div>
  )
}

function ListaCasos({ abrir }: { abrir: (a: NonNullable<Abertura>) => void }) {
  const { progresso } = useApp()
  return (
    <div className="space-y-4">
      <Aviso tom="rosa" titulo="Casos 100% fictícios">Criados exclusivamente para fins educacionais. Não representam pacientes reais, não constituem diagnóstico e não geram prescrição.</Aviso>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CASOS.map(c => {
          const r = progresso.casos[c.id] ?? {}
          const feitas = Object.keys(r).length
          return (
            <Card key={c.id} className="group flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-2"><Badge tom={c.nivel === 'Iniciante' ? 'salvia' : c.nivel === 'Intermediário' ? 'manteiga' : 'rosa'}>{c.nivel}</Badge><FavButton id={c.id} titulo={c.titulo} className="-mr-2 -mt-2" /></div>
              <button type="button" onClick={() => abrir({ tipo: 'caso', id: c.id })} className="mt-3 flex-1 text-left cursor-pointer">
                <p className="text-[13px] font-semibold text-oliva">{c.area}</p>
                <h3 className="mt-1 text-[21px] leading-snug group-hover:text-oliva">{c.titulo}</h3>
                <p className="mt-2 text-[14.5px] text-grafite-2">{c.identificacao} · {c.idade}</p>
              </button>
              <div className="mt-4 flex items-center gap-3"><ProgressBar pct={(feitas / c.perguntas.length) * 100} className="flex-1" /><span className="num text-sm">{feitas}/{c.perguntas.length}</span></div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function DetalheCaso({ c, voltar }: { c: Caso; voltar: () => void }) {
  const { progresso, responderCaso, reiniciarCaso, toast } = useApp()
  const r = progresso.casos[c.id] ?? {}
  const feitas = Object.keys(r).length
  const acertos = c.perguntas.filter(q => r[q.id] === q.correta).length
  const [chave, setChave] = useState(0)
  const Bloco = ({ t, children, icon }: { t: string; children: React.ReactNode; icon?: React.ReactNode }) => (
    <div className="rounded-2xl bg-creme p-4"><p className="flex items-center gap-2 text-sm font-semibold text-oliva">{icon}{t}</p><div className="mt-1.5 text-[15px]">{children}</div></div>
  )
  return (
    <div className="fade-in space-y-6">
      <Button variante="fantasma" tamanho="sm" icon={<ArrowLeft className="size-4" />} onClick={voltar}>Todos os casos</Button>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="space-y-4 p-6 lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-start justify-between gap-2">
            <div><Badge tom="rosa">Caso fictício · {c.nivel}</Badge><h2 className="mt-3 text-[28px] leading-tight">{c.titulo}</h2></div>
            <FavButton id={c.id} titulo={c.titulo} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Bloco t="Identificação">{c.identificacao}</Bloco>
            <Bloco t="Idade">{c.idade}</Bloco>
          </div>
          <Bloco t="Histórico">{c.historico}</Bloco>
          <Bloco t="Anamnese" icon={<ClipboardList className="size-4" />}><ul className="list-disc space-y-0.5 pl-5">{c.anamnese.map(x => <li key={x}>{x}</li>)}</ul></Bloco>
          <Bloco t="Informações alimentares"><ul className="list-disc space-y-0.5 pl-5">{c.alimentar.map(x => <li key={x}>{x}</li>)}</ul></Bloco>
          <Bloco t="Exames simulados">
            <ul className="divide-y divide-linha">{c.exames.map(e => <li key={e.nome} className="py-1.5"><strong>{e.nome}:</strong> <span className="text-grafite-2">{e.resultado}</span></li>)}</ul>
          </Bloco>
          <Bloco t="Objetivo do caso">{c.objetivo}</Bloco>
        </Card>
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div><p className="text-sm font-semibold text-oliva">Raciocínio clínico</p><p className="num text-grafite-2">{feitas}/{c.perguntas.length} respondidas · {acertos} acerto{acertos !== 1 && 's'}</p></div>
            {feitas > 0 && <Button variante="secundario" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => { reiniciarCaso(c.id); setChave(k => k + 1); toast('Caso reiniciado.', 'info') }}>Refazer caso</Button>}
          </Card>
          {c.perguntas.map((q, i) => <Quiz key={q.id + chave} q={q} n={i + 1} modo="livre" resposta={r[q.id]} onResponder={x => responderCaso(c.id, q.id, x)} />)}
          {feitas === c.perguntas.length && (
            <Aviso tom="salvia" titulo="Caso concluído">Você acertou {acertos} de {c.perguntas.length}. Revise as justificativas: no raciocínio clínico, mais importante que acertar é saber por que outras hipóteses foram descartadas.</Aviso>
          )}
          <Aviso tom="manteiga" titulo="Limitações do caso">{c.limitacoes}</Aviso>
        </div>
      </div>
    </div>
  )
}
