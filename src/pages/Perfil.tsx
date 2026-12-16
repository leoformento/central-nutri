import { useEffect, useRef, useState } from 'react'
import { UserRound, Camera, Save, Trash2, ShieldCheck, Copy } from 'lucide-react'
import { useApp, type Perfil as TPerfil } from '../store/AppContext'
import { storage } from '../lib/storage'
import { TRILHAS } from '../data/academy'
import { porId, ROTULO_TIPO } from '../data/catalogo'
import { CATEGORIAS_CLINICA } from '../data/clinica'
import { tempoRelativo } from '../lib/format'
import { Avatar } from '../components/Layout'
import { useAbrirItem } from '../components/GlobalSearch'
import { Aviso, Badge, Button, Card, Confirmar, cx, Field, PageHeader, ProgressBar, Resultado, SectionTitle } from '../components/ui'

const ETAPAS = ['Estudante', 'Estagiária', 'Recém-formada', 'Nutricionista em atendimento', 'Profissional estabelecida']
const INTERESSES = [...CATEGORIAS_CLINICA.filter(c => c !== 'Exames laboratoriais'), 'Empreendedorismo', 'Marketing', 'Pesquisa']

async function redimensionar(file: File, max = 256): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const s = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.85)
  } finally { URL.revokeObjectURL(url) }
}

