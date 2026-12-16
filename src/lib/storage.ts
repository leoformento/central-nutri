import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Camada de persistência do protótipo.
 *
 * Hoje: localStorage do navegador (dados ficam somente neste dispositivo).
 * Futuro: trocar `localDriver` por um driver de API (ex.: Supabase/Postgres) que
 * implemente a mesma interface `StorageDriver`. Os componentes usam apenas
 * `usePersistentState`, então a troca não exige mudanças nas telas.
 */
export interface StorageDriver {
  get<T>(key: string): T | undefined
  set<T>(key: string, value: T): void
  remove(key: string): void
  keys(): string[]
}

const PREFIX = 'cn:v1:'

export const localDriver: StorageDriver = {
  get(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw == null ? undefined : JSON.parse(raw)
    } catch {
      return undefined
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch (err) {
      console.warn('Não foi possível salvar', key, err)
      window.dispatchEvent(new CustomEvent('cn:storage-error', { detail: key }))
    }
  },
  remove(key) {
    try { localStorage.removeItem(PREFIX + key) } catch { /* indisponível */ }
  },
  keys() {
    try {
      return Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).map(k => k.slice(PREFIX.length))
    } catch {
      return []
    }
  },
}

export const storage: StorageDriver = localDriver

/** useState que persiste automaticamente. */
export function usePersistentState<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const saved = storage.get<T>(key)
    if (saved !== undefined) return saved
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    storage.set(key, value)
  }, [key, value])
  const reset = useCallback(() => {
    storage.remove(key)
    setValue(typeof initial === 'function' ? (initial as () => T)() : initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return [value, setValue, reset] as const
}

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)

/** Data local no formato AAAA-MM-DD (nunca toISOString, que usa UTC). */
export function hojeISO(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
export function parseISODate(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
