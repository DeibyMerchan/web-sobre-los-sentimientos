import { useRef, useState, type ReactNode } from 'react'
import { Gotita } from '../../components/characters/Personajes'
import { Arcoiris } from '../../components/scenery/Elementos'
import { audio } from '../../core/audio/engine'
import { lineas } from '../../core/audio/narrator'
import type { Activity, ActivityProps } from '../../templates/activity/types'
import { Lluvia, NubeGrande, Corazon } from './escenas/piezas'
import s from './tristeza.module.css'

/**
 * «Consuela a Gotita»: Gotita está triste bajo la lluvia. El niño elige qué la ayuda
 * (abrazo, hablar, dibujar…). Cada ayuda la hace sentir mejor y la lluvia va parando.
 * Con 3 ayudas sale el arcoíris. Elegir algo que no ayuda no castiga: solo se explica.
 */
const L = lineas('tristeza', {
  inst: 'Gotita está triste. Toca tres cosas que la ayudan a sentirse mejor.',
  ok1: '¡Sí! Un abrazo hace que el corazón se sienta cuidado.',
  ok2: 'Contar lo que sentimos nos quita un peso de encima.',
  ok3: 'Dibujar ayuda a sacar lo que llevamos dentro.',
  ok4: 'Respirar despacito nos ayuda a calmarnos.',
  ok5: 'Llorar un ratito es una buena forma de soltar la tristeza.',
  no1: 'Mmm, esa no ayuda mucho. Mejor elige otra.',
  no2: 'Esconderse siempre no ayuda. Es mejor pedir ayuda. Prueba con otra.',
  fin: '¡Mira! ¡Salió el arcoíris! Gotita se siente mejor gracias a ti.',
})

type Idea = { id: string; etiqueta: string; ayuda: boolean; dibujo: ReactNode; dice: string }
const ico = (children: ReactNode) => (
  <svg viewBox="0 0 80 80" aria-hidden>
    {children}
  </svg>
)
const T = '#3b2f2f'
const IDEAS: Idea[] = [
  {
    id: 'abrazo', etiqueta: 'Un abrazo', ayuda: true, dice: 'ok1',
    dibujo: ico(<><path d="M40 66 C6 44 14 12 40 28 C66 12 74 44 40 66 Z" fill="#ff6b8b" stroke={T} strokeWidth={4} strokeLinejoin="round" /><path d="M20 30 q6 -10 14 -6" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} /></>),
  },
  {
    id: 'hablar', etiqueta: 'Hablar', ayuda: true, dice: 'ok2',
    dibujo: ico(<><path d="M10 14 H70 a6 6 0 0 1 6 6 V48 a6 6 0 0 1 -6 6 H34 L18 68 V54 H10 a6 6 0 0 1 -6 -6 V20 a6 6 0 0 1 6 -6 Z" fill="#fff" stroke={T} strokeWidth={4} strokeLinejoin="round" /><circle cx={26} cy={34} r={4} fill={T} /><circle cx={40} cy={34} r={4} fill={T} /><circle cx={54} cy={34} r={4} fill={T} /></>),
  },
  {
    id: 'dibujar', etiqueta: 'Dibujar', ayuda: true, dice: 'ok3',
    dibujo: ico(<><path d="M10 66 L16 48 L56 8 L72 24 L32 64 Z" fill="#ffc93c" stroke={T} strokeWidth={4} strokeLinejoin="round" /><path d="M10 66 L16 48 L28 60 Z" fill="#ffe3b0" stroke={T} strokeWidth={3} strokeLinejoin="round" /><path d="M48 16 L64 32" stroke={T} strokeWidth={3} /></>),
  },
  {
    id: 'respirar', etiqueta: 'Respirar', ayuda: true, dice: 'ok4',
    dibujo: ico(<><path d="M10 30 q14 -14 28 0 t28 0 M10 48 q14 -14 28 0 t28 0" stroke="#4d96ff" strokeWidth={6} fill="none" strokeLinecap="round" /></>),
  },
  {
    id: 'llorar', etiqueta: 'Llorar un poco', ayuda: true, dice: 'ok5',
    dibujo: ico(<><path d="M40 8 C48 24 64 38 64 52 A24 24 0 0 1 16 52 C16 38 32 24 40 8 Z" fill="#7fc4ff" stroke={T} strokeWidth={4} strokeLinejoin="round" /><path d="M28 50 q2 -10 8 -16" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /></>),
  },
  {
    id: 'esconder', etiqueta: 'Esconderse siempre', ayuda: false, dice: 'no2',
    dibujo: ico(<><path d="M6 66 C0 48 12 28 40 28 C68 28 80 48 74 66 Z" fill="#a5673f" stroke={T} strokeWidth={4} strokeLinejoin="round" /><circle cx={30} cy={48} r={4} fill={T} /><circle cx={50} cy={48} r={4} fill={T} /></>),
  },
  {
    id: 'gritar', etiqueta: 'Hacer como si nada', ayuda: false, dice: 'no1',
    dibujo: ico(<><circle cx={40} cy={40} r={30} fill="#ffd23f" stroke={T} strokeWidth={4} /><path d="M26 34 h8 M46 34 h8 M28 52 h24" stroke={T} strokeWidth={4} strokeLinecap="round" /></>),
  },
]
const POR_RONDA = 6
const barajar = (r: number) => {
  const buenas = IDEAS.filter((i) => i.ayuda)
  const malas = IDEAS.filter((i) => !i.ayuda)
  const b = buenas.slice(r % 2).concat(buenas.slice(0, r % 2)).slice(0, 4)
  return [b[0], malas[0], b[1], b[2], malas[1], b[3]].slice(0, POR_RONDA)
}

