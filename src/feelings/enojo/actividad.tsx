import { useRef, useState } from 'react'
import { Chispa } from '../../components/characters/Personajes'
import { Crayon } from '../../components/scenery/Elementos'
import { audio } from '../../core/audio/engine'
import { lineas } from '../../core/audio/narrator'
import type { Activity, ActivityProps } from '../../templates/activity/types'
import s from './enojo.module.css'
import textos from './narracion.json'
import { AUDIO, Humo, LUCES, type Luz } from './piezas'

const L = lineas('enojo', textos)

const PUFFS = [
  { x: 50, y: 70 },
  { x: 250, y: 70 },
  { x: 40, y: 190 },
  { x: 260, y: 190 },
]

const FRASES = [
  { id: 'a', texto: 'Estoy enojado porque se rompió mi crayón.', bien: true },
  { id: 'b', texto: '¡Eres malo, nunca más juego contigo!', bien: false },
  { id: 'c', texto: 'Me siento enojado. ¿Me ayudas a arreglarlo?', bien: true },
]

const ORDEN: Luz[] = ['rojo', 'amarillo', 'verde']

/** El semáforo de Chispa: rojo (paro), amarillo (respiro y soplo), verde (hablo). */
function Juego({ terminar, decir, sfx, ronda }: ActivityProps) {
  const [fase, setFase] = useState(0)
  const [fuera, setFuera] = useState<number[]>([])
  const [mal, setMal] = useState<string | null>(null)
  const [bien, setBien] = useState<string | null>(null)
  const ocupado = useRef(false)

  const frases = ronda % 2 ? [...FRASES].reverse() : FRASES
  const expresion = fase === 0 ? 'enojado' : fase === 1 ? 'enojado' : 'tranquilo'

  const tocarLuz = async (l: Luz) => {
    if (ocupado.current) return
    const esperada = ORDEN[Math.min(fase, 2)]
    if (l !== esperada) {
      sfx('ups')
      void decir(fase === 1 && l === 'verde' ? L['act-falta-humo'] : L['act-orden'])
      return
    }
    if (fase === 0) {
      ocupado.current = true
      sfx('bien')
      audio.play(AUDIO.pisoton, 0.6)
      setFase(1)
      await decir(L['act-alto'])
      await decir(L['act-soplar'])
      ocupado.current = false
    }
  }

  const soplar = (i: number) => {
    if (fase !== 1 || fuera.includes(i)) return
    const nuevo = [...fuera, i]
    setFuera(nuevo)
    audio.play(AUDIO.soplo, 0.9)
    if (nuevo.length >= PUFFS.length) {
      setTimeout(() => {
        sfx('bien')
        setFase(2)
        void decir(L['act-hablar'])
      }, 900)
    }
  }

  const elegir = async (f: (typeof FRASES)[number]) => {
    if (bien) return
    if (f.bien) {
      sfx('bien')
      setBien(f.id)
      setMal(null)
      await decir(L['act-bien'])
      terminar()
    } else {
      sfx('ups')
      setMal(f.id)
      void decir(L['act-mal'])
    }
  }

  return (
    <div className={s.juego}>
      <div className={s.situacion}>
        <svg viewBox="0 0 84 64" aria-hidden>
          <Crayon x={26} y={32} rot={-25} color="#ff5e57" escala={0.9} />
          <Crayon x={58} y={36} rot={160} color="#ff5e57" escala={0.6} />
        </svg>
        <p>¡Se rompió el crayón favorito de Chispa!</p>
      </div>

      <div className={s.tablero}>
        <div className={s.chispaZona}>
          <svg viewBox="0 0 300 300">
            <g transform={fase >= 2 ? 'translate(0 0)' : undefined}>
              <Chispa x={55} y={55} size={190} expresion={expresion} animado={fase !== 2} />
            </g>
            {fase === 0 && (
              <g className={s.tiembla}>
                <g transform="translate(150 30)">
                  <Humo escala={0.9} />
                </g>
              </g>
            )}
            {fase <= 1 &&
              PUFFS.map((p, i) => {
                const va = fuera.includes(i)
                return (
                  <g key={i} transform={`translate(${p.x} ${p.y})`}>
                    <g className={va ? s.seVa : fase === 1 ? s.flota : undefined} style={va ? { transform: `translate(${i % 2 ? 160 : -160}px, -80px) scale(1.5)` } : undefined}>
                      <Humo escala={1.4} />
                    </g>
                    {fase === 1 && !va && (
                      <>
                        <circle r={46} fill="transparent" style={{ cursor: 'pointer' }} role="button" aria-label="Soplar el humo" onPointerDown={(e) => { e.preventDefault(); soplar(i) }} />
                        <circle r={48} className={s.anillo} pointerEvents="none" />
                      </>
                    )}
                  </g>
                )
              })}
          </svg>
        </div>

        <div className={s.semaforo} role="group" aria-label="Semáforo">
          {LUCES.map((l, i) => {
            const encendida = i === fase || (fase > i && fase < 3)
            return (
              <button
                key={l.id}
                type="button"
                className={[s.luz, encendida && i <= fase ? s.luzEncendida : '', i === fase && !bien ? s.luzInvita : ''].join(' ')}
                style={{ '--apagado': l.apagado, '--encendido': l.color } as React.CSSProperties}
                aria-label={`Luz ${l.id}`}
                onClick={() => void tocarLuz(l.id)}
              >
                {['Paro', 'Respiro', 'Hablo'][i]}
              </button>
            )
          })}
        </div>
      </div>

      {fase === 0 && <p className={s.paso}>1. Toca la luz roja</p>}
      {fase === 1 && <p className={s.paso}>2. Sopla el humo: tócalo ({fuera.length}/{PUFFS.length})</p>}
      {fase === 2 && (
        <>
          <p className={s.paso}>3. ¿Qué dice Chispa?</p>
          <div className={s.opciones}>
            {frases.map((f) => (
              <button
                key={f.id}
                type="button"
                className={[s.frase, mal === f.id ? s.fraseMal : '', bien === f.id ? s.fraseBien : ''].join(' ')}
                onClick={() => void elegir(f)}
              >
                {f.texto}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const actividad: Activity = {
  id: 'enojo-actividad',
  titulo: 'El semáforo de Chispa',
  instruccion: L['act-inst'],
  felicitacion: L['act-fel'],
  musica: AUDIO.musica,
  precargar: [AUDIO.musica, AUDIO.soplo, AUDIO.pisoton],
  Juego,
}

export default actividad
