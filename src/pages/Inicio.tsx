import { useEffect, type CSSProperties } from 'react'
import { useNavigate } from '../core/router'
import { Personaje } from '../components/characters/Personajes'
import { RoughFrame } from '../components/rough/RoughFrame'
import { Escenario } from '../components/scenery/Escenario'
import { Estrellas, SpeechBubble, TopBar } from '../components/ui/Piezas'
import { audio, MUSICA } from '../core/audio/engine'
import { useAudioState, useMusic, useNarrator } from '../core/audio/hooks'
import { estrellasDe, useProgreso } from '../core/progress'
import { SENTIMIENTOS } from '../feelings/registry'
import s from './paginas.module.css'

const BIENVENIDA = '¡Hola! ¿Cómo te sientes hoy? Toca a un amigo para conocerlo.'
let yaSaludo = false

/** Inicio: el patio con los cinco amigos de los sentimientos. */
export default function Inicio() {
  const nav = useNavigate()
  const nar = useNarrator()
  const { unlocked } = useAudioState()
  const progreso = useProgreso()
  useMusic(MUSICA.patio)

  useEffect(() => {
    if (!unlocked || yaSaludo) return
    yaSaludo = true
    const t = setTimeout(() => void nar.say(BIENVENIDA), 700)
    return () => clearTimeout(t)
  }, [unlocked, nar.say])

  const visibles = SENTIMIENTOS.filter((x) => !x.oculto)

  return (
    <main className={s.inicio}>
      <Escenario clima="soleado" />
      <TopBar casa={false} />

      <header className={s.cabecera}>
        <button type="button" className={s.tituloBoton} onClick={() => void nar.say(BIENVENIDA)} aria-label="Escuchar">
          <RoughFrame w={320} h={110} fill="var(--papel)" scribble="#ffe08a" seed={2} />
          <h1 className={s.tituloInicio}>¿Cómo te sientes hoy?</h1>
        </button>
        {nar.speaking && <SpeechBubble className={s.globoInicio} texto={nar.line?.text ?? ''} leido={nar.charIndex} />}
      </header>

      <ul className={s.amigos}>
        {visibles.map((x, i) => (
          <li key={x.id} style={{ '--i': i } as CSSProperties}>
            <button
              type="button"
              className={s.amigo}
              style={{ '--c': x.color, '--c-osc': x.colorOscuro } as CSSProperties}
              onClick={() => {
                audio.sfx('pop')
                nav(`/${x.id}`)
              }}
              aria-label={`${x.nombre}: ${x.nombrePersonaje}`}
            >
              <RoughFrame w={160} h={190} fill={x.colorClaro} scribble={x.color} seed={10 + i} />
              <span className={s.amigoDibujo}>
                <Personaje id={x.personaje} size="100%" />
              </span>
              <span className={s.amigoNombre}>{x.nombre}</span>
              <Estrellas ganadas={estrellasDe(progreso, x.id)} size={18} />
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