function Juego({ terminar, decir, sfx, ronda }: ActivityProps) {
  const [elegidas, setElegidas] = useState<Record<string, 'si' | 'no'>>({})
  const ocupada = useRef(false)
  const ideas = barajar(ronda)
  const ayudas = Object.values(elegidas).filter((v) => v === 'si').length
  const expr = ayudas >= 3 ? 'feliz' : ayudas >= 1 ? 'tranquilo' : 'triste'

  const tocar = async (i: Idea) => {
    if (ocupada.current || elegidas[i.id] === 'si' || ayudas >= 3) return
    ocupada.current = true
    if (i.ayuda) {
      sfx('bien')
      audio.play(`/audio/tristeza/plic-${Math.min(5, ayudas + 3)}.mp3`)
      setElegidas((e) => ({ ...e, [i.id]: 'si' }))
      if (ayudas + 1 >= 3) {
        audio.play('/audio/tristeza/arcoiris.mp3')
        await decir(L.fin)
        terminar()
      } else await decir(L[i.dice])
    } else {
      sfx('ups')
      setElegidas((e) => ({ ...e, [i.id]: 'no' }))
      await decir(L[i.dice])
      setTimeout(() => setElegidas((e) => { const n = { ...e }; delete n[i.id]; return n }), 300)
    }
    ocupada.current = false
  }

  return (
    <div className={s.juego}>
      <div className={s.escena} style={{ background: ayudas >= 3 ? '#bfe6ff' : ayudas >= 1 ? '#a9bfd9' : '#8796ad' }}>
        <svg viewBox="0 0 400 320">
          <NubeGrande x={60} y={0} escala={2.7} gris={ayudas < 3} />
          {ayudas < 3 && <Lluvia cantidad={12} alto={320} lenta={ayudas >= 2} opacidad={ayudas >= 2 ? 0.45 : 0.8} />}
          {ayudas >= 3 && <Arcoiris x={200} y={230} escala={1.8} />}
          <rect y={250} width={400} height={70} fill="#7bc950" stroke={T} strokeWidth={3.5} />
          <Gotita x={110} y={110} size={180} expresion={expr} />
          {Array.from({ length: ayudas }, (_, k) => (
            <g key={k} className={s.latir}><Corazon x={70 + k * 130} y={110 + (k % 2) * 40} escala={1.2} /></g>
          ))}
        </svg>
      </div>
      <div className={s.ideas}>
        {ideas.map((i) => {
          const est = elegidas[i.id]
          return (
            <button key={i.id} type="button" className={`${s.idea} ${est === 'si' ? s.ayudo : ''} ${est === 'no' ? s.noAyudo : ''}`} onClick={() => void tocar(i)} aria-label={i.etiqueta}>
              {i.dibujo}
              {i.etiqueta}
              {est === 'si' && <span className={s.marca}>✓</span>}
              {est === 'no' && <span className={`${s.marca} ${s.marcaNo}`}>?</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const actividad: Activity = {
  id: 'tristeza-actividad',
  titulo: 'Consuela a Gotita',
  instruccion: L.inst,
  felicitacion: { id: 'felicitacion', text: '¡Muy bien! Ya sabes cómo ayudar a un amigo triste, y a ti mismo también.' },
  Juego,
  musica: '/audio/tristeza/musica.mp3',
  precargar: ['plic-3', 'plic-4', 'plic-5', 'arcoiris'].map((n) => `/audio/tristeza/${n}.mp3`),
}

export default actividad
