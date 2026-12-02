import { useEffect, useState, type ReactNode } from 'react'
import type { NarrationLine } from '../../core/audio/narrator'
import { RoughFrame } from '../../components/rough/RoughFrame'
import type { ActivityProps } from './types'
import s from './activity.module.css'

export type OpcionElegir = {
  id: string
  /** Dibujo de la opción (personaje, cara, objeto…) */
  contenido: ReactNode
  /** Texto corto debajo y para lectores de pantalla */
  etiqueta: string
  correcta?: boolean
}

export type RondaElegir = {
  pregunta: NarrationLine
  opciones: OpcionElegir[]
  /** Dibujo grande opcional sobre las opciones (p. ej. una situación) */
  escena?: ReactNode
  /** Se dice al fallar (si no, "¡Casi! Intenta otra vez") */
  pista?: NarrationLine | string
  /** Se dice al acertar */
  acierto?: NarrationLine | string
}

/**
 * Actividad de elegir la respuesta correcta tocando una tarjeta.
 * Uso: Juego: (p) => <Elegir {...p} rondas={RONDAS} />
 */
export function Elegir({ rondas, terminar, decir, sfx }: ActivityProps & { rondas: RondaElegir[] }) {
  const [i, setI] = useState(0)
  const [mal, setMal] = useState<string | null>(null)
  const [bien, setBien] = useState<string | null>(null)
  const ronda = rondas[i]

  useEffect(() => {
    if (i === 0) return // la primera pregunta la presenta la instrucción de la actividad
    void decir(ronda.pregunta)
  }, [i, ronda, decir])

  const elegir = async (o: OpcionElegir) => {
    if (bien) return
    if (o.correcta) {
      sfx('bien')
      setBien(o.id)
      setMal(null)
      await decir(ronda.acierto ?? '¡Sí! ¡Muy bien!')
      if (i + 1 < rondas.length) {
        setBien(null)
        setI(i + 1)
      } else terminar()
    } else {
      sfx('ups')
      setMal(o.id)
      void decir(ronda.pista ?? '¡Casi! Intenta otra vez.')
    }
  }

  return (
    <div className={s.elegir}>
      {ronda.escena && <div className={s.escenaElegir}>{ronda.escena}</div>}
      <p className={s.pregunta}>{ronda.pregunta.text}</p>
      <div className={s.opciones} data-n={ronda.opciones.length}>
        {ronda.opciones.map((o, k) => (
          <button
            key={`${i}-${o.id}`}
            type="button"
            className={[s.opcion, mal === o.id ? s.opcionMal : '', bien === o.id ? s.opcionBien : ''].join(' ')}
            onClick={() => void elegir(o)}
            aria-label={o.etiqueta}
          >
            <RoughFrame w={150} h={170} fill={bien === o.id ? 'var(--c-claro)' : '#fff'} seed={70 + k} />
            <span className={s.opcionDibujo}>{o.contenido}</span>
            <span className={s.opcionTexto}>{o.etiqueta}</span>
          </button>
        ))}
      </div>
      <p className={s.contador}>
        {i + 1} / {rondas.length}
      </p>
    </div>
  )
}
