import { useState, type ReactNode } from 'react'
import { Tembli } from '../../components/characters/Personajes'
import { Cerca, Columpio, Pasto, Pelota, Tobogan, Arbol, Luna } from '../../components/scenery/Elementos'
import { lineas } from '../../core/audio/narrator'
import { Tocable } from '../../templates/story/Tocable'
import type { Activity, ActivityProps } from '../../templates/activity/types'
import textos from './narracion.json'

/** "Luces en la noche": toca cada sombra para encender una lucecita y descubrir qué es. */
const L = lineas('miedo', textos)

type Sombra = { id: string; x: number; y: number; frase: keyof typeof textos; dibujo: ReactNode }
const SOMBRAS: Sombra[] = [
  { id: 'arbol', x: 305, y: 215, frase: 'act-arbol', dibujo: <Arbol escala={1.4} /> },
  { id: 'columpio', x: 95, y: 215, frase: 'act-columpio', dibujo: <Columpio escala={1.5} /> },
  { id: 'tobogan', x: 105, y: 365, frase: 'act-tobogan', dibujo: <Tobogan escala={1.4} /> },
  { id: 'pelota', x: 300, y: 330, frase: 'act-pelota', dibujo: <Pelota escala={2.4} /> },
  { id: 'cerca', x: 190, y: 425, frase: 'act-cerca', dibujo: <Cerca ancho={200} /> },
]

function Juego({ terminar, decir, sfx }: ActivityProps) {
  const [encendidas, setEncendidas] = useState<string[]>([])

  const encender = async (s: Sombra) => {
    if (encendidas.includes(s.id)) return
    const nuevas = [...encendidas, s.id]
    setEncendidas(nuevas)
    sfx('brillo')
    await decir(L[s.frase])
    if (nuevas.length === SOMBRAS.length) terminar()
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg viewBox="0 0 400 440" style={{ width: 'min(100%, 420px)', borderRadius: 16, border: '4px solid var(--tinta)', background: '#2f2a66' }}>
        <Luna x={350} y={50} escala={0.9} />
        <Pasto y={190} ancho={400} color="#3b6b4e" colorOscuro="#2b5139" />
        {SOMBRAS.map((s) => {
          const on = encendidas.includes(s.id)
          return (
            <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
              {on ? (
                <>
                  <circle cy={-40} r={70} fill="#fff4c2" opacity={0.25} />
                  {s.dibujo}
                </>
              ) : (
                <Tocable invitar radio={55} efecto="temblor" etiqueta="Sombra" sfx="pop" onToque={() => void encender(s)} y={-30}>
                  <g transform="translate(0 30)" style={{ filter: 'brightness(0.12)' }} opacity={0.9}>
                    {s.dibujo}
                  </g>
                  <text y={-8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffe27a">?</text>
                </Tocable>
              )}
            </g>
          )
        })}
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--fuente-titulo)', fontWeight: 600, fontSize: '1.2rem', background: 'var(--papel)', border: '3px solid var(--tinta)', borderRadius: 18, padding: '2px 14px 2px 6px' }}>
        <Tembli size={64} expresion={encendidas.length === SOMBRAS.length ? 'feliz' : encendidas.length >= 3 ? 'sorprendido' : 'asustado'} animado={encendidas.length < 3} />
        <span>
          💡 {encendidas.length} / {SOMBRAS.length}
        </span>
      </div>
    </div>
  )
}

const actividad: Activity = {
  id: 'miedo-actividad',
  titulo: 'Luces en la noche',
  instruccion: L['act-inst'],
  felicitacion: L['act-fel'],
  musica: '/audio/miedo/noche.mp3',
  Juego,
}

export default actividad
