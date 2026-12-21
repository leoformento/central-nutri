import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Home, Stethoscope, Calculator, GraduationCap, BriefcaseBusiness, Palette, ClipboardList,
  Library, Heart, UserRound, Bell, CalendarDays, PanelLeftClose, PanelLeftOpen, Search, Menu, X, CheckCircle2, AlertCircle, Info,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState } from '../lib/storage'
import { tempoRelativo } from '../lib/format'
import type { ViewId } from '../data/types'
import { GlobalSearch } from './GlobalSearch'
import { cx, IconButton } from './ui'

export const NAV: { id: ViewId; label: string; icon: typeof Home; grupo: 1 | 2 }[] = [
  { id: 'inicio', label: 'Início', icon: Home, grupo: 1 },
  { id: 'clinica', label: 'Central Clínica', icon: Stethoscope, grupo: 1 },
  { id: 'calculadoras', label: 'Calculadoras', icon: Calculator, grupo: 1 },
  { id: 'academy', label: 'Nutri Academy', icon: GraduationCap, grupo: 1 },
  { id: 'carreira', label: 'Minha Carreira', icon: BriefcaseBusiness, grupo: 1 },
  { id: 'studio', label: 'Studio Criativo', icon: Palette, grupo: 1 },
  { id: 'consultorio', label: 'Meu Consultório', icon: ClipboardList, grupo: 1 },
  { id: 'eventos', label: 'Eventos', icon: CalendarDays, grupo: 1 },
  { id: 'biblioteca', label: 'Biblioteca', icon: Library, grupo: 2 },
  { id: 'favoritos', label: 'Favoritos', icon: Heart, grupo: 2 },
  { id: 'perfil', label: 'Meu Perfil', icon: UserRound, grupo: 2 },
]

export function Logo({ compacto, className }: { compacto?: boolean; className?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-oliva text-creme">
        <svg viewBox="0 0 32 32" className="size-6" aria-hidden fill="currentColor"><path d="M16 26c-6-2.4-8.4-7.2-7.2-14.4 6 0 9.6 3.6 9.6 9.6 0-6 2.4-9.6 7.2-10.8 0 7.2-3.6 13.2-9.6 15.6z" /></svg>
      </span>
      {!compacto && (
        <span className={cx('leading-none', className)}>
          <span className="serif block whitespace-nowrap text-[19px] font-medium text-grafite sm:text-[21px]">Central Nutri</span>
        </span>
      )}
    </span>
  )
}

export function Avatar({ tamanho = 40 }: { tamanho?: number }) {
  const { perfil } = useApp()
  const ini = (perfil.nome || 'N').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase()
  return perfil.foto ? (
    <img src={perfil.foto} alt="" className="shrink-0 rounded-full object-cover" style={{ width: tamanho, height: tamanho }} />
  ) : (
    <span className="serif flex shrink-0 items-center justify-center rounded-full bg-rosa text-[#8a4a3f]" style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.4 }}>{ini}</span>
  )
}

