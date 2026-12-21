import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X, ArrowRight } from 'lucide-react'
import { CATALOGO, ROTULO_TIPO } from '../data/catalogo'
import { normalizar } from '../lib/format'
import { useApp } from '../store/AppContext'
import type { ItemCatalogo, TipoItem } from '../data/types'
import { cx } from './ui'

const ORDEM: TipoItem[] = ['calculadora', 'ferramenta', 'exame', 'conteudo', 'caso', 'trilha', 'aula', 'modelo', 'checklist', 'material', 'evento', 'consulta', 'artigo']

export function buscar(q: string): ItemCatalogo[] {
  const termos = normalizar(q).split(/\s+/).filter(Boolean)
  if (!termos.length) return []
  const pont = CATALOGO.map(item => {
    const t = normalizar(item.titulo)
    const tudo = t + ' ' + normalizar(item.resumo + ' ' + item.categoria + ' ' + ROTULO_TIPO[item.tipo])
    if (!termos.every(x => tudo.includes(x))) return null
    let s = 0
    for (const x of termos) { if (t.startsWith(x)) s += 6; else if (t.includes(x)) s += 3; else s += 1 }
    return { item, s }
  }).filter(Boolean) as { item: ItemCatalogo; s: number }[]
  return pont.sort((a, b) => b.s - a.s).map(p => p.item)
}

export function agrupar(itens: ItemCatalogo[]) {
  const g = new Map<TipoItem, ItemCatalogo[]>()
  for (const i of itens) g.set(i.tipo, [...(g.get(i.tipo) ?? []), i])
  return ORDEM.filter(t => g.has(t)).map(t => ({ tipo: t, itens: g.get(t)! }))
}

export function useAbrirItem() {
  const { navigate, registrarAcesso } = useApp()
  return (item: ItemCatalogo) => {
    registrarAcesso(item.id)
    navigate(item.view, item.param)
  }
}

export function GlobalSearch({ variante = 'barra', autoFocus, onFechar }: { variante?: 'barra' | 'hero'; autoFocus?: boolean; onFechar?: () => void }) {
  const [q, setQ] = useState('')
  const [aberto, setAberto] = useState(false)
  const [ativo, setAtivo] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abrir = useAbrirItem()

  const resultados = useMemo(() => buscar(q), [q])
  const grupos = useMemo(() => agrupar(resultados.slice(0, 40)), [resultados])
  const plano = grupos.flatMap(g => g.itens)

  useEffect(() => {
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAberto(false) }
    addEventListener('mousedown', on)
    return () => removeEventListener('mousedown', on)
  }, [])
  useEffect(() => {
    if (variante !== 'barra') return
    const on = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(alvo.tagName)) { e.preventDefault(); inputRef.current?.focus() }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [variante])
  useEffect(() => setAtivo(0), [q])

  const escolher = (i: ItemCatalogo) => {
    abrir(i)
    setQ('')
    setAberto(false)
    onFechar?.()
  }

  const hero = variante === 'hero'
  return (
    <div ref={ref} className="relative w-full">
      <div className={cx('flex items-center gap-2 rounded-full border bg-white transition focus-within:border-oliva-claro focus-within:shadow-[0_0_0_4px_rgba(95,107,58,.12)]', hero ? 'min-h-14 border-white px-5 shadow-sm' : 'min-h-11 border-linha px-4')}>
        <Search className={cx('shrink-0 text-grafite-2', hero ? 'size-5' : 'size-[18px]')} />
        <input
          ref={inputRef}
          autoFocus={autoFocus}
          type="search"
          role="combobox"
          aria-expanded={aberto && q.length > 0}
          aria-controls={hero ? 'busca-hero-lista' : 'busca-lista'}
          aria-label="Busca global"
          placeholder="O que você precisa encontrar hoje?"
          className={cx('w-full bg-transparent outline-none placeholder:text-grafite-2/70', hero ? 'text-[17px]' : 'text-[15px]')}
          value={q}
          onChange={e => { setQ(e.target.value); setAberto(true) }}
          onFocus={() => setAberto(true)}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setAtivo(a => Math.min(a + 1, plano.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo(a => Math.max(a - 1, 0)) }
            if (e.key === 'Enter' && plano[ativo]) escolher(plano[ativo])
            if (e.key === 'Escape') { setAberto(false); onFechar?.() }
          }}
        />
        {q && (
          <button type="button" aria-label="Limpar busca" className="rounded-full p-1.5 text-grafite-2 hover:bg-creme cursor-pointer" onClick={() => { setQ(''); inputRef.current?.focus() }}>
            <X className="size-4" />
          </button>
        )}
        {!hero && !q && <kbd className="hidden rounded-md border border-linha px-1.5 text-xs text-grafite-2 lg:block">/</kbd>}
      </div>

      {aberto && q.trim() && (
        <div id={hero ? 'busca-hero-lista' : 'busca-lista'} role="listbox" className="absolute left-0 right-0 top-full z-40 mt-2 max-h-[min(70vh,520px)] overflow-y-auto scrollbar-thin rounded-3xl border border-linha bg-white p-2 shadow-xl toast-in">
          {grupos.length === 0 ? (
            <p className="px-4 py-6 text-center text-grafite-2">Nada encontrado para “{q}”. Tente termos como “ferritina”, “IMC” ou “precificação”.</p>
          ) : (
            <>
              <p className="px-3 pt-2 pb-1 text-xs text-grafite-2">{resultados.length} resultado{resultados.length > 1 && 's'}</p>
              {grupos.map(g => (
                <div key={g.tipo} className="py-1">
                  <p className="px-3 py-1.5 text-xs font-bold text-oliva">{ROTULO_TIPO[g.tipo]}</p>
                  {g.itens.map(i => {
                    const idx = plano.indexOf(i)
                    return (
                      <button
                        key={i.id}
                        type="button"
                        role="option"
                        aria-selected={idx === ativo}
                        onMouseEnter={() => setAtivo(idx)}
                        onClick={() => escolher(i)}
                        className={cx('group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition cursor-pointer', idx === ativo ? 'bg-salvia/70' : 'hover:bg-creme')}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{i.titulo}</p>
                          <p className="truncate text-[13px] text-grafite-2">{i.categoria}</p>
                        </div>
                        <ArrowRight className="size-4 shrink-0 text-grafite-2 opacity-0 transition group-hover:opacity-100" />
                      </button>
                    )
                  })}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
