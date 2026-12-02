import { memo, useMemo } from 'react'
import { Arbol, Cerca, Columpio, Nube, Pasto, Tobogan } from '../../../components/scenery/Elementos'
import s from '../tristeza.module.css'

/** Piezas de dibujo propias de la Tristeza (para usar dentro de un <svg viewBox="0 0 400 600">). */
const T = '#3b2f2f'

/** Cielo: de azul claro (0) a gris de tormenta (1) */
export function Cielo({ gris = 0, alto = 600 }: { gris?: number; alto?: number }) {
  return (
    <>
      <rect width="400" height={alto} fill="#bfe6ff" />
      <rect width="400" height={alto} fill="#8796ad" opacity={gris} className={s.desvanecer} />
    </>
  )
}

/**
 * Lluvia en un solo <path> (muy liviano): las gotas se repiten cada 100 unidades
 * y el grupo se desliza hacia abajo en bucle.
 */
export const Lluvia = memo(function Lluvia({
  cantidad = 14,
  alto = 600,
  color = '#5aa2ff',
  lenta,
  opacidad = 0.8,
}: {
  cantidad?: number
  alto?: number
  color?: string
  lenta?: boolean
  opacidad?: number
}) {
  const d = useMemo(() => {
    let seed = 11
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const banda: [number, number][] = Array.from({ length: cantidad }, (_, i) => [(i + rnd() * 0.8) * (400 / cantidad), rnd() * 100])
    let path = ''
    for (let fila = -1; fila <= Math.ceil(alto / 100); fila++) {
      for (const [x, y] of banda) path += `M${x.toFixed(1)} ${(y + fila * 100).toFixed(1)} l-3 14 `
    }
    return path
  }, [cantidad, alto])
  return (
    <g opacity={opacidad} pointerEvents="none" className={s.desvanecer}>
      <path d={d} stroke={color} strokeWidth={3.5} strokeLinecap="round" className={lenta ? s.lluviaLenta : s.lluvia} />
    </g>
  )
})

/** Nube grande (de lluvia o blanca) */
export function NubeGrande({ x = 0, y = 0, escala = 2.6, gris = true }: { x?: number; y?: number; escala?: number; gris?: boolean }) {
  return <Nube x={x} y={y} escala={escala} color={gris ? '#c9d3e0' : '#fff'} />
}

/** Fondo del patio de la escuela */
export function Patio({ gris = 0, conColumpio = true, conTobogan = true }: { gris?: number; conColumpio?: boolean; conTobogan?: boolean }) {
  return (
    <>
      <Cielo gris={gris} />
      <Arbol x={60} y={470} />
      {conColumpio && <Columpio x={330} y={470} />}
      {conTobogan && <Tobogan x={220} y={470} escala={0.8} />}
      <Cerca x={0} y={478} ancho={400} />
      <Pasto y={470} ancho={400} />
    </>
  )
}

