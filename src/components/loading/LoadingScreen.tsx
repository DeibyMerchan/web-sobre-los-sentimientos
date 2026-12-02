import { useEffect, useState } from 'react'
import { animacionCargando } from './animacionCargando'
import { Lottie } from './Lottie'
import s from './loading.module.css'

const FRASES = ['Sacando los crayones…', 'Pintando el cielo…', 'Inflando las pelotas…', 'Afinando la guitarra…', 'Buscando a los amigos…']

/** Pantalla de carga con pelotas que rebotan (Lottie) y barra de crayón. */
export function LoadingScreen({ progreso, mensaje }: { progreso?: number; mensaje?: string }) {
  const [f, setF] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setF((v) => (v + 1) % FRASES.length), 1600)
    return () => clearInterval(t)
  }, [])

  return (
    <div className={s.carga} role="status" aria-live="polite">
      <Lottie
        data={animacionCargando}
        className={s.lottie}
        fallback={
          <div className={s.pelotasCss}>
            <i />
            <i />
            <i />
          </div>
        }
      />
      <p className={s.frase}>{mensaje ?? FRASES[f]}</p>
      {progreso !== undefined && (
        <div className={s.barra}>
          <div className={s.lleno} style={{ transform: `scaleX(${Math.max(0.04, progreso)})` }} />
        </div>
      )}
    </div>
  )
}
