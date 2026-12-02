import { useEffect, useState } from 'react'
import { audio } from '../core/audio/engine'
import { useAudioState } from '../core/audio/hooks'
import { Personaje, type PersonajeId } from './characters/Personajes'
import { Escenario } from './scenery/Escenario'
import { CrayonButton } from './ui/CrayonButton'
import { IconoPlay } from './ui/Iconos'
import s from './startgate.module.css'

const AMIGOS: PersonajeId[] = ['sol', 'gotita', 'tembli', 'chispa', 'tortu']

/**
 * Pantalla de bienvenida. Los celulares solo dejan sonar audio después de un toque,
 * así que este botón "desbloquea" la música, los efectos y la voz.
 */
export function StartGate() {
  const { unlocked } = useAudioState()
  const [visible, setVisible] = useState(!unlocked)
  useEffect(() => {
    if (!unlocked) return
    const t = setTimeout(() => setVisible(false), 400)
    return () => clearTimeout(t)
  }, [unlocked])
  if (!visible) return null
  return (
        <div className={`${s.puerta} ${unlocked ? s.saliendo : ''}`}>
          <Escenario clima="soleado" />
          <div className={s.contenido}>
            <h1 className={s.titulo}>
              <span>El Patio de los</span>
              <span className={s.grande}>
                {'Sentimientos'.split('').map((l, i) => (
                  <span key={i} style={{ color: ['#ff5e57', '#ff9f43', '#e5a800', '#3faa6c', '#4d96ff', '#9b72cf'][i % 6] }}>
                    {l}
                  </span>
                ))}
              </span>
            </h1>
            <div className={s.amigos}>
              {AMIGOS.map((id, i) => (
                <div key={id} className={s.amigo} style={{ animationDelay: `${i * 0.18}s` }}>
                  <Personaje id={id} expresion={id === 'sol' ? 'feliz' : undefined} size="100%" animado={false} />
                </div>
              ))}
            </div>
            <CrayonButton
              size="grande"
              color="var(--alegria)"
              scribble="var(--alegria-osc)"
              icon={<IconoPlay size={36} />}
              pulse
              sfx={null}
              onClick={() => {
                audio.unlock()
                audio.sfx('inicio')
              }}
            >
              ¡A jugar!
            </CrayonButton>
          </div>
        </div>
  )
}
