import { useState, type ReactNode } from 'react'
import { Estrellas } from '../../components/ui/Piezas'
import type { Activity, ActivityProps } from '../../templates/activity/types'
import s from './alegria.module.css'

const T = '#3b2f2f'
const PALETA = [
  { id: 'rojo', c: '#ff5e57', n: 'rojo' },
  { id: 'naranja', c: '#ff9f43', n: 'naranja' },
  { id: 'amarillo', c: '#ffd23f', n: 'amarillo' },
  { id: 'verde', c: '#5cc98b', n: 'verde' },
  { id: 'azul', c: '#4d96ff', n: 'azul' },
  { id: 'morado', c: '#9b72cf', n: 'morado' },
  { id: 'rosa', c: '#ff9ecb', n: 'rosa' },
]

type Cosa = { id: string; nombre: string; frase: string; dibujo: (c: string) => ReactNode }
const trazo = { stroke: T, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const COSAS: Cosa[] = [
  {
    id: 'corazon',
    nombre: 'Un abrazo',
    frase: '¡Un abrazo de cariño me pone alegre!',
    dibujo: (c) => <path d="M0 50 C-70 0 -50 -50 0 -20 C50 -50 70 0 0 50Z" fill={c} {...trazo} />,
  },
  {
    id: 'pelota',
    nombre: 'Jugar',
    frase: '¡Jugar con mis amigos me pone alegre!',
    dibujo: (c) => (
      <g>
        <circle r={46} fill={c} {...trazo} />
        <path d="M-46 0 H46 M-30 -34 q30 34 0 68 M30 -34 q-30 34 0 68" fill="none" {...trazo} strokeWidth={3} />
      </g>
    ),
  },
  {
    id: 'globo',
    nombre: 'La fiesta',
    frase: '¡Una fiesta con globos me pone alegre!',
    dibujo: (c) => (
      <g>
        <path d="M0 40 q-8 25 4 50" fill="none" {...trazo} strokeWidth={3} />
        <ellipse ry={48} rx={38} fill={c} {...trazo} />
        <path d="M-5 46 l5 10 l5 -10z" fill={c} {...trazo} strokeWidth={3} />
      </g>
    ),
  },
  {
    id: 'flor',
    nombre: 'Las flores',
    frase: '¡Ver flores en el patio me pone alegre!',
    dibujo: (c) => (
      <g>
        <path d="M0 30 V90" stroke="#4f9e34" strokeWidth={6} strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy={-22} rx={17} ry={25} fill={c} {...trazo} strokeWidth={3.5} transform={`rotate(${a})`} />
        ))}
        <circle r={14} fill="#fff" {...trazo} strokeWidth={3} />
      </g>
    ),
  },
  {
    id: 'helado',
    nombre: 'Un helado',
    frase: '¡Un helado rico me pone alegre!',
    dibujo: (c) => (
      <g>
        <path d="M-30 0 L0 85 L30 0Z" fill="#e8b472" {...trazo} />
        <circle cy={-6} r={32} fill={c} {...trazo} />
        <circle cx={-14} cy={-10} r={4} fill="#fff" opacity={0.7} />
      </g>
    ),
  },
  {
    id: 'nota',
    nombre: 'Cantar',
    frase: '¡Cantar y bailar me pone alegre!',
    dibujo: (c) => (
      <g>
        <path d="M-10 -50 V40 M30 -62 V28 M-10 -50 L30 -62" fill="none" {...trazo} strokeWidth={6} />
        <ellipse cx={-22} cy={42} rx={20} ry={15} fill={c} {...trazo} />
        <ellipse cx={18} cy={30} rx={20} ry={15} fill={c} {...trazo} />
      </g>
    ),
  },
]
const POS = [
  [70, 100], [190, 100], [310, 100], [70, 270], [190, 270], [310, 270],
] as const

function Juego({ terminar, decir, sfx }: ActivityProps) {
  const [color, setColor] = useState(PALETA[0].c)
  const [pintadas, setPintadas] = useState<Record<string, string>>({})
  const [ultima, setUltima] = useState<string>()

  const pintar = (cosa: Cosa) => {
    sfx('brillo')
    const nuevas = { ...pintadas, [cosa.id]: color }
    setPintadas(nuevas)
    setUltima(cosa.id + color)
    const total = Object.keys(nuevas).length
    if (total === COSAS.length && !pintadas[cosa.id] ) setTimeout(terminar, 900)
    else if (!pintadas[cosa.id]) void decir(cosa.frase)
  }

  return (
    <div className={s.marco}>
      <Estrellas ganadas={Object.keys(pintadas).length} total={COSAS.length} size={24} />
      <svg viewBox="0 0 380 400" className={s.mural} role="group" aria-label="Mural para pintar">
        <rect x={4} y={4} width={372} height={392} rx={22} fill="#fffdf6" stroke={T} strokeWidth={4} />
        {COSAS.map((cosa, i) => (
          <g
            key={cosa.id}
            transform={`translate(${POS[i][0]} ${POS[i][1]}) scale(0.62)`}
            role="button"
            tabIndex={0}
            aria-label={`Pintar: ${cosa.nombre}`}
            style={{ cursor: 'pointer', touchAction: 'manipulation' }}
            onPointerDown={(e) => {
              e.preventDefault()
              pintar(cosa)
            }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && pintar(cosa)}
          >
            <rect x={-95} y={-95} width={190} height={230} fill="transparent" />
            <g key={ultima === cosa.id + pintadas[cosa.id] ? ultima : 'q'} className={ultima?.startsWith(cosa.id) ? s.pinta : undefined}>
              {cosa.dibujo(pintadas[cosa.id] ?? '#ffffff')}
            </g>
            <text y={125} textAnchor="middle" fontFamily="Fredoka" fontWeight={600} fontSize={26} fill={T}>
              {cosa.nombre}
            </text>
          </g>
        ))}
      </svg>
      <div className={s.paleta} role="radiogroup" aria-label="Crayones">
        {PALETA.map((p) => (
          <button
            key={p.id}
            type="button"
            className={s.color}
            style={{ background: p.c }}
            aria-label={p.n}
            aria-pressed={color === p.c}
            onClick={() => {
              sfx('toque')
              setColor(p.c)
            }}
          />
        ))}
      </div>
    </div>
  )
}

const actividad: Activity = {
  id: 'alegria-actividad',
  titulo: 'Pinta lo que te alegra',
  instruccion: { id: 'inst', text: 'Elige un crayón y toca los dibujos para pintarlos. ¡Pinta lo que te pone alegre!' },
  felicitacion: { id: 'fel', text: '¡Qué mural tan bonito! Está lleno de alegría.' },
  Juego,
}

export default actividad
