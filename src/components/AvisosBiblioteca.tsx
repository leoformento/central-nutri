import { useEffect } from 'react'
import { useApp } from '../store/AppContext'
import { usePersistentState } from '../lib/storage'
import { ARTIGOS } from '../data/artigos'
import { AREAS, type AreaId } from '../lib/biblioteca'

/**
 * Avisa no sino quando a biblioteca recebe publicações novas nas áreas seguidas
 * (ou em qualquer área, se nenhuma for seguida). Na primeira visita só registra
 * o que já existe, sem notificar o acervo inicial inteiro.
 */
export function AvisosBiblioteca() {
  const { notificar } = useApp()
  const [vistos, setVistos] = usePersistentState<string[] | null>('biblioteca:vistos', null)
  const [seguindo] = usePersistentState<AreaId[]>('biblioteca:seguindo', [])
  useEffect(() => {
    const ids = ARTIGOS.map(a => a.id)
    if (vistos === null) { setVistos(ids); return }
    const novos = ARTIGOS.filter(a => !vistos.includes(a.id))
    if (!novos.length) return
    const relevantes = novos.filter(a => !seguindo.length || seguindo.includes(a.area))
    const porArea = new Map<AreaId, number>()
    for (const a of relevantes) porArea.set(a.area, (porArea.get(a.area) ?? 0) + 1)
    for (const [area, n] of porArea) {
      notificar({ titulo: `${n} ${n === 1 ? 'nova publicação' : 'novas publicações'} em ${AREAS[area]}`, texto: 'A biblioteca científica foi atualizada. Os resumos chegam como rascunho até a validação da equipe.', view: 'biblioteca', param: 'cientifica' })
    }
    setVistos(ids)
  }, [vistos, seguindo, notificar, setVistos])
  return null
}
