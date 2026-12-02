import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { audio, type SfxName } from '../../core/audio/engine'
import { RoughFrame, type RoughShape } from '../rough/RoughFrame'
import s from './ui.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Color de relleno (CSS), p. ej. 'var(--alegria)' */
  color?: string
  /** Color del rayado de crayón */
  scribble?: string
  icon?: ReactNode
  size?: 'normal' | 'grande' | 'redondo'
  shape?: RoughShape
  sfx?: SfxName | null
  seed?: number
  pulse?: boolean
}

/** Botón grande con borde dibujado a mano y relleno de crayón. */
export function CrayonButton({
  color = 'var(--papel)',
  scribble,
  icon,
  size = 'normal',
  shape,
  sfx = 'toque',
  seed = 3,
  pulse,
  className,
  children,
  onClick,
  ...rest
}: Props) {
  const redondo = size === 'redondo'
  return (
    <button
      type="button"
      {...rest}
      className={[s.boton, s[size], pulse ? s.pulso : '', className].filter(Boolean).join(' ')}
      onClick={(e) => {
        if (sfx) audio.sfx(sfx)
        onClick?.(e)
      }}
    >
      <RoughFrame
        w={redondo ? 100 : size === 'grande' ? 320 : 220}
        h={redondo ? 100 : size === 'grande' ? 110 : 80}
        shape={shape ?? (redondo ? 'ellipse' : 'rect')}
        fill={color}
        scribble={scribble}
        seed={seed}
        strokeWidth={3.2}
      />
      <span className={s.contenido}>
        {icon && <span className={s.icono}>{icon}</span>}
        {children && <span className={s.texto}>{children}</span>}
      </span>
    </button>
  )
}
