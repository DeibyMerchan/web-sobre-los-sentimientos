import type { CSSProperties } from 'react'
import { Cara, type Expresion } from '../../../components/characters/Personajes'
import { Garabato, Nube, Pasto, Flor } from '../../../components/scenery/Elementos'
import c from '../calma.module.css'

const T = '#3b2f2f'

/** Tortu dibujada a mano para poder esconder la cabeza en el caparazón. Caja de 200×200. */
export function TortuDibujo({
  x = 0,
  y = 0,
  size = 200,
  dentro = false,
  expresion = 'tranquilo',
}: {
  x?: number
  y?: number
  size?: number
  dentro?: boolean
  expresion?: Expresion
}) {
  const e = dentro ? 'tranquilo' : expresion
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 200})`}>
      <g className={c.respira}>
        <g className={`${c.cola} ${dentro ? c.colaDentro : ''}`}>
          <path d="M24 146 q-14 2 -16 -8 q10 -6 22 0" fill="#8ad9a8" stroke={T} strokeWidth={4} strokeLinejoin="round" />
        </g>
        <g className={`${c.cabeza} ${dentro ? c.cabezaDentro : ''}`}>
          <circle cx="160" cy="112" r="34" fill="#8ad9a8" stroke={T} strokeWidth={4.5} />
          <Cara x={162} y={112} escala={0.62} expresion={e} mejillas="#ff9fb0" />
        </g>
        <g className={`${c.patas} ${dentro ? c.patasDentro : ''}`}>
          <ellipse cx="58" cy="160" rx="16" ry="12" fill="#8ad9a8" stroke={T} strokeWidth={4} />
          <ellipse cx="122" cy="162" rx="16" ry="12" fill="#8ad9a8" stroke={T} strokeWidth={4} />
        </g>
        <path d="M20 150 C20 92 56 62 92 62 C130 62 160 92 160 150 Z" fill="#3fb47a" stroke={T} strokeWidth={4.5} strokeLinejoin="round" />
        <path
          d="M92 78 l18 12 v22 l-18 12 l-18 -12 v-22 z M52 104 l14 8 v18 M132 104 l-14 8 v18 M74 112 l-22 -8 M110 112 l22 -8 M92 124 v24"
          fill="none"
          stroke="#1f7a4c"
          strokeWidth={4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M14 150 h152" stroke={T} strokeWidth={4.5} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** Fondo de jardín con pasto, flores, nubes lentas y hojas que vuelan con la brisa. */
export function Jardin({ cielo = '#cdeeff', hojas = true }: { cielo?: string; hojas?: boolean }) {
  return (
    <>
      <rect width="400" height="600" fill={cielo} />
      <g className={c.nubeLenta}>
        <Nube x={30} y={60} escala={1.3} />
      </g>
      <g className={c.nubeLenta} style={{ animationDelay: '-9s' }}>
        <Nube x={230} y={120} escala={1} />
      </g>
      {hojas &&
        [0, 1, 2].map((i) => (
          <g key={i} className={c.hoja} style={{ '--dur': `${10 + i * 3}s`, '--retraso': `${i * 3.5}s` } as CSSProperties}>
            <path d={`M${-20} ${180 + i * 60} q8 -12 18 -4 q-6 12 -18 4 z`} fill="#8ad98a" stroke={T} strokeWidth={2.5} strokeLinejoin="round" />
          </g>
        ))}
      <Pasto y={450} ancho={400} />
      <Flor x={34} y={560} />
      <Flor x={366} y={548} color="#ffc93c" />
      <Flor x={310} y={580} color="#b79bf0" />
    </>
  )
}

/** Corazón que late. `ritmo` en segundos por latido. */
export function Corazon({ x, y, escala = 2, ritmo = 1.2 }: { x: number; y: number; escala?: number; ritmo?: number }) {
  return (
    <g className={c.corazon} style={{ '--ritmo': `${ritmo}s` } as CSSProperties}>
      <Garabato tipo="corazon" x={x} y={y} escala={escala} color="#ff6f7d" />
    </g>
  )
}
