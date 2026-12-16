import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Heart, X, Info, Copy, Check, AlertTriangle } from 'lucide-react'
import { useApp } from '../store/AppContext'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Variante = 'primario' | 'secundario' | 'fantasma' | 'perigo' | 'suave'
export function Button({ variante = 'primario', tamanho = 'md', className, icon, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; tamanho?: 'sm' | 'md'; icon?: ReactNode }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[.98] cursor-pointer select-none'
  const tam = tamanho === 'sm' ? 'min-h-9 px-3.5 text-sm' : 'min-h-11 px-5 text-[15px]'
  const v: Record<Variante, string> = {
    primario: 'bg-oliva text-creme hover:bg-oliva-escuro shadow-sm hover:shadow',
    secundario: 'bg-white text-grafite border border-linha hover:border-oliva-claro hover:bg-salvia/40',
    fantasma: 'text-grafite-2 hover:bg-salvia/60 hover:text-grafite',
    perigo: 'bg-white text-rosa-escuro border border-rosa hover:bg-rosa-2',
    suave: 'bg-salvia text-oliva-escuro hover:bg-salvia-2',
  }
  return (
    <button type="button" className={cx(base, tam, v[variante], className)} {...rest}>
      {icon}
      {children}
    </button>
  )
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx('inline-flex size-11 items-center justify-center rounded-full text-grafite-2 transition hover:bg-salvia/70 hover:text-grafite cursor-pointer', className)} {...rest}>
      {children}
    </button>
  )
}

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('card', className)} {...rest}>{children}</div>
}

export function Badge({ children, tom = 'salvia', className }: { children: ReactNode; tom?: 'salvia' | 'rosa' | 'manteiga' | 'oliva' | 'cinza'; className?: string }) {
  const t = {
    salvia: 'bg-salvia text-oliva-escuro',
    rosa: 'bg-rosa text-[#8a4a3f]',
    manteiga: 'bg-manteiga text-[#6b5617]',
    oliva: 'bg-oliva text-creme',
    cinza: 'bg-creme-2 text-grafite-2',
  }[tom]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', t, className)}>{children}</span>
}

export function FavButton({ id, titulo, className, comTexto }: { id: string; titulo?: string; className?: string; comTexto?: boolean }) {
  const { isFav, toggleFav } = useApp()
  const fav = isFav(id)
  const label = fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'
  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={label}
      title={label}
      onClick={e => { e.stopPropagation(); toggleFav(id, titulo) }}
      className={cx('inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full transition cursor-pointer', comTexto ? 'px-3 text-sm font-semibold border border-linha bg-white hover:border-rosa-escuro/40' : '', fav ? 'text-rosa-escuro' : 'text-grafite-2 hover:text-rosa-escuro hover:bg-rosa-2', className)}
    >
      <Heart className={cx('size-[18px] transition-transform', fav && 'fill-current scale-110')} />
      {comTexto && (fav ? 'Salvo' : 'Favoritar')}
    </button>
  )
}

export function PageHeader({ titulo, subtitulo, icon, tom = 'salvia', children }: { titulo: string; subtitulo?: string; icon?: ReactNode; tom?: 'salvia' | 'rosa' | 'manteiga' | 'oliva'; children?: ReactNode }) {
  const bg = { salvia: 'bg-salvia', rosa: 'bg-rosa-2', manteiga: 'bg-manteiga-2', oliva: 'bg-oliva text-creme' }[tom]
  return (
    <header className={cx('relative overflow-hidden rounded-[28px] px-6 py-7 sm:px-9 sm:py-9 fade-in', bg)}>
      <Folha className="pointer-events-none absolute -right-6 -bottom-10 h-48 w-48 opacity-[.13]" />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          {icon && <div className={cx('mb-3 inline-flex size-11 items-center justify-center rounded-2xl', tom === 'oliva' ? 'bg-creme/15' : 'bg-white/70 text-oliva')}>{icon}</div>}
          <h1 className="text-[32px] leading-[1.05] font-medium sm:text-[42px]">{titulo}</h1>
          {subtitulo && <p className={cx('mt-2 text-[16px]', tom === 'oliva' ? 'text-creme/85' : 'text-grafite-2')}>{subtitulo}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

export function Folha({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden fill="currentColor">
      <path d="M100 190C40 160 20 110 30 30c70 0 110 40 110 100 0-60 20-100 60-110 0 80-30 150-100 170z" />
    </svg>
  )
}

export function Tabs<T extends string>({ tabs, ativo, onChange, className }: { tabs: { id: T; label: string; icon?: ReactNode }[]; ativo: T; onChange: (t: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cx('flex gap-1.5 overflow-x-auto scrollbar-thin rounded-full bg-white p-1.5 border border-linha w-full sm:w-fit', className)}>
      {tabs.map(t => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={ativo === t.id}
          onClick={() => onChange(t.id)}
          className={cx('inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition cursor-pointer whitespace-nowrap', ativo === t.id ? 'bg-oliva text-creme shadow-sm' : 'text-grafite-2 hover:bg-salvia/60')}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, hint, erro, children, id }: { label: string; hint?: string; erro?: string; children: (id: string) => ReactNode; id?: string }) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fid} className="text-sm font-semibold text-grafite">{label}</label>
      {children(fid)}
      {erro ? <p className="text-[13px] text-rosa-escuro" role="alert">{erro}</p> : hint ? <p className="text-[13px] text-grafite-2">{hint}</p> : null}
    </div>
  )
}

export function NumInput({ id, value, onChange, sufixo, min, max, step = 'any', invalido, placeholder }: { id: string; value: string; onChange: (v: string) => void; sufixo?: string; min?: number; max?: number; step?: number | 'any'; invalido?: boolean; placeholder?: string }) {
  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        className={cx('field num', sufixo && 'pr-14')}
        value={value}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        aria-invalid={invalido || undefined}
        onChange={e => onChange(e.target.value)}
      />
      {sufixo && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-grafite-2">{sufixo}</span>}
    </div>
  )
}

export function ProgressBar({ pct, tom = 'oliva', className, label }: { pct: number; tom?: 'oliva' | 'rosa' | 'manteiga'; className?: string; label?: string }) {
  const c = { oliva: 'bg-oliva', rosa: 'bg-rosa-escuro', manteiga: 'bg-[#d9b84a]' }[tom]
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-creme-2', className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', c)} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  )
}

