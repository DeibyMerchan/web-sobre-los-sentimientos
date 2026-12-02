import { memo, type ReactNode } from 'react'
import { Cerca, Nube, Pasto } from '../../components/scenery/Elementos'
import s from './enojo.module.css'

/**
 * Piezas de dibujo propias de Enojo (para usar DENTRO de un <svg>).
 * Mismo estilo que la base: contorno de crayón y colores planos de témpera.
 */
export const T = '#3b2f2f'

export const AUDIO = {
  musica: '/audio/enojo/musica.mp3',
  cancion: '/audio/enojo/cancion.mp3',
  humo: '/audio/enojo/humo.mp3',
  soplo: '/audio/enojo/soplo.mp3',
  pisoton: '/audio/enojo/pisoton.mp3',
  derrumbe: '/audio/enojo/derrumbe.mp3',
}

export const COLORES_BLOQUE = ['#4d96ff', '#ffc93c', '#5cc98b', '#ff9f43', '#9b72cf', '#ff9ecb']

/** Cielo de atardecer en franjas (como pintado con témpera) + pasto y cerca */
export const FondoAtardecer = memo(function FondoAtardecer({ cerca = true, nubes = true, sol = true }: { cerca?: boolean; nubes?: boolean; sol?: boolean }) {
  return (
    <>
      <rect width="400" height="600" fill="#ffe0b8" />
      <rect y="150" width="400" height="160" fill="#ffc9a3" />
      <rect y="300" width="400" height="200" fill="#ffb199" />
      {sol && (
        <>
          <circle cx="320" cy="330" r="52" fill="#ffd23f" stroke={T} strokeWidth={3.5} />
          <path d="M298 312 q8 -14 24 -16" stroke="#fff6c9" strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      )}
      {nubes && (
        <>
          <Nube x={20} y={60} escala={0.9} color="#fff4ec" />
          <Nube x={250} y={120} escala={0.7} color="#fff4ec" />
        </>
      )}
      {cerca && <Cerca y={470} ancho={400} />}
      <Pasto y={462} ancho={400} />
    </>
  )
})

/** Bloque de juguete con una letra */
export const Bloque = memo(function Bloque({ color, letra }: { color: string; letra?: string }) {
  return (
    <g>
      <rect x={-22} y={-22} width={44} height={44} rx={6} fill={color} stroke={T} strokeWidth={3.5} />
      <rect x={-14} y={-14} width={28} height={28} rx={4} fill="#fff" fillOpacity={0.35} />
      {letra && (
        <text y={9} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill={T}>
          {letra}
        </text>
      )}
    </g>
  )
})

/** Nubecita de vapor (el humo del enojo) */
export const Humo = memo(function Humo({ escala = 1 }: { escala?: number }) {
  return (
    <g transform={`scale(${escala})`}>
      <path
        d="M-18 8 C-30 8 -30 -8 -18 -8 C-18 -22 0 -24 4 -14 C10 -24 28 -20 26 -6 C36 -4 34 10 22 10 Z"
        fill="#eceaf2"
        stroke={T}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path d="M-12 -4 q4 -6 10 -4" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>
  )
})

export type Luz = 'rojo' | 'amarillo' | 'verde'
export const LUCES: { id: Luz; color: string; apagado: string }[] = [
  { id: 'rojo', color: '#ff4d4d', apagado: '#7a3a3a' },
  { id: 'amarillo', color: '#ffd23f', apagado: '#7a6a3a' },
  { id: 'verde', color: '#3fd17a', apagado: '#2f6a49' },
]

/**
 * Semáforo de juguete. `activa` enciende una luz; `onLuz` la vuelve tocable.
 * Dibujado centrado en (0,0), mide 90 × 230.
 */
