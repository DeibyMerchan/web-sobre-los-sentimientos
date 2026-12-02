import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from '../../core/router'
import { Personaje } from '../../components/characters/Personajes'
import { RoughFrame } from '../../components/rough/RoughFrame'
import { CrayonButton } from '../../components/ui/CrayonButton'
import { IconoAnterior, IconoRepetir, IconoSiguiente, IconoPlay } from '../../components/ui/Iconos'
import { Confeti, SpeechBubble } from '../../components/ui/Piezas'
import { audio } from '../../core/audio/engine'
import { useNarrator } from '../../core/audio/hooks'
import { ganarEstrella } from '../../core/progress'
import type { SentimientoMeta } from '../../feelings/types'
import type { Story } from './types'
import s from './story.module.css'

type Paso = 'portada' | number | 'fin'

/**
 * Reproductor de cuentos: portada → escenas narradas e interactivas → final.
 * Las escenas se dibujan en un escenario 2:3 que se adapta a la pantalla.
 */
export function StoryPlayer({ story, meta }: { story: Story; meta: SentimientoMeta }) {
  const nav = useNavigate()
  const nar = useNarrator()
  const [paso, setPaso] = useState<Paso>('portada')
  const [dir, setDir] = useState(1)
  const [linea, setLinea] = useState(-1)
  const [hechas, setHechas] = useState<Record<string, true>>({})
  const sesion = useRef(0)

  const escena = typeof paso === 'number' ? story.escenas[paso] : null
  const totalLineas = escena?.narracion.length ?? 0
  const narrando = escena !== null && linea >= 0 && linea < totalLineas
  const completada = escena ? !escena.esperaInteraccion || !!hechas[escena.id] : true
  const listo = escena !== null && linea >= totalLineas && completada

  const leerEscena = useCallback(
    async (idx: number) => {
      const my = ++sesion.current
      const esc = story.escenas[idx]
      setLinea(-1)
      await new Promise((r) => setTimeout(r, 450))
      if (sesion.current !== my) return
      if (esc.sfxEntrada) audio.sfx(esc.sfxEntrada)
      for (let i = 0; i < esc.narracion.length; i++) {
        if (sesion.current !== my) return
        setLinea(i)
        await nar.say(esc.narracion[i])
      }
      if (sesion.current === my) setLinea(esc.narracion.length)
    },
    [story, nar.say],
  )

  useEffect(() => {
    if (typeof paso === 'number') void leerEscena(paso)
    else if (paso === 'fin') {
      sesion.current++
      ganarEstrella(meta.id, 'cuento')
      audio.sfx('estrella')
      if (story.final) void nar.say(story.final)
    }
    return () => {
      sesion.current++
      nar.stop()
    }
  }, [paso, leerEscena, meta.id, story.final, nar.say, nar.stop])

  const ir = (nuevo: Paso, d: number) => {
    setDir(d)
    audio.sfx('pagina')
    setPaso(nuevo)
  }
  const siguiente = () => {
    if (paso === 'portada') return ir(0, 1)
    if (typeof paso === 'number') ir(paso + 1 < story.escenas.length ? paso + 1 : 'fin', 1)
  }
  const anterior = () => {
    if (typeof paso === 'number') ir(paso > 0 ? paso - 1 : 'portada', -1)
  }

  const decir = nar.say
  const sfx = useCallback((n: Parameters<typeof audio.sfx>[0]) => audio.sfx(n), [])
  const completar = useCallback(() => {
    if (!escena) return
    setHechas((h) => (h[escena.id] ? h : { ...h, [escena.id]: true }))
  }, [escena])

  const vars = { '--c': meta.color, '--c-osc': meta.colorOscuro, '--c-claro': meta.colorClaro } as CSSProperties

  return (
    <div className={s.reproductor} style={vars}>
      <div className={s.escenarioMarco}>
        <RoughFrame w={200} h={300} fill="var(--papel)" seed={31} strokeWidth={4} />
        <div className={s.escenario}>
          <div key={String(paso)} className={`${s.capa} ${dir > 0 ? s.entraDerecha : s.entraIzquierda}`}>
              {paso === 'portada' && <story.Portada />}
              {escena && (
                <escena.Escena
                  linea={linea}
                  narrando={narrando}
                  completar={completar}
                  completada={completada}
                  decir={decir}
                  sfx={sfx}
                />
              )}
              {paso === 'fin' && (
                <div className={s.fin}>
                  <Personaje id={meta.personaje} expresion="feliz" size="70%" />
                  <h2 className={s.finTitulo}>¡Fin!</h2>
                </div>
              )}
          </div>
        </div>
      </div>

      <div className={s.abajo}>
        {paso === 'portada' && (
          <>
            <h1 className={s.titulo}>{story.titulo}</h1>
            <CrayonButton size="grande" color={meta.color} scribble={meta.colorOscuro} icon={<IconoPlay size={34} />} pulse onClick={siguiente} sfx="inicio">
              ¡Empezar el cuento!
            </CrayonButton>
          </>
        )}

        {escena && (
          <>
            <SpeechBubble
              className={s.subtitulo}
              texto={nar.line?.text ?? escena.narracion[0]?.text ?? ''}
              leido={nar.speaking ? nar.charIndex : undefined}
            />
            {!completada && linea >= totalLineas && escena.pista && <p className={s.pista}>👆 {escena.pista}</p>}
            <div className={s.controles}>
              <CrayonButton size="redondo" seed={41} icon={<IconoAnterior size={30} />} aria-label="Página anterior" onClick={anterior} sfx={null} />
              <CrayonButton
                size="redondo"
                seed={42}
                icon={<IconoRepetir size={30} />}
                aria-label="Escuchar otra vez"
                onClick={() => typeof paso === 'number' && void leerEscena(paso)}
              />
              <CrayonButton
                size="redondo"
                className={s.siguiente}
                seed={43}
                color={completada ? meta.color : '#e6e0d4'}
                scribble={completada ? meta.colorOscuro : undefined}
                icon={<IconoSiguiente size={36} />}
                aria-label="Página siguiente"
                disabled={!completada}
                pulse={listo}
                onClick={siguiente}
                sfx={null}
              />
            </div>
            <div className={s.puntos} aria-label={`Página ${(paso as number) + 1} de ${story.escenas.length}`}>
              {story.escenas.map((e, i) => (
                <i key={e.id} className={i === paso ? s.puntoActivo : i < (paso as number) ? s.puntoVisto : undefined} />
              ))}
            </div>
          </>
        )}

        {paso === 'fin' && (
          <>
            <Confeti />
            {story.final && <SpeechBubble className={s.subtitulo} texto={story.final.text} leido={nar.speaking ? nar.charIndex : undefined} />}
            <div className={s.botonesFin}>
              <CrayonButton size="grande" color={meta.color} scribble={meta.colorOscuro} icon={<IconoRepetir size={30} />} onClick={() => ir('portada', -1)}>
                Otra vez
              </CrayonButton>
              <CrayonButton size="grande" color="var(--papel)" onClick={() => nav(`/${meta.id}`)}>
                Volver con {meta.nombrePersonaje}
              </CrayonButton>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