/** Charco en el pasto */
export function Charco({ x = 200, y = 520, rx = 150, ry = 34 }: { x?: number; y?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#7fb6f0" stroke={T} strokeWidth={3.5} />
      <path d={`M${x - rx * 0.6} ${y - 6} q20 -8 40 0 M${x + rx * 0.15} ${y + 8} q20 -8 40 0`} stroke="#d6ecff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  )
}

export type ColoresBarco = { casco: string; vela: string; bandera: string }
export const BARCO_VIEJO: ColoresBarco = { casco: '#ff9f43', vela: '#fff4c2', bandera: '#5cc98b' }
export const BARCO_NUEVO: ColoresBarco = { casco: '#4d96ff', vela: '#ffc93c', bandera: '#ff5e57' }

/** Barquito de papel. (0,0) es el centro de la base del casco. */
export const Barquito = memo(function Barquito({
  x = 0,
  y = 0,
  escala = 1,
  colores = BARCO_VIEJO,
  roto,
  className,
}: {
  x?: number
  y?: number
  escala?: number
  colores?: ColoresBarco
  roto?: boolean
  className?: string
}) {
  if (roto) {
    return (
      <g transform={`translate(${x} ${y}) scale(${escala})`}>
        <g className={className} transform="rotate(18)">
          <path d="M-44 -4 L-30 -24 L-10 -14 L6 -30 L22 -16 L40 -26 L34 2 Q0 12 -36 6 Z" fill={colores.casco} stroke={T} strokeWidth={3} strokeLinejoin="round" opacity={0.85} />
          <path d="M-6 -16 L-14 -50 L14 -34 Z" fill={colores.vela} stroke={T} strokeWidth={3} strokeLinejoin="round" opacity={0.8} />
          <path d="M-30 -12 l10 6 M8 -14 l10 8" stroke={T} strokeWidth={2} opacity={0.5} />
        </g>
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <g className={className}>
        <path d="M0 -24 V-92" stroke={T} strokeWidth={3.5} strokeLinecap="round" />
        <path d="M2 -90 L26 -84 L2 -76 Z" fill={colores.bandera} stroke={T} strokeWidth={2.5} strokeLinejoin="round" className={s.pintar} />
        <path d="M-4 -30 L-4 -86 L-40 -30 Z" fill={colores.vela} stroke={T} strokeWidth={3} strokeLinejoin="round" className={s.pintar} />
        <path d="M4 -30 L4 -72 L32 -30 Z" fill={colores.vela} stroke={T} strokeWidth={3} strokeLinejoin="round" className={s.pintar} />
        <path d="M-56 -30 H56 L36 0 H-36 Z" fill={colores.casco} stroke={T} strokeWidth={3.5} strokeLinejoin="round" className={s.pintar} />
        <path d="M-40 -20 H34" stroke="#fff" strokeWidth={3} opacity={0.5} strokeLinecap="round" />
      </g>
    </g>
  )
})

/** Hoja enorme que sirve de paraguas */
export function HojaGrande({ x = 0, y = 0, escala = 1 }: { x?: number; y?: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path d="M0 0 Q6 90 -4 170" stroke="#4f9e34" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M-130 20 Q-120 -60 0 -70 Q120 -60 130 20 Q90 0 60 14 Q30 -4 0 12 Q-30 -4 -60 14 Q-90 0 -130 20 Z" fill="#5cc98b" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -66 V8 M-60 10 Q-40 -30 -6 -50 M60 10 Q40 -30 6 -50" stroke="#3f8a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Arbusto redondo (para esconderse) */
export function Arbusto({ x = 0, y = 0, escala = 1 }: { x?: number; y?: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path
        d="M-80 0 C-100 -10 -96 -50 -64 -50 C-64 -86 -20 -96 -2 -70 C14 -100 66 -90 62 -54 C96 -56 104 -8 80 0 Z"
        fill="#4fb36a"
        stroke={T}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M-50 -40 q10 -14 26 -12 M20 -60 q14 -8 26 0" stroke="#8fdca2" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={-30} cy={-20} r={6} fill="#ff9ecb" stroke={T} strokeWidth={2} />
      <circle cx={40} cy={-26} r={6} fill="#ff9ecb" stroke={T} strokeWidth={2} />
    </g>
  )
}

/** Banco del patio */
export function Banco({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-110 -40 V0 M110 -40 V0 M-90 -40 V0 M90 -40 V0" stroke={T} strokeWidth={5} strokeLinecap="round" />
      <rect x={-130} y={-50} width={260} height={18} rx={6} fill="#ff9f43" stroke={T} strokeWidth={3.5} />
      <rect x={-130} y={-96} width={260} height={16} rx={6} fill="#ff9f43" stroke={T} strokeWidth={3.5} />
      <path d="M-110 -80 V-50 M110 -80 V-50" stroke={T} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

/** Gota grande de lluvia (tocable en el cuento) */
export function GotaDeLluvia({ color = '#7fc4ff', escala = 1 }: { color?: string; escala?: number }) {
  return (
    <g transform={`scale(${escala})`}>
      <path d="M0 -30 C6 -16 22 0 22 12 A22 22 0 0 1 -22 12 C-22 0 -6 -16 0 -30 Z" fill={color} stroke={T} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-10 6 q2 -10 8 -16" stroke="#e6f3ff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Corazón dibujado */
export function Corazon({ x = 0, y = 0, escala = 1, color = '#ff6b8b' }: { x?: number; y?: number; escala?: number; color?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${escala})`}
      d="M0 20 C-30 0 -22 -24 0 -10 C22 -24 30 0 0 20 Z"
      fill={color}
      stroke={T}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  )
}