export function Aviso({ children, tom = 'manteiga', titulo }: { children: ReactNode; tom?: 'manteiga' | 'rosa' | 'salvia'; titulo?: string }) {
  const bg = { manteiga: 'bg-manteiga-2 border-manteiga', rosa: 'bg-rosa-2 border-rosa', salvia: 'bg-salvia/60 border-salvia-2' }[tom]
  const Icon = tom === 'rosa' ? AlertTriangle : Info
  return (
    <div className={cx('flex gap-3 rounded-2xl border px-4 py-3 text-[14px] leading-relaxed', bg)}>
      <Icon className="mt-0.5 size-[18px] shrink-0 text-grafite-2" />
      <div>{titulo && <p className="font-semibold">{titulo}</p>}{children}</div>
    </div>
  )
}

export function Resultado({ label, valor, unidade, destaque, detalhe }: { label: string; valor: string; unidade?: string; destaque?: boolean; detalhe?: string }) {
  return (
    <div className={cx('rounded-2xl p-4', destaque ? 'bg-oliva text-creme' : 'bg-creme')}>
      <p className={cx('text-[13px] font-semibold', destaque ? 'text-creme/80' : 'text-grafite-2')}>{label}</p>
      <p className="num mt-1 text-[28px] leading-tight font-semibold tracking-tight">
        {valor}
        {unidade && <span className={cx('ml-1 text-base font-medium', destaque ? 'text-creme/80' : 'text-grafite-2')}>{unidade}</span>}
      </p>
      {detalhe && <p className={cx('mt-0.5 text-[13px]', destaque ? 'text-creme/80' : 'text-grafite-2')}>{detalhe}</p>}
    </div>
  )
}

export function Modal({ aberto, onFechar, titulo, children, largura = 'max-w-lg' }: { aberto: boolean; onFechar: () => void; titulo: string; children: ReactNode; largura?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!aberto) return
    const prev = document.activeElement as HTMLElement | null
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    addEventListener('keydown', on)
    setTimeout(() => ref.current?.querySelector<HTMLElement>('input,textarea,select,button:not([aria-label="Fechar"])')?.focus(), 30)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', on); document.body.style.overflow = ''; prev?.focus?.() }
  }, [aberto, onFechar])
  if (!aberto) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-grafite/30 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={e => e.target === e.currentTarget && onFechar()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={titulo} className={cx('toast-in max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-[28px]', largura)}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-medium">{titulo}</h2>
          <IconButton label="Fechar" onClick={onFechar} className="-mr-2 -mt-2"><X className="size-5" /></IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Confirmar({ aberto, titulo, texto, onConfirmar, onCancelar, rotulo = 'Excluir' }: { aberto: boolean; titulo: string; texto: string; onConfirmar: () => void; onCancelar: () => void; rotulo?: string }) {
  return (
    <Modal aberto={aberto} onFechar={onCancelar} titulo={titulo} largura="max-w-sm">
      <p className="text-grafite-2">{texto}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variante="secundario" onClick={onCancelar}>Cancelar</Button>
        <Button variante="perigo" onClick={onConfirmar}>{rotulo}</Button>
      </div>
    </Modal>
  )
}

export function CopyButton({ texto, label = 'Copiar' }: { texto: string; label?: string }) {
  const { toast } = useApp()
  const [ok, setOk] = useState(false)
  return (
    <Button
      variante="secundario"
      tamanho="sm"
      icon={ok ? <Check className="size-4" /> : <Copy className="size-4" />}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto)
          setOk(true)
          toast('Texto copiado para a área de transferência')
          setTimeout(() => setOk(false), 1800)
        } catch {
          toast('Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.', 'erro')
        }
      }}
    >
      {ok ? 'Copiado' : label}
    </Button>
  )
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-salvia-2 bg-white/60 px-6 py-10 text-center">
      <Folha className="mb-3 size-10 text-oliva-claro" />
      <p className="serif text-xl">{titulo}</p>
      {texto && <p className="mt-1 max-w-md text-grafite-2">{texto}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  )
}

export function SectionTitle({ children, acao, id }: { children: ReactNode; acao?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2" id={id}>
      <h2 className="text-[24px] leading-tight font-medium">{children}</h2>
      {acao}
    </div>
  )
}
