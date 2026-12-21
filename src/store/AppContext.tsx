import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePersistentState, uid } from '../lib/storage'
import type { ViewId } from '../data/types'
import { TODAS_AULAS, TRILHAS } from '../data/academy'

export const VIEWS: ViewId[] = ['inicio', 'clinica', 'calculadoras', 'academy', 'carreira', 'studio', 'consultorio', 'eventos', 'biblioteca', 'favoritos', 'perfil']

export interface Perfil {
  nome: string
  email: string
  foto: string
  formacao: string
  etapa: string
  interesses: string[]
}

export interface Notificacao { id: string; titulo: string; texto: string; ts: number; lida: boolean; view?: ViewId; param?: string }
export interface Toast { id: string; msg: string; tipo: 'sucesso' | 'erro' | 'info' }
export interface Recente { id: string; ts: number }

export interface Progresso {
  aulas: string[]
  quizzes: Record<string, { resposta: number; correta: boolean }>
  casos: Record<string, Record<string, number>>
}

interface Ctx {
  view: ViewId
  param?: string
  /** incrementa a cada navegação: remonta a página mesmo se a área for a mesma */
  navKey: number
  navigate: (v: ViewId, param?: string) => void
  clearParam: () => void

  favoritos: string[]
  isFav: (id: string) => boolean
  toggleFav: (id: string, titulo?: string) => void

  recentes: Recente[]
  usos: Record<string, number>
  registrarAcesso: (id: string) => void

  progresso: Progresso
  concluirAula: (id: string, feito?: boolean) => void
  responderQuiz: (qid: string, resposta: number, correta: boolean) => void
  responderCaso: (casoId: string, qid: string, resposta: number) => void
  reiniciarCaso: (casoId: string) => void
  reiniciarQuizzes: (ids: string[]) => void
  progressoTrilha: (trilhaId: string) => { feitas: number; total: number; pct: number }
  progressoGeral: { feitas: number; total: number; pct: number }

  perfil: Perfil
  setPerfil: (p: Perfil) => void

  notificacoes: Notificacao[]
  marcarLida: (id?: string) => void
  notificar: (n: Omit<Notificacao, 'id' | 'ts' | 'lida'>) => void

  toasts: Toast[]
  toast: (msg: string, tipo?: Toast['tipo']) => void
  dismissToast: (id: string) => void
}

const AppCtx = createContext<Ctx | null>(null)

export const PERFIL_PADRAO: Perfil = {
  nome: 'Nutri',
  email: '',
  foto: '',
  formacao: '',
  etapa: 'Recém-formada',
  interesses: [],
}

const NOTIFS_INICIAIS: Notificacao[] = [
  { id: 'n-eventos', titulo: 'Novo: calendário de eventos', texto: 'Congressos de Nutrição de 2027 com datas, locais e links oficiais.', ts: Date.now(), lida: false, view: 'eventos' },
  { id: 'n-boas-vindas', titulo: 'Bem-vinda à Central Nutri', texto: 'Seus dados ficam salvos neste navegador. Explore as calculadoras e as trilhas.', ts: Date.now(), lida: false, view: 'perfil' },
  { id: 'n-precificacao', titulo: 'Nova ferramenta: precificação', texto: 'Calcule o preço médio da sua consulta em Minha Carreira.', ts: Date.now() - 3600_000, lida: false, view: 'carreira', param: 'precificacao' },
  { id: 'n-casos', titulo: 'Casos clínicos fictícios', texto: 'Três casos para treinar o raciocínio clínico na Nutri Academy.', ts: Date.now() - 86400_000, lida: false, view: 'academy', param: 'casos' },
]

