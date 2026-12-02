import { memo, type CSSProperties } from 'react'
import s from './personajes.module.css'

/**
 * Los cinco amigos de los sentimientos (personajes originales, SVG puro).
 * Cada uno puede poner cualquier cara con `expresion`, así se pueden usar
 * dentro de los cuentos (p. ej. Sol triste, Gotita feliz).
 */
export type Expresion = 'feliz' | 'triste' | 'asustado' | 'enojado' | 'tranquilo' | 'sorprendido'
export type PersonajeId = 'sol' | 'gotita' | 'tembli' | 'chispa' | 'tortu'

type Props = {
  expresion?: Expresion
  size?: number | string
  /** Animación en reposo propia del personaje */
  animado?: boolean
  className?: string
  style?: CSSProperties
  titulo?: string
  /** Posición cuando se usa dentro de otro <svg> (escenas de cuentos) */
  x?: number
  y?: number
}

const TINTA = '#3b2f2f'

/** Cara compartida: ojos, cejas, boca y mejillas según la expresión. */
export const Cara = memo(function Cara({
  x,
  y,
  escala = 1,
  expresion = 'feliz',
  mejillas = '#ff8fa3',
}: {
  x: number
  y: number
  escala?: number
  expresion?: Expresion
  mejillas?: string
}) {
  const ojo = (cx: number) => {
    switch (expresion) {
      case 'tranquilo':
        return <path d={`M${cx - 9} -2 q9 8 18 0`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      case 'asustado':
      case 'sorprendido':
        return (
          <g>
            <circle cx={cx} cy={-2} r={11} fill="#fff" stroke={TINTA} strokeWidth={3.5} />
            <circle cx={cx} cy={0} r={4.5} fill={TINTA} />
          </g>
        )
      default:
        return (
          <g>
            <ellipse cx={cx} cy={-2} rx={7} ry={9} fill={TINTA} />
            <circle cx={cx + 2.5} cy={-5.5} r={2.6} fill="#fff" />
          </g>
        )
    }
  }
  const cejas = () => {
    switch (expresion) {
      case 'triste':
        return <path d="M-30 -18 l14 -6 M30 -18 l-14 -6" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
      case 'enojado':
        return <path d="M-32 -24 l18 9 M32 -24 l-18 9" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
      case 'asustado':
        return <path d="M-30 -24 q8 -8 16 -2 M30 -24 q-8 -8 -16 -2" stroke={TINTA} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      default:
        return null
    }
  }
  const boca = () => {
    switch (expresion) {
      case 'feliz':
        return <path d="M-16 14 q16 20 32 0 z" fill="#c2414b" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      case 'triste':
        return <path d="M-12 24 q12 -12 24 0" stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      case 'asustado':
        return <path d="M-12 20 q4 -5 8 0 t8 0 t8 0" stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" />
      case 'enojado':
        return <path d="M-13 22 q13 -9 26 0" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
      case 'sorprendido':
        return <ellipse cx={0} cy={19} rx={7} ry={9} fill="#c2414b" stroke={TINTA} strokeWidth={4} />
      case 'tranquilo':
        return <path d="M-10 15 q10 9 20 0" stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    }
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {expresion !== 'enojado' && (
        <>
          <ellipse cx={-30} cy={12} rx={9} ry={6} fill={mejillas} opacity={0.75} />
          <ellipse cx={30} cy={12} rx={9} ry={6} fill={mejillas} opacity={0.75} />
        </>
      )}
      {ojo(-18)}
      {ojo(18)}
      {cejas()}
      {boca()}
      {expresion === 'triste' && <path d="M-22 6 q-5 9 0 12 q5 -3 0 -12z" fill="#7fc4ff" stroke={TINTA} strokeWidth={2} />}
    </g>
  )
})

function Svg({ size = 160, className, style, titulo, children, anim, x, y }: Props & { children: React.ReactNode; anim?: string }) {
  return (
    <svg
      x={x}
      y={y}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={[s.personaje, className].filter(Boolean).join(' ')}
      style={style}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
    >
      <g className={anim}>{children}</g>
    </svg>
  )
}

/** Sol — la Alegría */
export const Sol = memo(function Sol({ expresion = 'feliz', animado = true, ...p }: Props) {
  const rayos = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <Svg {...p} anim={animado ? s.flota : undefined}>
      <g className={animado ? s.rayosGiran : undefined} style={{ transformOrigin: '100px 100px' }}>
        {rayos.map((a) => (
          <path
            key={a}
            d="M100 14 L110 38 L90 38 Z"
            fill="#ffb020"
            stroke={TINTA}
            strokeWidth={3.5}
            strokeLinejoin="round"
            transform={`rotate(${a} 100 100)`}
          />
        ))}
      </g>
      <circle cx="100" cy="100" r="58" fill="#ffd23f" stroke={TINTA} strokeWidth={4.5} />
      <path d="M62 82 q8 -22 30 -26" stroke="#fff6c9" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
      <Cara x={100} y={104} expresion={expresion} />
    </Svg>
  )
})

