import { Nube, Pasto } from '../../../components/scenery/Elementos'
import s from '../alegria.module.css'

const T = '#3b2f2f'

/** Colinas + pasto de fondo del patio */
export function Patio({ cielo = '#bfe6ff', gris = false }: { cielo?: string; gris?: boolean }) {
  return (
    <>
      <rect width="400" height="600" fill={cielo} />
      <g className={s.nube}><Nube x={30} y={90} escala={1.1} /></g>
      <g className={s.nube} style={{ animationDelay: '-6s' }}><Nube x={250} y={150} escala={0.9} /></g>
      <path d="M0 470 Q100 400 200 450 T400 430 V600 H0Z" fill="#9bdc7a" stroke={T} strokeWidth={3.5} />
      <Pasto y={480} ancho={400} />
      {gris && <rect width="400" height="600" fill="#9e9a94" opacity={0.55} />}
    </>
  )
}

/** Globo con hilo */
export function Globo({ x, y, color, escala = 1, flota = false }: { x: number; y: number; color: string; escala?: number; flota?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <g className={flota ? s.flota : undefined} style={flota ? { animationDelay: `${(x % 7) * -0.4}s` } : undefined}>
        <path d="M0 40 q-6 30 4 60" stroke={T} strokeWidth={2.5} fill="none" />
        <ellipse cy={0} rx={30} ry={38} fill={color} stroke={T} strokeWidth={3.5} />
        <path d="M-4 38 l4 8 l4 -8z" fill={color} stroke={T} strokeWidth={3} strokeLinejoin="round" />
        <path d="M-17 -14 q4 -14 14 -18" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    </g>
  )
}

/** Guirnalda de banderines */
export function Guirnalda({ y = 60, colores }: { y?: number; colores?: string[] }) {
  const c = colores ?? ['#ff5e57', '#ffc93c', '#5cc98b', '#4d96ff', '#9b72cf', '#ff9ecb']
  return (
    <g>
      <path d={`M-10 ${y} Q200 ${y + 70} 410 ${y}`} stroke={T} strokeWidth={3} fill="none" />
      {Array.from({ length: 10 }, (_, i) => {
        const t = (i + 0.5) / 10
        const x = -10 + 420 * t
        const yy = y + 70 * 2 * t * (1 - t) * 1 // curva cuadrática aproximada
        return <path key={i} d={`M${x - 14} ${yy} h28 l-14 30 z`} fill={c[i % c.length]} stroke={T} strokeWidth={2.5} strokeLinejoin="round" />
      })}
    </g>
  )
}

/** Flor dormida (capullo) o florecida con carita */
export function FlorFiesta({ x, y, color, abierta }: { x: number; y: number; color: string; abierta: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={abierta ? 'M0 0 V-70' : 'M0 0 V-50 q-6 -8 -16 -4'} stroke="#4f9e34" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M0 -14 q-26 -6 -34 -22 q24 -2 34 22z M0 -22 q26 -4 34 -20 q-24 -2 -34 20z" fill="#7bc950" stroke={T} strokeWidth={2.5} strokeLinejoin="round" />
      {abierta ? (
        <g className={s.brota} transform="translate(0 -78)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cy={-22} rx={13} ry={20} fill={color} stroke={T} strokeWidth={3} transform={`rotate(${a})`} />
          ))}
          <circle r={16} fill="#ffd23f" stroke={T} strokeWidth={3} />
          <circle cx={-5} cy={-2} r={2.4} fill={T} />
          <circle cx={5} cy={-2} r={2.4} fill={T} />
          <path d="M-5 5 q5 5 10 0" stroke={T} strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g transform="translate(-18 -56) rotate(-30)">
          <ellipse rx={13} ry={20} fill="#c7c1b8" stroke={T} strokeWidth={3} />
          <path d="M-5 -6 q5 14 0 24" stroke={T} strokeWidth={2} fill="none" opacity={0.5} />
        </g>
      )}
    </g>
  )
}