export function Semaforo({
  activa,
  encendidas = [],
  invitar,
  onLuz,
}: {
  activa?: Luz | null
  encendidas?: Luz[]
  invitar?: Luz | null
  onLuz?: (l: Luz) => void
}) {
  return (
    <g>
      <rect x={-8} y={100} width={16} height={130} fill="#8a8a9a" stroke={T} strokeWidth={3.5} />
      <rect x={-45} y={-115} width={90} height={225} rx={22} fill="#4a4a5e" stroke={T} strokeWidth={4} />
      {LUCES.map((l, i) => {
        const on = activa === l.id || encendidas.includes(l.id)
        return (
          <g
            key={l.id}
            transform={`translate(0 ${-72 + i * 70})`}
            onPointerDown={
              onLuz
                ? (e) => {
                    e.preventDefault()
                    onLuz(l.id)
                  }
                : undefined
            }
            role={onLuz ? 'button' : undefined}
            aria-label={onLuz ? `Luz ${l.id}` : undefined}
            style={onLuz ? { cursor: 'pointer' } : undefined}
          >
            {invitar === l.id && <circle r={40} className={s.anillo} />}
            <circle r={28} fill={on ? l.color : l.apagado} stroke={T} strokeWidth={3.5} />
            {on && <path d="M-14 -10 q6 -10 16 -10" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />}
          </g>
        )
      })}
    </g>
  )
}

/** Termómetro del enojo: `nivel` de 0 a 1 (se anima con transform). */
export function Termometro({ nivel }: { nivel: number }) {
  return (
    <g>
      <rect x={-14} y={-120} width={28} height={140} rx={14} fill="#fff" stroke={T} strokeWidth={3.5} />
      <g className={s.mercurio} style={{ transform: `scaleY(${0.08 + nivel * 0.92})` }}>
        <rect x={-7} y={-112} width={14} height={124} rx={7} fill={nivel > 0.66 ? '#ff4d4d' : nivel > 0.33 ? '#ff9f43' : '#ffc93c'} />
      </g>
      <circle cy={34} r={24} fill={nivel > 0.66 ? '#ff4d4d' : nivel > 0.33 ? '#ff9f43' : '#ffc93c'} stroke={T} strokeWidth={3.5} />
      {[-90, -60, -30].map((y) => (
        <path key={y} d={`M14 ${y} h10`} stroke={T} strokeWidth={3} strokeLinecap="round" />
      ))}
    </g>
  )
}

/** Globo de diálogo dentro del SVG. `lineas` ya cortadas. Punta hacia abajo-izquierda o derecha. */
export function Globo({ x, y, w, lineas, punta = 'izq', className }: { x: number; y: number; w: number; lineas: string[]; punta?: 'izq' | 'der'; className?: string }) {
  const h = 22 + lineas.length * 28
  const px = punta === 'izq' ? 40 : w - 40
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <path
          d={`M12 0 H${w - 12} Q${w} 0 ${w} 12 V${h - 12} Q${w} ${h} ${w - 12} ${h} H${px + 14} L${px + (punta === 'izq' ? -10 : 10)} ${h + 22} L${px - 6} ${h} H12 Q0 ${h} 0 ${h - 12} V12 Q0 0 12 0 Z`}
          fill="#fff"
          stroke={T}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {lineas.map((l, i) => (
          <text key={i} x={w / 2} y={36 + i * 28} textAnchor="middle" fontFamily="Patrick Hand, Fredoka" fontSize={24} fill={T}>
            {l}
          </text>
        ))}
      </g>
    </g>
  )
}

/** Grupo con posición base (atributo) + movimiento animado por CSS (para que no se pisen). */
export function Mover({ x, y, dx = 0, dy = 0, rot = 0, escala = 1, className, children, ms = 600 }: {
  x: number
  y: number
  dx?: number
  dy?: number
  rot?: number
  escala?: number
  className?: string
  children: ReactNode
  ms?: number
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={[s.mover, className].filter(Boolean).join(' ')}
        style={{
          transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${escala})`,
          transitionDuration: `${ms}ms`,
        }}
      >
        {children}
      </g>
    </g>
  )
}
