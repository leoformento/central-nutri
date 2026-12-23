import { lazy, Suspense } from 'react'
import { AppProvider, useApp } from './store/AppContext'
import { Layout } from './components/Layout'
import Dashboard from './pages/Dashboard'
import { AvisosBiblioteca } from './components/AvisosBiblioteca'

// Code-splitting por módulo: cada área carrega sob demanda.
const Clinica = lazy(() => import('./pages/Clinica'))
const Calculadoras = lazy(() => import('./pages/Calculadoras'))
const Academy = lazy(() => import('./pages/Academy'))
const Carreira = lazy(() => import('./pages/Carreira'))
const Consultorio = lazy(() => import('./pages/Consultorio'))
const Eventos = lazy(() => import('./pages/Eventos'))
const Biblioteca = lazy(() => import('./pages/Biblioteca'))
const Perfil = lazy(() => import('./pages/Perfil'))
const Mercado = lazy(() => import('./pages/Mercado'))

function Rotas() {
  const { view, navKey } = useApp()
  const Page = {
    inicio: Dashboard, clinica: Clinica, calculadoras: Calculadoras, academy: Academy, carreira: Carreira,
    consultorio: Consultorio, eventos: Eventos, biblioteca: Biblioteca, mercado: Mercado, perfil: Perfil,
  }[view]
  return (
    <Suspense fallback={<div className="py-24 text-center text-grafite-2">Carregando…</div>}>
      <Page key={view + navKey} />
    </Suspense>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AvisosBiblioteca />
      <Layout><Rotas /></Layout>
    </AppProvider>
  )
}
