import { lazy, Suspense } from 'react'
import { Route, Switch } from 'wouter'
import { LoadingScreen } from './components/loading/LoadingScreen'
import { StartGate } from './components/StartGate'
import Inicio from './pages/Inicio'

// Todo lo que no es el inicio se descarga solo cuando hace falta
const Sentimiento = lazy(() => import('./pages/Sentimiento'))
const Parte = lazy(() => import('./pages/Parte'))
const NoEncontrado = lazy(() => import('./pages/NoEncontrado'))

export default function App() {
  return (
    <>
      <Suspense fallback={<LoadingScreen />}>
        <Switch>
          <Route path="/" component={Inicio} />
          <Route path="/:id" component={Sentimiento} />
          <Route path="/:id/:parte" component={Parte} />
          <Route component={NoEncontrado} />
        </Switch>
      </Suspense>
      <StartGate />
    </>
  )
}