function lerHash(): ViewId {
  const h = location.hash.replace('#', '') as ViewId
  return VIEWS.includes(h) ? h : 'inicio'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ViewId>(lerHash)
  const [param, setParam] = useState<string | undefined>()
  const [navKey, setNavKey] = useState(0)

  useEffect(() => {
    const on = () => { setView(lerHash()); setParam(undefined) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const navigate = useCallback((v: ViewId, p?: string) => {
    setView(v)
    setParam(p)
    setNavKey(k => k + 1)
    if (location.hash !== '#' + v) history.pushState(null, '', '#' + v)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const clearParam = useCallback(() => setParam(undefined), [])

  const [favoritos, setFavoritos] = usePersistentState<string[]>('favoritos', [])
  const [recentes, setRecentes] = usePersistentState<Recente[]>('recentes', [])
  const [usos, setUsos] = usePersistentState<Record<string, number>>('usos', {})
  const [progresso, setProgresso] = usePersistentState<Progresso>('progresso', { aulas: [], quizzes: {}, casos: {} })
  const [perfil, setPerfil] = usePersistentState<Perfil>('perfil', PERFIL_PADRAO)
  const [notificacoes, setNotificacoes] = usePersistentState<Notificacao[]>('notificacoes', NOTIFS_INICIAIS)
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef<Record<string, number>>({})

  const dismissToast = useCallback((id: string) => {
    setToasts(t => t.filter(x => x.id !== id))
    clearTimeout(timers.current[id])
  }, [])
  const toast = useCallback((msg: string, tipo: Toast['tipo'] = 'sucesso') => {
    const id = uid()
    setToasts(t => [...t.slice(-3), { id, msg, tipo }])
    timers.current[id] = window.setTimeout(() => dismissToast(id), 3500)
  }, [dismissToast])

  useEffect(() => {
    const on = () => toast('Não foi possível salvar: o armazenamento do navegador está cheio ou bloqueado.', 'erro')
    addEventListener('cn:storage-error', on)
    return () => removeEventListener('cn:storage-error', on)
  }, [toast])

  const isFav = useCallback((id: string) => favoritos.includes(id), [favoritos])
  const toggleFav = useCallback((id: string, titulo?: string) => {
    const tem = favoritos.includes(id)
    setFavoritos(f => (tem ? f.filter(x => x !== id) : [id, ...f.filter(x => x !== id)]))
    toast(tem ? `Removido dos favoritos${titulo ? `: ${titulo}` : ''}` : `Salvo nos favoritos${titulo ? `: ${titulo}` : ''}`, tem ? 'info' : 'sucesso')
  }, [favoritos, setFavoritos, toast])

  const registrarAcesso = useCallback((id: string) => {
    setRecentes(r => [{ id, ts: Date.now() }, ...r.filter(x => x.id !== id)].slice(0, 20))
    setUsos(u => ({ ...u, [id]: (u[id] ?? 0) + 1 }))
  }, [setRecentes, setUsos])

  const concluirAula = useCallback((id: string, feito = true) => {
    setProgresso(p => ({ ...p, aulas: feito ? Array.from(new Set([...p.aulas, id])) : p.aulas.filter(a => a !== id) }))
  }, [setProgresso])
  const responderQuiz = useCallback((qid: string, resposta: number, correta: boolean) => {
    setProgresso(p => ({ ...p, quizzes: { ...p.quizzes, [qid]: { resposta, correta } } }))
  }, [setProgresso])
  const responderCaso = useCallback((casoId: string, qid: string, resposta: number) => {
    setProgresso(p => ({ ...p, casos: { ...p.casos, [casoId]: { ...(p.casos[casoId] ?? {}), [qid]: resposta } } }))
  }, [setProgresso])
  const reiniciarCaso = useCallback((casoId: string) => {
    setProgresso(p => { const c = { ...p.casos }; delete c[casoId]; return { ...p, casos: c } })
  }, [setProgresso])

  const reiniciarQuizzes = useCallback((ids: string[]) => {
    setProgresso(p => { const q = { ...p.quizzes }; ids.forEach(i => delete q[i]); return { ...p, quizzes: q } })
  }, [setProgresso])

  const progressoTrilha = useCallback((trilhaId: string) => {
    const t = TRILHAS.find(x => x.id === trilhaId)
    if (!t) return { feitas: 0, total: 0, pct: 0 }
    const aulas = t.modulos.flatMap(m => m.aulas.map(a => a.id))
    const qs = t.quiz.map(q => q.id)
    const total = aulas.length + qs.length
    const feitas = aulas.filter(a => progresso.aulas.includes(a)).length + qs.filter(q => progresso.quizzes[q]).length
    return { feitas, total, pct: total ? Math.round((feitas / total) * 100) : 0 }
  }, [progresso])

  const progressoGeral = useMemo(() => {
    const total = TODAS_AULAS.length
    const feitas = TODAS_AULAS.filter(a => progresso.aulas.includes(a.id)).length
    return { feitas, total, pct: total ? Math.round((feitas / total) * 100) : 0 }
  }, [progresso])

  const marcarLida = useCallback((id?: string) => {
    setNotificacoes(ns => ns.map(n => (!id || n.id === id ? { ...n, lida: true } : n)))
  }, [setNotificacoes])
  const notificar = useCallback((n: Omit<Notificacao, 'id' | 'ts' | 'lida'>) => {
    setNotificacoes(ns => [{ ...n, id: uid(), ts: Date.now(), lida: false }, ...ns].slice(0, 30))
  }, [setNotificacoes])

  const value: Ctx = {
    view, param, navKey, navigate, clearParam,
    favoritos, isFav, toggleFav,
    recentes, usos, registrarAcesso,
    progresso, concluirAula, responderQuiz, responderCaso, reiniciarCaso, reiniciarQuizzes, progressoTrilha, progressoGeral,
    perfil, setPerfil,
    notificacoes, marcarLida, notificar,
    toasts, toast, dismissToast,
  }
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp fora do AppProvider')
  return c
}
