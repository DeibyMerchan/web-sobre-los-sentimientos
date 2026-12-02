import { memo } from 'react'

/**
 * Piezas de escenario para usar DENTRO de un <svg> (cuentos, fondos, actividades).
 * Todas aceptan x, y, escala. Estilo: contorno de crayón + colores de témpera.
 */
const T = '#3b2f2f'
type G = { x?: number; y?: number; escala?: number; className?: string }
const tr = ({ x = 0, y = 0, escala = 1 }: G) => `translate(${x} ${y}) scale(${escala})`

export const Nube = memo(function Nube(p: G & { color?: string }) {
  return (
    <g transform={tr(p)} className={p.className}>
      <path
        d="M10 50 C-6 50 -6 26 12 26 C12 6 40 2 48 18 C56 0 88 4 88 24 C108 22 112 50 92 50 Z"
        fill={p.color ?? '#fff'}
        stroke={T}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path d="M22 30 q6 -8 14 -6" stroke="#dcefff" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  )
})

export const SolDibujo = memo(function SolDibujo(p: G) {
  return (
    <g transform={tr(p)} className={p.className}>
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d="M0 -46 v-16" stroke="#ffb020" strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 36})`} />
      ))}
      <circle r={36} fill="#ffd23f" stroke={T} strokeWidth={3.5} />
    </g>
  )
})

export const Luna = memo(function Luna(p: G) {
  return (
    <g transform={tr(p)} className={p.className}>
      <path d="M10 -34 A36 36 0 1 0 34 14 A28 28 0 1 1 10 -34 Z" fill="#fff4c2" stroke={T} strokeWidth={3.5} strokeLinejoin="round" />
    </g>
  )
})

export const Arcoiris = memo(function Arcoiris(p: G) {
  const colores = ['#ff5e57', '#ff9f43', '#ffc93c', '#5cc98b', '#4d96ff', '#9b72cf']
  return (
    <g transform={tr(p)} className={p.className} fill="none" strokeLinecap="round">
      {colores.map((c, i) => (
        <path key={c} d={`M${-100 + i * 10} 0 A${100 - i * 10} ${100 - i * 10} 0 0 1 ${100 - i * 10} 0`} stroke={c} strokeWidth={10} />
      ))}
    </g>
  )
})

export const Arbol = memo(function Arbol(p: G & { copa?: string }) {
  return (
    <g transform={tr(p)} className={p.className}>
      <path d="M-8 0 L-6 -60 Q0 -66 6 -60 L8 0 Z" fill="#a5673f" stroke={T} strokeWidth={3.5} strokeLinejoin="round" />
      <path
        d="M-40 -60 C-62 -64 -60 -100 -36 -100 C-40 -130 0 -140 10 -118 C30 -136 64 -112 48 -92 C70 -84 60 -52 36 -58 C24 -44 -24 -44 -40 -60 Z"
        fill={p.copa ?? '#5cc98b'}
        stroke={T}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path d="M-24 -96 q8 -10 18 -8 M14 -84 q10 -6 18 0" stroke="#9be3b8" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={-18} cy={-76} r={5} fill="#ff5e57" stroke={T} strokeWidth={2} />
      <circle cx={22} cy={-104} r={5} fill="#ff5e57" stroke={T} strokeWidth={2} />
    </g>
  )
})

export const Columpio = memo(function Columpio(p: G & { animado?: boolean }) {
  return (
    <g transform={tr(p)} className={p.className}>
      <path d="M-50 0 L-34 -90 L34 -90 L50 0 M-34 -90 L-22 0 M34 -90 L22 0" stroke="#e85d75" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-50 0 L-34 -90 L34 -90 L50 0" stroke={T} strokeWidth={2} fill="none" opacity={0.4} />
      <g className={p.animado ? 'escenario-columpio' : undefined} style={{ transformOrigin: '0px -88px' }}>
        <path d="M-12 -88 V-28 M12 -88 V-28" stroke={T} strokeWidth={2.5} />
        <rect x={-18} y={-30} width={36} height={8} rx={3} fill="#ffc93c" stroke={T} strokeWidth={3} />
      </g>
    </g>
  )
})

export const Tobogan = memo(function Tobogan(p: G) {
  return (
    <g transform={tr(p)} className={p.className}>
      <path d="M-40 0 V-80 M-20 0 V-80" stroke="#4d96ff" strokeWidth={6} strokeLinecap="round" />
      {[-64, -48, -32, -16].map((y) => (
        <path key={y} d={`M-40 ${y} H-20`} stroke="#4d96ff" strokeWidth={4} strokeLinecap="round" />
      ))}
      <path d="M-44 -82 H-16 C10 -82 20 -10 60 -4 L62 4 C14 2 4 -66 -16 -70 H-44 Z" fill="#ff9f43" stroke={T} strokeWidth={3.5} strokeLinejoin="round" />
    </g>
  )
})

export const Cerca = memo(function Cerca(p: G & { ancho?: number }) {
  const ancho = p.ancho ?? 400
  const n = Math.ceil(ancho / 26)
  const colores = ['#ff5e57', '#ffc93c', '#5cc98b', '#4d96ff', '#9b72cf']
  return (
    <g transform={tr(p)} className={p.className}>
      <path d={`M0 -22 H${ancho} M0 -10 H${ancho}`} stroke={T} strokeWidth={3} />
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d={`M${i * 26 + 4} 0 V-34 L${i * 26 + 11} -44 L${i * 26 + 18} -34 V0 Z`}
          fill={colores[i % colores.length]}
          stroke={T}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      ))}
    </g>
  )
})

export const Flor = memo(function Flor(p: G & { color?: string }) {
  return (
    <g transform={tr(p)} className={p.className}>
      <path d="M0 0 V-22" stroke="#4f9e34" strokeWidth={3} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-32} rx={5} ry={8} fill={p.color ?? '#ff9ecb'} stroke={T} strokeWidth={2} transform={`rotate(${a} 0 -24)`} />
      ))}
      <circle cy={-24} r={4} fill="#ffc93c" stroke={T} strokeWidth={2} />
    </g>
  )
})

export const Pelota = memo(function Pelota(p: G) {
  return (
    <g transform={tr(p)} className={p.className}>
      <circle r={16} fill="#fff" stroke={T} strokeWidth={3} />
      <path d="M-16 0 A16 16 0 0 1 16 0 Z" fill="#ff5e57" />
      <path d="M-6 -16 C-10 -4 -10 4 -6 16" stroke="#4d96ff" strokeWidth={5} fill="none" />
      <circle r={16} fill="none" stroke={T} strokeWidth={3} />
    </g>
  )
})

/** Crayón suelto (decoración y botones) */
export const Crayon = memo(function Crayon(p: G & { color?: string; rot?: number }) {
  return (
    <g transform={`${tr(p)} rotate(${p.rot ?? 0})`} className={p.className}>
      <path d="M-30 -7 H22 L34 0 L22 7 H-30 Z" fill={p.color ?? '#ff5e57'} stroke={T} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-20 -7 V7 M12 -7 V7" stroke={T} strokeWidth={2} opacity={0.5} />
      <path d="M22 -7 L34 0 L22 7" fill="#fff" fillOpacity={0.35} />
    </g>
  )
})

/** Garabatos infantiles: estrella, corazón y espiral */
export const Garabato = memo(function Garabato(p: G & { tipo: 'estrella' | 'corazon' | 'espiral'; color?: string }) {
  const c = p.color ?? '#ff9ecb'
  const d =
    p.tipo === 'estrella'
      ? 'M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z'
      : p.tipo === 'corazon'
        ? 'M0 12 C-18 0 -12 -14 0 -6 C12 -14 18 0 0 12 Z'
        : 'M0 0 q4 -6 8 0 q2 10 -10 10 q-14 -2 -12 -14 q4 -16 22 -12'
  return (
    <path
      transform={tr(p)}
      className={p.className}
      d={d}
      fill={p.tipo === 'espiral' ? 'none' : c}
      stroke={p.tipo === 'espiral' ? c : T}
      strokeWidth={p.tipo === 'espiral' ? 3.5 : 2.5}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  )
})

/** Suelo de pasto ondulado (ocupa todo el ancho dado) */
export const Pasto = memo(function Pasto(p: G & { ancho?: number; color?: string; colorOscuro?: string }) {
  const a = p.ancho ?? 400
  return (
    <g transform={tr(p)} className={p.className}>
      <path d={`M0 10 Q${a * 0.25} -12 ${a * 0.5} 6 T${a} 2 V200 H0 Z`} fill={p.color ?? '#7bc950'} stroke={T} strokeWidth={3.5} />
      {Array.from({ length: Math.floor(a / 34) }, (_, i) => (
        <path key={i} d={`M${i * 34 + 14} ${34 + (i % 3) * 18} l4 -10 l4 10`} stroke={p.colorOscuro ?? '#4f9e34'} strokeWidth={3} fill="none" strokeLinecap="round" />
      ))}
    </g>
  )
})
