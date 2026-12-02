import { useEffect, type CSSProperties } from 'react'
import { useNavigate, useParams } from '../core/router'
import { Personaje } from '../components/characters/Personajes'
import { Escenario } from '../components/scenery/Escenario'
import { CrayonButton } from '../components/ui/CrayonButton'
import { IconoEstrella, IconoLibro, IconoNota, IconoPaleta } from '../components/ui/Iconos'
import { SpeechBubble, TopBar } from '../components/ui/Piezas'
import { MUSICA } from '../core/audio/engine'
import { useAudioState, useMusic, useNarrator } from '../core/audio/hooks'
import { useProgreso, type Parte } from '../core/progress'
import { CONTENIDO, getSentimiento } from '../feelings/registry'
import NoEncontrado from './NoEncontrado'
import s from './paginas.module.css'

const PARTES: { parte: Parte; ruta: string; nombre: string; Icono: typeof IconoLibro; clave: 'cuento' | 'cancion' | 'actividad' }[] = [
  { parte: 'cuento', ruta: 'cuento', nombre: 'Cuento', Icono: IconoLibro, clave: 'cuento' },
  { parte: 'cancion', ruta: 'cancion', nombre: 'Canción', Icono: IconoNota, clave: 'cancion' },
  { parte: 'actividad', ruta: 'actividad', nombre: 'Juego', Icono: IconoPaleta, clave: 'actividad' },
]

/** Página de un sentimiento: el personaje saluda y ofrece cuento, canción y juego. */
export default function Sentimiento() {
  const { id } = useParams()
  const meta = getSentimiento(id)
  const nav = useNavigate()
  const nar = useNarrator()
  const { unlocked } = useAudioState()
  const progreso = useProgreso()
  const contenido = meta ? CONTENIDO[meta.id] : undefined
  useMusic(contenido?.musica ?? MUSICA.patio)
  const saludo = contenido?.saludo ?? meta?.saludo ?? ''

  useEffect(() => {
    if (!unlocked || !saludo) return
    const t = setTimeout(() => void nar.say(saludo), 500)
    return () => clearTimeout(t)
  }, [unlocked, saludo, nar.say])

  if (!meta || !contenido) return <NoEncontrado />

  const vars = { '--c': meta.color, '--c-osc': meta.colorOscuro, '--c-claro': meta.colorClaro } as CSSProperties

  return (
    <main className={s.sentimiento} style={vars}>
      <Escenario clima={meta.clima} patio={false} />
      <TopBar volverA="/" casa={false} />

      <h1 className={s.nombreSentimiento}>{meta.nombre}</h1>

      <button type="button" className={s.personajeGrande} onClick={() => void nar.say(saludo)} aria-label={`Escuchar a ${meta.nombrePersonaje}`}>
        <Personaje id={meta.personaje} size="100%" />
      </button>
      <SpeechBubble className={s.saludo} texto={saludo} leido={nar.speaking ? nar.charIndex : undefined} />

      <div className={s.partes}>
        {PARTES.map(({ parte, ruta, nombre, Icono, clave }, i) => {
          const hay = !!contenido[clave]
          return (
            <CrayonButton
              key={parte}
              size="grande"
              seed={20 + i}
              color={hay ? meta.color : '#efe9dc'}
              scribble={hay ? meta.colorOscuro : undefined}
              icon={<Icono size={40} />}
              sfx={hay ? 'pop' : 'ups'}
              onClick={() => (hay ? nav(`/${meta.id}/${ruta}`) : void nar.say(`¡${clave === 'cancion' ? 'La' : 'El'} ${nombre.toLowerCase()} de ${meta.nombrePersonaje} llegará muy pronto!`))}
              className={s.parte}
            >
              <span className={s.parteNombre}>{nombre}</span>
              {hay ? (
                progreso[meta.id]?.[parte] && <IconoEstrella size={26} className={s.parteEstrella} />
              ) : (
                <span className={s.pronto}>¡Muy pronto!</span>
              )}
            </CrayonButton>
          )
        })}
      </div>
    </main>
  )
}
