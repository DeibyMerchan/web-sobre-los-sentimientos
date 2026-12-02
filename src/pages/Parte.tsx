import { useEffect, useState } from 'react'
import { useNavigate, useParams } from '../core/router'
import { Personaje } from '../components/characters/Personajes'
import { LoadingScreen } from '../components/loading/LoadingScreen'
import { Escenario } from '../components/scenery/Escenario'
import { CrayonButton } from '../components/ui/CrayonButton'
import { TopBar } from '../components/ui/Piezas'
import type { NarrationLine } from '../core/audio/narrator'
import { MUSICA } from '../core/audio/engine'
import { useMusic } from '../core/audio/hooks'
import { preloadAssets } from '../core/preload'
import { CONTENIDO, getSentimiento } from '../feelings/registry'
import { ActivityShell } from '../templates/activity/ActivityShell'
import type { Activity } from '../templates/activity/types'
import { SongPlayer } from '../templates/song/SongPlayer'
import type { Song } from '../templates/song/types'
import { StoryPlayer } from '../templates/story/StoryPlayer'
import type { Story } from '../templates/story/types'
import NoEncontrado from './NoEncontrado'
import s from './paginas.module.css'

const CLAVES = { cuento: 'cuento', cancion: 'cancion', actividad: 'actividad' } as const
type Clave = keyof typeof CLAVES

type Cargado = { tipo: 'cuento'; dato: Story } | { tipo: 'cancion'; dato: Song } | { tipo: 'actividad'; dato: Activity }

/** Audios de la voz de la narración principal (se bajan junto con la pantalla de carga). */
function vocesDe(dato: object): string[] {
  const d = dato as {
    escenas?: Array<{ narracion: NarrationLine[] }>
    final?: NarrationLine
    instruccion?: NarrationLine
    felicitacion?: NarrationLine
  }
  const lineas = [...(d.escenas?.flatMap((e) => e.narracion) ?? []), d.final, d.instruccion, d.felicitacion]
  return lineas.flatMap((l) => (l?.audio ? [l.audio] : []))
}


/**
 * Carga bajo demanda el cuento, la canción o la actividad de un sentimiento,
 * precarga sus audios con la pantalla de carga y luego lo muestra.
 */
export default function Parte() {
  const { id, parte } = useParams()
  const meta = getSentimiento(id)
  const contenido = meta ? CONTENIDO[meta.id] : undefined
  const clave = parte && parte in CLAVES ? (parte as Clave) : undefined
  const cargar = clave && contenido ? contenido[clave] : undefined

  const [cargado, setCargado] = useState<Cargado | null>(null)
  const [progreso, setProgreso] = useState(0)

  useEffect(() => {
    if (!cargar || !clave) return
    let cancel = false
    setCargado(null)
    setProgreso(0)
    const inicio = performance.now()
    void (async () => {
      const mod = await cargar()
      const dato = mod.default
      const urls = [...(dato.precargar ?? [])]
      if ('audio' in dato && typeof dato.audio === 'string') urls.push(dato.audio)
      if ('musica' in dato && dato.musica) urls.push(dato.musica)
      urls.push(...vocesDe(dato))
      await preloadAssets(urls, (p) => !cancel && setProgreso(p))
      // que la pantalla de carga no parpadee
      const espera = Math.max(0, 600 - (performance.now() - inicio))
      await new Promise((r) => setTimeout(r, espera))
      if (!cancel) setCargado({ tipo: clave, dato } as Cargado)
    })()
    return () => {
      cancel = true
    }
  }, [cargar, clave])

  const musica = cargado && cargado.tipo !== 'cancion' ? (cargado.dato.musica ?? contenido?.musica ?? MUSICA.patio) : undefined
  useMusic(musica)

  if (!meta || !contenido || !clave) return <NoEncontrado />
  if (!cargar) return <MuyPronto />

  return (
    <main className={s.parteContenedor}>
      <Escenario clima={meta.clima} patio={false} />
      <TopBar volverA={`/${meta.id}`} />
      {!cargado && <LoadingScreen progreso={progreso} />}
      {cargado?.tipo === 'cuento' && <StoryPlayer story={cargado.dato} meta={meta} />}
      {cargado?.tipo === 'cancion' && <SongPlayer song={cargado.dato} meta={meta} />}
      {cargado?.tipo === 'actividad' && <ActivityShell activity={cargado.dato} meta={meta} />}
    </main>
  )
}

function MuyPronto() {
  const { id } = useParams()
  const meta = getSentimiento(id)!
  const nav = useNavigate()
  return (
    <main className={s.centro}>
      <Escenario clima={meta.clima} patio={false} />
      <TopBar volverA={`/${meta.id}`} />
      <Personaje id={meta.personaje} expresion="sorprendido" size="min(60vw, 240px)" />
      <h1 className={s.pronto2}>¡Muy pronto!</h1>
      <CrayonButton size="grande" color={meta.color} scribble={meta.colorOscuro} onClick={() => nav(`/${meta.id}`)}>
        Volver con {meta.nombrePersonaje}
      </CrayonButton>
    </main>
  )
}
