const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const fmtBRL = (n: number) => (Number.isFinite(n) ? brl.format(n) : '—')

export const fmtNum = (n: number, d = 0) =>
  Number.isFinite(n) ? n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—'

/** Aceita "1.234,56", "1234.56" ou "1234,56". */
export function parseNum(s: string | number): number {
  if (typeof s === 'number') return s
  const t = s.trim()
  if (!t) return NaN
  const norm = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t
  return Number(norm)
}

export const fmtData = (iso: string, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) => {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y) return iso
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString('pt-BR', opts)
}

export const tempoRelativo = (ts: number) => {
  const s = Math.round((Date.now() - ts) / 1000)
  if (s < 60) return 'agora'
  const m = Math.round(s / 60)
  if (m < 60) return `há ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? 'ontem' : `há ${d} dias`
}

export const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