export default function Perfil() {
  const { perfil, setPerfil, toast, progressoTrilha, progressoGeral, favoritos, recentes, progresso, navigate } = useApp()
  const abrir = useAbrirItem()
  const [f, setF] = useState<TPerfil>(perfil)
  const [tentou, setTentou] = useState(false)
  const [apagar, setApagar] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => setF(perfil), [perfil])
  const alterado = JSON.stringify(f) !== JSON.stringify(perfil)
  const erros = {
    nome: !f.nome.trim() ? 'Informe como quer ser chamada.' : undefined,
    email: f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) ? 'E-mail inválido.' : undefined,
  }
  const iniciadas = TRILHAS.filter(t => { const p = progressoTrilha(t.id); return p.feitas > 0 && p.pct < 100 })
  const concluidas = TRILHAS.filter(t => progressoTrilha(t.id).pct === 100)
  const qResp = Object.values(progresso.quizzes)
  const acertos = qResp.filter(q => q.correta).length

  const exportar = async () => {
    const dados = Object.fromEntries(storage.keys().map(k => [k, storage.get(k)]))
    try { await navigator.clipboard.writeText(JSON.stringify(dados, null, 2)); toast('Backup copiado. Cole em um arquivo de texto para guardar.') }
    catch { toast('Não foi possível copiar o backup neste navegador.', 'erro') }
  }

  return (
    <div className="space-y-8">
      <PageHeader titulo="Meu Perfil" subtitulo="Seus dados, sua etapa profissional e seu progresso na plataforma." icon={<UserRound className="size-6" />} tom="salvia" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Card className="p-5 sm:p-7">
          <form className="space-y-5" noValidate onSubmit={e => { e.preventDefault(); setTentou(true); if (Object.values(erros).some(Boolean)) { toast('Revise os campos destacados.', 'erro'); return } setPerfil({ ...f, nome: f.nome.trim(), email: f.email.trim() }); toast('Perfil salvo.') }}>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar tamanho={84} />
              <div className="flex flex-wrap gap-2">
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" id="foto" onChange={async e => {
                  const file = e.target.files?.[0]; e.target.value = ''
                  if (!file) return
                  if (file.size > 8 * 1024 * 1024) { toast('Imagem muito grande (máx. 8 MB).', 'erro'); return }
                  try { const foto = await redimensionar(file); setF(p => ({ ...p, foto })); setPerfil({ ...perfil, foto }); toast('Foto atualizada.') } catch { toast('Não foi possível ler esta imagem.', 'erro') }
                }} />
                <Button variante="secundario" tamanho="sm" icon={<Camera className="size-4" />} onClick={() => fileRef.current?.click()}>{perfil.foto ? 'Trocar foto' : 'Enviar foto'}</Button>
                {perfil.foto && <Button variante="fantasma" tamanho="sm" onClick={() => { setF(p => ({ ...p, foto: '' })); setPerfil({ ...perfil, foto: '' }); toast('Foto removida.', 'info') }}>Remover</Button>}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nome" erro={tentou ? erros.nome : undefined}>{id => <input id={id} className="field" value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} autoComplete="name" maxLength={60} />}</Field>
              <Field label="E-mail" erro={erros.email} hint="Usado apenas para exibição nesta versão.">{id => <input id={id} type="email" className="field" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" />}</Field>
            </div>
            <Field label="Formação" hint="Ex.: Nutrição — 8º semestre, Universidade X">{id => <input id={id} className="field" value={f.formacao} onChange={e => setF({ ...f, formacao: e.target.value })} maxLength={100} />}</Field>
            <div>
              <p className="mb-1.5 text-sm font-semibold">Etapa profissional</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Etapa profissional">
                {ETAPAS.map(e => <button key={e} type="button" role="radio" aria-checked={f.etapa === e} onClick={() => setF({ ...f, etapa: e })} className={cx('min-h-10 rounded-full border px-3.5 text-sm font-semibold transition cursor-pointer', f.etapa === e ? 'border-oliva bg-oliva text-creme' : 'border-linha bg-white text-grafite-2 hover:border-oliva-claro')}>{e}</button>)}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-semibold">Áreas de interesse</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Áreas de interesse">
                {INTERESSES.map(i => { const on = f.interesses.includes(i); return <button key={i} type="button" aria-pressed={on} onClick={() => setF({ ...f, interesses: on ? f.interesses.filter(x => x !== i) : [...f.interesses, i] })} className={cx('min-h-9 rounded-full border px-3 text-sm font-semibold transition cursor-pointer', on ? 'border-rosa-escuro/30 bg-rosa text-[#8a4a3f]' : 'border-linha bg-white text-grafite-2 hover:border-rosa')}>{i}</button> })}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button type="submit" icon={<Save className="size-4" />} disabled={!alterado}>Salvar perfil</Button>
              {alterado && <Button variante="fantasma" onClick={() => setF(perfil)}>Descartar alterações</Button>}
            </div>
          </form>
        </Card>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Resultado destaque label="Progresso geral" valor={`${progressoGeral.pct}%`} detalhe={`${progressoGeral.feitas}/${progressoGeral.total} aulas`} />
            <Resultado label="Favoritos" valor={String(favoritos.length)} />
            <Resultado label="Trilhas em andamento" valor={String(iniciadas.length)} />
            <Resultado label="Trilhas concluídas" valor={String(concluidas.length)} />
            <Resultado label="Questões respondidas" valor={String(qResp.length)} detalhe={qResp.length ? `${Math.round((acertos / qResp.length) * 100)}% de acertos` : undefined} />
            <Resultado label="Casos iniciados" valor={String(Object.keys(progresso.casos).length)} />
          </div>
          <Card className="p-5">
            <p className="text-sm font-semibold text-oliva">Trilhas</p>
            {[...iniciadas, ...concluidas].length === 0 ? <p className="mt-2 text-grafite-2">Nenhuma trilha iniciada. <button type="button" className="font-semibold text-oliva hover:underline cursor-pointer" onClick={() => navigate('academy')}>Começar agora</button></p> : (
              <ul className="mt-2 space-y-3">{[...iniciadas, ...concluidas].map(t => { const p = progressoTrilha(t.id); return (
                <li key={t.id}><button type="button" className="w-full text-left cursor-pointer" onClick={() => navigate('academy', 'tr-' + t.id)}>
                  <span className="flex items-center justify-between gap-2"><span className="font-semibold">{t.titulo}</span>{p.pct === 100 ? <Badge tom="oliva">Concluída</Badge> : <span className="num text-sm">{p.pct}%</span>}</span>
                  <ProgressBar pct={p.pct} className="mt-1.5" />
                </button></li>
              ) })}</ul>
            )}
          </Card>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle>Atividades recentes</SectionTitle>
          {recentes.filter(r => porId.has(r.id)).length === 0 ? <p className="text-grafite-2">Nada por aqui ainda.</p> : (
            <ul className="divide-y divide-linha">{recentes.filter(r => porId.has(r.id)).slice(0, 8).map(r => { const i = porId.get(r.id)!; return (
              <li key={r.id}><button type="button" onClick={() => abrir(i)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:text-oliva cursor-pointer"><span className="min-w-0"><span className="block truncate font-semibold">{i.titulo}</span><span className="text-[13px] text-grafite-2">{ROTULO_TIPO[i.tipo]}</span></span><span className="shrink-0 text-[13px] text-grafite-2">{tempoRelativo(r.ts)}</span></button></li>
            ) })}</ul>
          )}
        </Card>
        <Card className="p-5">
          <SectionTitle><span className="flex items-center gap-2"><ShieldCheck className="size-5 text-oliva" />Conta e dados</span></SectionTitle>
          <div className="space-y-3 text-[15px] text-grafite-2">
            <p>Esta é uma <strong className="text-grafite">versão de protótipo sem login</strong>. Perfil, favoritos, progresso e registros ficam salvos <strong className="text-grafite">somente neste navegador</strong> (armazenamento local). Não há sincronização entre dispositivos nem cópia em nuvem.</p>
            <p>Login real, assinaturas e sincronização dependem de integração com um backend (veja a documentação técnica do projeto).</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variante="secundario" tamanho="sm" icon={<Copy className="size-4" />} onClick={exportar}>Copiar backup dos dados</Button>
            <Button variante="perigo" tamanho="sm" icon={<Trash2 className="size-4" />} onClick={() => setApagar(true)}>Apagar todos os dados</Button>
          </div>
          <div className="mt-4"><Aviso tom="rosa">Não registre dados de pacientes na plataforma. Ela foi desenhada para conteúdos, ferramentas e organização profissional.</Aviso></div>
        </Card>
      </section>
      <Confirmar aberto={apagar} titulo="Apagar todos os dados?" texto="Perfil, favoritos, progresso, lançamentos, calendário e modelos personalizados serão apagados deste navegador. Esta ação não pode ser desfeita." rotulo="Apagar tudo" onCancelar={() => setApagar(false)} onConfirmar={() => { storage.keys().forEach(k => storage.remove(k)); location.hash = '#inicio'; location.reload() }} />
      <p className="text-center text-[13px] text-grafite-2">Central Nutri · protótipo v0.1</p>
    </div>
  )
}
