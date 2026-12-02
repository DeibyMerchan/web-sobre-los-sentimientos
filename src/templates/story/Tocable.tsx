import { useState, type ReactNode } from 'react'
import { audio, type SfxName } from '../../core/audio/engine'
import s from './tocable.module.css'

/**
 * Envuelve cualquier dibujo dentro de un <svg> para que se pueda tocar.
 * Al tocarlo: suena un efecto, hace una animación y llama a `onToque`.
 *
 *   <Tocable x={200} y={300} efecto="salto" onToque={() => props.completar()}>
 *     <Sol size={120} />  // o cualquier <g>
 *   </Tocable>
 */
type Props = {
  children: ReactNode
  onToque?: () => void
  sfx?: SfxName | null
  efecto?: 'salto' | 'giro' | 'brillo' | 'temblor'
  /** Muestra un anillo que late para invitar a tocar */
  invitar?: boolean
  etiqueta?: string
  x?: number
  y?: number
  /** Radio del anillo de invitación */
  radio?: number
}

export function Tocable({ children, onToque, sfx = 'pop', efecto = 'salto', invitar, etiqueta, x = 0, y = 0, radio = 60 }: Props) {
  const [n, setN] = useState(0)
  return (
    <g
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-label={etiqueta}
      className={s.tocable}
      onPointerDown={(e) => {
        e.preventDefault()
        if (sfx) audio.sfx(sfx)
        setN((v) => v + 1)
        onToque?.()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (sfx) audio.sfx(sfx)
          setN((v) => v + 1)
          onToque?.()
        }
      }}
    >
      {invitar && <circle r={radio} className={s.invitar} />}
      <g key={n} className={n > 0 ? s[efecto] : undefined}>
        {children}
      </g>
    </g>
  )
}
