import { useEffect, useState } from 'react'
import { RotateCcw, Save } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { usePersistentState } from '../lib/storage'
import type { Modelo } from '../data/types'
import { Badge, Button, Card, Confirmar, CopyButton, FavButton } from './ui'

/** Modelo de texto editável com salvamento local, restauração do original e cópia. */
export function ModeloEditavel({ m, favId }: { m: Modelo; favId?: string }) {
  const { toast } = useApp()
  const [salvo, setSalvo, reset] = usePersistentState<string>('modelo:' + m.id, m.texto)
  const [texto, setTexto] = useState(salvo)
  const [confirmar, setConfirmar] = useState(false)
  useEffect(() => setTexto(salvo), [salvo, m.id])
  const alterado = texto !== salvo
  const editado = salvo !== m.texto
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><Badge tom="cinza">{m.categoria}</Badge>{editado && <Badge tom="manteiga">Personalizado</Badge>}</div>
          <h3 className="mt-2 text-[24px] leading-tight">{m.titulo}</h3>
          <p className="text-[15px] text-grafite-2">{m.descricao}</p>
        </div>
        <FavButton id={favId ?? m.id} titulo={m.titulo} />
      </div>
      <label className="sr-only" htmlFor={'txt-' + m.id}>Texto do modelo {m.titulo}</label>
      <textarea id={'txt-' + m.id} className="field mt-4 min-h-[300px] resize-y font-sans text-[15px] leading-relaxed" value={texto} onChange={e => setTexto(e.target.value)} spellCheck />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button tamanho="sm" icon={<Save className="size-4" />} disabled={!alterado} onClick={() => { setSalvo(texto); toast('Modelo salvo neste navegador.') }}>Salvar alterações</Button>
        <CopyButton texto={texto} />
        {(editado || alterado) && <Button variante="fantasma" tamanho="sm" icon={<RotateCcw className="size-4" />} onClick={() => setConfirmar(true)}>Restaurar original</Button>}
        {alterado && <span className="text-[13px] text-[#8a6a17]">Alterações não salvas</span>}
      </div>
      <Confirmar aberto={confirmar} titulo="Restaurar modelo original?" texto="Suas alterações neste modelo serão descartadas." rotulo="Restaurar" onCancelar={() => setConfirmar(false)} onConfirmar={() => { reset(); setTexto(m.texto); setConfirmar(false); toast('Modelo restaurado.', 'info') }} />
    </Card>
  )
}
