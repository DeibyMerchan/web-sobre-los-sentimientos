import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Flor, Nube, Pasto } from '../../components/scenery/Elementos'
import { audio } from '../../core/audio/engine'
import { lineas } from '../../core/audio/narrator'
import type { Activity, ActivityProps } from '../../templates/activity/types'
import c from './calma.module.css'
import { TortuDibujo } from './escenas/Piezas'
import textos from './narracion.json'

/** Actividad: "Respira con Tortu" — inflar un globo manteniendo apretado, soltar y soplar. 3 flores. */
const L = lineas('calma', textos)
const T = '#3b2f2f'
type Fase = 'listo' | 'inflando' | 'lleno' | 'soltando'
const RONDAS = 3
const INHALAR_MS = 3000

function Juego({ terminar, decir }: ActivityProps) {
  const [fase, setFase] = useState<Fase>('listo')
  const [rapido, setRapido] = useState(false)
  const [flores, setFlores] = useState(0)
  const timer = useRef(0)
  const detener = useRef<(() => void) | null>(null)

  useEffect(() => () => {
    clearTimeout(timer.current)
    detener.current?.()
  }, [])

  const apretar = (e: PointerEvent<HTMLButtonElement>) => {
    if (fase !== 'listo') return
    e.currentTarget.setPointerCapture(e.pointerId)
    setRapido(false)
    setFase('inflando')
    detener.current = audio.play('/audio/calma/inhalar.mp3', 0.8)
    timer.current = window.setTimeout(() => setFase('lleno'), INHALAR_MS)
  }

  const soltar = () => {
    if (fase === 'inflando') {
      clearTimeout(timer.current)
      detener.current?.()
      setRapido(true)
      setFase('soltando')
      void decir(L['a-poco'])
      timer.current = window.setTimeout(() => setFase('listo'), 1200)
    } else if (fase === 'lleno') {
      setRapido(false)
      setFase('soltando')
      detener.current = audio.play('/audio/calma/exhalar.mp3', 0.8)
      timer.current = window.setTimeout(() => {
        const n = flores + 1
        setFlores(n)
        audio.play('/audio/calma/campanita.mp3', 0.7)
        if (n >= RONDAS) terminar()
        else {
          void decir(L[`a-${n}`])
          setFase('listo')
        }
      }, INHALAR_MS)
    }
  }

  const grande = fase === 'inflando' || fase === 'lleno'
  const etiqueta = { listo: 'Mantén apretado\npara inhalar', inflando: 'Inhala…\n¡sigue apretando!', lleno: '¡Suelta y\nsopla despacito!', soltando: 'Soplando…' }[fase]

  return (
    <div className={c.juego}>
      <div className={c.lienzo}>
        <svg viewBox="0 0 400 420">
          <rect width="400" height="420" fill="#d6f1ff" />
          <Nube x={30} y={40} escala={1.4} />
          <Nube x={250} y={80} escala={1} />
          <Pasto y={330} ancho={400} />
          {Array.from({ length: RONDAS }, (_, i) => (
            <g key={i} className={i < flores ? c.florBrota : undefined} opacity={i < flores ? 1 : 0.18}>
              <Flor x={60 + i * 140} y={405} escala={2.2} color={['#ff9ecb', '#ffc93c', '#b79bf0'][i]} />
            </g>
          ))}
          <TortuDibujo x={10} y={150} size={170} expresion={fase === 'lleno' ? 'feliz' : 'tranquilo'} />
          {/* globo de aire */}
          <g transform="translate(290 200)">
            <g
              style={{
                transformBox: 'fill-box',
                transformOrigin: '50% 100%',
                transform: `scale(${grande ? 1.25 : 0.55})`,
                transition: `transform ${grande ? INHALAR_MS : rapido ? 1100 : INHALAR_MS}ms ease-in-out`,
              }}
            >
              <path d="M0 -10 C-60 -20 -62 -110 0 -118 C62 -110 60 -20 0 -10 Z" fill="#ff7a8a" stroke={T} strokeWidth={5} strokeLinejoin="round" />
              <path d="M-26 -78 q4 -22 20 -28" stroke="#ffd0d6" strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M0 -10 l-7 12 h14 z" fill="#ff7a8a" stroke={T} strokeWidth={4} strokeLinejoin="round" />
            </g>
            <path d="M0 4 q-12 30 4 60" stroke={T} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <button
        type="button"
        className={`${c.boton} ${fase === 'lleno' ? c.sopla : ''} ${fase === 'soltando' ? c.esperando : ''} ${fase === 'listo' ? c.invita : ''} ${fase === 'inflando' || fase === 'lleno' ? c.apretado : ''}`}
        style={{ whiteSpace: 'pre-line' }}
        onPointerDown={apretar}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) apretar({ currentTarget: { setPointerCapture() {}, } , pointerId: 0 } as unknown as PointerEvent<HTMLButtonElement>)
        }}
        onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && soltar()}
      >
        {etiqueta}
      </button>
    </div>
  )
}

const actividad: Activity = {
  id: 'calma-actividad',
  titulo: 'Respira con Tortu',
  instruccion: L['a-inst'],
  felicitacion: L['a-fel'],
  precargar: ['/audio/calma/inhalar.mp3', '/audio/calma/exhalar.mp3', '/audio/calma/campanita.mp3'],
  Juego,
}

export default actividad
