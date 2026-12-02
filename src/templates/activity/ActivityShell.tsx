import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { useNavigate } from '../../core/router'
import { Personaje } from '../../components/characters/Personajes'
import { CrayonButton } from '../../components/ui/CrayonButton'
import { IconoRepetir } from '../../components/ui/Iconos'
import { Confeti, SpeechBubble } from '../../components/ui/Piezas'
import { audio } from '../../core/audio/engine'
import { useNarrator } from '../../core/audio/hooks'
import { ganarEstrella } from '../../core/progress'
import type { SentimientoMeta } from '../../feelings/types'
import type { Activity } from './types'
import s from './activity.module.css'

/** Marco común de las actividades: instrucción narrada, juego y celebración final. */
export function ActivityShell({ activity, meta }: { activity: Activity; meta: SentimientoMeta }) {
  const nav = useNavigate()
  const nar = useNarrator()
  const [ronda, setRonda] = useState(0)
  const [fin, setFin] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => void nar.say(activity.instruccion), 500)
    return () => clearTimeout(t)
  }, [activity, ronda, nar.say])

  const terminar = useCallback(() => {
    setFin(true)
    ganarEstrella(meta.id, 'actividad')
    audio.sfx('estrella')
    void nar.say(activity.felicitacion ?? '¡Muy bien! ¡Lo lograste!')
  }, [activity, meta.id, nar.say])

  const sfx = useCallback((n: Parameters<typeof audio.sfx>[0]) => audio.sfx(n), [])
  const vars = { '--c': meta.color, '--c-osc': meta.colorOscuro, '--c-claro': meta.colorClaro } as CSSProperties
  const Juego = activity.Juego

  return (
    <div className={s.actividad} style={vars}>
      <h1 className={s.titulo}>{activity.titulo}</h1>
      <div className={s.instruccion}>
        <Personaje id={meta.personaje} expresion="feliz" size={64} />
        <SpeechBubble className={s.globo} texto={nar.line?.text ?? activity.instruccion.text} leido={nar.speaking ? nar.charIndex : undefined} />
      </div>

      <div className={s.juego}>
        {!fin && <Juego key={ronda} ronda={ronda} terminar={terminar} decir={nar.say} sfx={sfx} />}
        {fin && (
          <div className={s.final}>
            <Confeti />
            <Personaje id={meta.personaje} expresion="feliz" size="min(55vw, 220px)" />
            <div className={s.botones}>
              <CrayonButton
                size="grande"
                color={meta.color}
                scribble={meta.colorOscuro}
                icon={<IconoRepetir size={30} />}
                onClick={() => {
                  setFin(false)
                  setRonda((r) => r + 1)
                }}
              >
                Jugar otra vez
              </CrayonButton>
              <CrayonButton size="grande" onClick={() => nav(`/${meta.id}`)}>
                Volver con {meta.nombrePersonaje}
              </CrayonButton>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