/** Gotita — la Tristeza */
export const Gotita = memo(function Gotita({ expresion = 'triste', animado = true, ...p }: Props) {
  return (
    <Svg {...p} anim={animado ? s.balanceo : undefined}>
      <path
        d="M100 16 C112 46 160 90 160 128 A60 60 0 0 1 40 128 C40 90 88 46 100 16 Z"
        fill="#5aa2ff"
        stroke={TINTA}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M70 104 q4 -24 22 -46" stroke="#cfe6ff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
      <Cara x={100} y={134} expresion={expresion} mejillas="#ff9fb8" escala={0.95} />
    </Svg>
  )
})

/** Tembli — el Miedo (un monstruito peludo y tímido) */
export const Tembli = memo(function Tembli({ expresion = 'asustado', animado = true, ...p }: Props) {
  const pelo = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2
    const r = i % 2 ? 66 : 74
    return `${100 + Math.cos(a) * r},${108 + Math.sin(a) * r * 0.92}`
  }).join(' ')
  return (
    <Svg {...p} anim={animado ? s.tiembla : undefined}>
      <polygon points={pelo} fill="#a685e2" stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M70 26 q-6 -14 4 -18 M128 26 q8 -14 -2 -18" stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx="74" cy="10" r="6" fill="#ffc93c" stroke={TINTA} strokeWidth={3} />
      <circle cx="126" cy="10" r="6" fill="#ffc93c" stroke={TINTA} strokeWidth={3} />
      <path d="M46 150 q-14 8 -10 22 M154 150 q14 8 10 22" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Cara x={100} y={104} expresion={expresion} mejillas="#ff9ecb" />
    </Svg>
  )
})

/** Chispa — el Enojo (con un mechón de fuego y vapor) */
export const Chispa = memo(function Chispa({ expresion = 'enojado', animado = true, ...p }: Props) {
  return (
    <Svg {...p} anim={animado ? s.resopla : undefined}>
      <path
        d="M84 52 C80 30 96 26 92 6 C108 18 116 30 110 46 C120 38 124 28 122 22 C136 38 130 56 120 60 Z"
        fill="#ffb020"
        stroke={TINTA}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <circle cx="100" cy="112" r="62" fill="#ff5e57" stroke={TINTA} strokeWidth={4.5} />
      <path d="M58 96 q6 -26 30 -34" stroke="#ffc2bf" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
      {expresion === 'enojado' && (
        <g className={animado ? s.vapor : undefined} fill="#fff" stroke={TINTA} strokeWidth={3}>
          <circle cx="30" cy="60" r="10" />
          <circle cx="18" cy="44" r="7" />
          <circle cx="170" cy="60" r="10" />
          <circle cx="182" cy="44" r="7" />
        </g>
      )}
      <Cara x={100} y={116} expresion={expresion} mejillas="#ffb3a7" />
    </Svg>
  )
})

/** Tortu — la Calma (una tortuga tranquila) */
export const Tortu = memo(function Tortu({ expresion = 'tranquilo', animado = true, ...p }: Props) {
  return (
    <Svg {...p} anim={animado ? s.respira : undefined}>
      <ellipse cx="58" cy="160" rx="16" ry="12" fill="#8ad9a8" stroke={TINTA} strokeWidth={4} />
      <ellipse cx="122" cy="162" rx="16" ry="12" fill="#8ad9a8" stroke={TINTA} strokeWidth={4} />
      <path d="M24 146 q-14 2 -16 -8 q10 -6 22 0" fill="#8ad9a8" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <path d="M20 150 C20 92 56 62 92 62 C130 62 160 92 160 150 Z" fill="#3fb47a" stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />
      <path
        d="M92 78 l18 12 v22 l-18 12 l-18 -12 v-22 z M52 104 l14 8 v18 M132 104 l-14 8 v18 M74 112 l-22 -8 M110 112 l22 -8 M92 124 v24"
        fill="none"
        stroke="#1f7a4c"
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M14 150 h152" stroke={TINTA} strokeWidth={4.5} strokeLinecap="round" />
      <circle cx="160" cy="112" r="34" fill="#8ad9a8" stroke={TINTA} strokeWidth={4.5} />
      <Cara x={162} y={112} escala={0.62} expresion={expresion} mejillas="#ff9fb0" />
    </Svg>
  )
})

export const PERSONAJES = { sol: Sol, gotita: Gotita, tembli: Tembli, chispa: Chispa, tortu: Tortu } as const

export function Personaje({ id, ...p }: Props & { id: PersonajeId }) {
  const C = PERSONAJES[id]
  return <C {...p} />
}