function Sidebar({ recolhido, setRecolhido }: { recolhido: boolean; setRecolhido: (v: boolean) => void }) {
  const { view, navigate, favoritos } = useApp()
  return (
    <aside className={cx('fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-linha bg-[#fbf8f2] transition-[width] duration-200 lg:flex', recolhido ? 'w-[84px]' : 'w-[264px]')}>
      <div className={cx('flex h-[76px] items-center', recolhido ? 'justify-center' : 'px-6')}>
        <button type="button" onClick={() => navigate('inicio')} className="cursor-pointer" aria-label="Ir para o início"><Logo compacto={recolhido} /></button>
      </div>
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 pb-4" aria-label="Navegação principal">
        {[1, 2].map(g => (
          <ul key={g} className={cx('flex flex-col gap-1', g === 2 && 'mt-4 border-t border-linha pt-4')}>
            {NAV.filter(n => n.grupo === g).map(n => {
              const ativo = view === n.id
              const Icon = n.icon
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => navigate(n.id)}
                    aria-current={ativo ? 'page' : undefined}
                    title={recolhido ? n.label : undefined}
                    className={cx('group flex min-h-11 w-full items-center gap-3 rounded-2xl text-[15px] font-semibold transition cursor-pointer', recolhido ? 'justify-center px-0' : 'px-3.5', ativo ? 'bg-oliva text-creme shadow-sm' : 'text-grafite-2 hover:bg-salvia/70 hover:text-grafite')}
                  >
                    <Icon className="size-[19px] shrink-0" strokeWidth={1.8} />
                    {!recolhido && <span className="flex-1 truncate text-left">{n.label}</span>}
                    {!recolhido && n.id === 'favoritos' && favoritos.length > 0 && (
                      <span className={cx('num rounded-full px-2 text-xs', ativo ? 'bg-creme/20' : 'bg-rosa text-[#8a4a3f]')}>{favoritos.length}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
      </nav>
      <div className="border-t border-linha p-3">
        <button type="button" onClick={() => setRecolhido(!recolhido)} className={cx('flex min-h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold text-grafite-2 transition hover:bg-salvia/70 cursor-pointer', recolhido && 'justify-center px-0')} aria-label={recolhido ? 'Expandir menu' : 'Recolher menu'}>
          {recolhido ? <PanelLeftOpen className="size-[19px]" /> : <><PanelLeftClose className="size-[19px]" /> Recolher menu</>}
        </button>
      </div>
    </aside>
  )
}

function Notificacoes() {
  const { notificacoes, marcarLida, navigate } = useApp()
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const naoLidas = notificacoes.filter(n => !n.lida).length
  useEffect(() => {
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAberto(false) }
    addEventListener('mousedown', on)
    return () => removeEventListener('mousedown', on)
  }, [])
  return (
    <div ref={ref} className="relative">
      <IconButton label={`Notificações${naoLidas ? ` (${naoLidas} não lidas)` : ''}`} onClick={() => setAberto(a => !a)} aria-expanded={aberto}>
        <Bell className="size-5" strokeWidth={1.8} />
        {naoLidas > 0 && <span className="num absolute right-1.5 top-1.5 flex size-[18px] items-center justify-center rounded-full bg-rosa-escuro text-[10px] font-bold text-white">{naoLidas}</span>}
      </IconButton>
      {aberto && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(92vw,360px)] rounded-3xl border border-linha bg-white p-2 shadow-xl toast-in">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="serif text-lg">Notificações</p>
            {naoLidas > 0 && <button type="button" className="text-sm font-semibold text-oliva hover:underline cursor-pointer" onClick={() => marcarLida()}>Marcar todas como lidas</button>}
          </div>
          <ul className="max-h-[60vh] overflow-y-auto scrollbar-thin">
            {notificacoes.length === 0 && <li className="px-3 py-6 text-center text-grafite-2">Nenhuma notificação.</li>}
            {notificacoes.map(n => (
              <li key={n.id}>
                <button type="button" onClick={() => { marcarLida(n.id); setAberto(false); if (n.view) navigate(n.view, n.param) }} className="flex w-full gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-creme cursor-pointer">
                  <span className={cx('mt-2 size-2 shrink-0 rounded-full', n.lida ? 'bg-transparent' : 'bg-rosa-escuro')} />
                  <span className="min-w-0">
                    <span className="block font-semibold">{n.titulo}</span>
                    <span className="block text-[14px] text-grafite-2">{n.texto}</span>
                    <span className="mt-0.5 block text-xs text-grafite-2/80">{tempoRelativo(n.ts)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function Topbar({ abrirMenu }: { abrirMenu: () => void }) {
  const { navigate, favoritos, perfil } = useApp()
  const [buscaMobile, setBuscaMobile] = useState(false)
  return (
    <header className="sticky top-0 z-20 border-b border-linha/70 bg-creme/85 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center gap-2 px-4 sm:px-6 lg:h-[76px] lg:px-8">
        <IconButton label="Abrir menu" className="lg:hidden" onClick={abrirMenu}><Menu className="size-5" /></IconButton>
        <button type="button" onClick={() => navigate('inicio')} className="lg:hidden cursor-pointer" aria-label="Ir para o início"><Logo className="max-[430px]:hidden" /></button>
        <div className="hidden flex-1 md:block md:max-w-xl"><GlobalSearch /></div>
        <div className="ml-auto flex items-center gap-1">
          <IconButton label="Buscar" className="md:hidden" onClick={() => setBuscaMobile(true)}><Search className="size-5" /></IconButton>
          <Notificacoes />
          <IconButton label={`Favoritos (${favoritos.length})`} onClick={() => navigate('favoritos')} className="relative hidden sm:inline-flex">
            <Heart className="size-5" strokeWidth={1.8} />
          </IconButton>
          <button type="button" onClick={() => navigate('perfil')} className="ml-1 flex items-center gap-2 rounded-full p-1 pr-1 transition hover:bg-salvia/60 cursor-pointer sm:pr-3" aria-label="Meu perfil">
            <Avatar tamanho={36} />
            <span className="hidden max-w-[120px] truncate text-sm font-semibold sm:block">{perfil.nome || 'Meu perfil'}</span>
          </button>
        </div>
      </div>
      {buscaMobile && (
        <div className="fixed inset-0 z-50 bg-creme p-4 md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex-1"><GlobalSearch autoFocus onFechar={() => setBuscaMobile(false)} /></div>
            <IconButton label="Fechar busca" onClick={() => setBuscaMobile(false)}><X className="size-5" /></IconButton>
          </div>
        </div>
      )}
    </header>
  )
}

function MenuMobile({ aberto, fechar }: { aberto: boolean; fechar: () => void }) {
  const { view, navigate } = useApp()
  useEffect(() => {
    if (!aberto) return
    const on = (e: KeyboardEvent) => e.key === 'Escape' && fechar()
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [aberto, fechar])
  if (!aberto) return null
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-grafite/30" onClick={fechar} />
      <nav className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col bg-[#fbf8f2] p-4 shadow-2xl fade-in">
        <div className="mb-4 flex items-center justify-between"><Logo /><IconButton label="Fechar menu" onClick={fechar}><X className="size-5" /></IconButton></div>
        <ul className="flex flex-col gap-1 overflow-y-auto">
          {NAV.map(n => {
            const Icon = n.icon
            return (
              <li key={n.id}>
                <button type="button" onClick={() => { navigate(n.id); fechar() }} aria-current={view === n.id ? 'page' : undefined} className={cx('flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-[16px] font-semibold cursor-pointer', view === n.id ? 'bg-oliva text-creme' : 'text-grafite-2 hover:bg-salvia/70')}>
                  <Icon className="size-5" strokeWidth={1.8} /> {n.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

function BottomNav({ abrirMenu }: { abrirMenu: () => void }) {
  const { view, navigate } = useApp()
  const itens = NAV.filter(n => ['inicio', 'clinica', 'calculadoras', 'academy'].includes(n.id))
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-white/95 backdrop-blur lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label="Navegação rápida">
      <ul className="grid grid-cols-5">
        {itens.map(n => {
          const Icon = n.icon
          const ativo = view === n.id
          return (
            <li key={n.id}>
              <button type="button" onClick={() => navigate(n.id)} aria-current={ativo ? 'page' : undefined} className={cx('flex min-h-[60px] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer', ativo ? 'text-oliva' : 'text-grafite-2')}>
                <span className={cx('flex h-7 w-12 items-center justify-center rounded-full transition', ativo && 'bg-salvia')}><Icon className="size-5" strokeWidth={1.8} /></span>
                {n.label.replace('Central ', '').replace('Nutri ', '')}
              </button>
            </li>
          )
        })}
        <li>
          <button type="button" onClick={abrirMenu} className="flex min-h-[60px] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-grafite-2 cursor-pointer">
            <span className="flex h-7 w-12 items-center justify-center"><Menu className="size-5" /></span>
            Mais
          </button>
        </li>
      </ul>
    </nav>
  )
}

function Toasts() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:pr-8" aria-live="polite">
      {toasts.map(t => {
        const Icon = t.tipo === 'erro' ? AlertCircle : t.tipo === 'info' ? Info : CheckCircle2
        return (
          <div key={t.id} role={t.tipo === 'erro' ? 'alert' : 'status'} className={cx('toast-in pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl px-4 py-3 text-[15px] shadow-lg', t.tipo === 'erro' ? 'bg-[#8a4a3f] text-white' : 'bg-grafite text-creme')}>
            <Icon className="mt-0.5 size-[18px] shrink-0" />
            <span className="flex-1">{t.msg}</span>
            <button type="button" aria-label="Fechar aviso" onClick={() => dismissToast(t.id)} className="opacity-70 hover:opacity-100 cursor-pointer"><X className="size-4" /></button>
          </div>
        )
      })}
    </div>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const [recolhido, setRecolhido] = usePersistentState('menuRecolhido', false)
  const [menu, setMenu] = useState(false)
  return (
    <div className="min-h-dvh">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-oliva focus:px-4 focus:py-2 focus:text-creme">Pular para o conteúdo</a>
      <Sidebar recolhido={recolhido} setRecolhido={setRecolhido} />
      <div className={cx('transition-[padding] duration-200', recolhido ? 'lg:pl-[84px]' : 'lg:pl-[264px]')}>
        <Topbar abrirMenu={() => setMenu(true)} />
        <main id="conteudo" className="mx-auto max-w-[1240px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">{children}</main>
      </div>
      <MenuMobile aberto={menu} fechar={() => setMenu(false)} />
      <BottomNav abrirMenu={() => setMenu(true)} />
      <Toasts />
    </div>
  )
}
