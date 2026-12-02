import { useNavigate } from '../core/router'
import { Gotita } from '../components/characters/Personajes'
import { Escenario } from '../components/scenery/Escenario'
import { CrayonButton } from '../components/ui/CrayonButton'
import { IconoCasa } from '../components/ui/Iconos'
import s from './paginas.module.css'

export default function NoEncontrado() {
  const nav = useNavigate()
  return (
    <main className={s.centro}>
      <Escenario clima="lluvia" patio={false} />
      <Gotita expresion="sorprendido" size="min(55vw, 220px)" />
      <h1 className={s.pronto2}>¡Uy! Este camino no existe</h1>
      <CrayonButton size="grande" color="var(--alegria)" scribble="var(--alegria-osc)" icon={<IconoCasa size={34} />} onClick={() => nav('/')}>
        Volver al patio
      </CrayonButton>
    </main>
  )
}
