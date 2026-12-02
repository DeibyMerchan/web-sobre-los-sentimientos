import { useState } from 'react'
import { Chispa, Gotita, Sol, Tembli, Tortu } from '../../../components/characters/Personajes'
import { Arcoiris, Columpio, Flor, Garabato, Pelota, SolDibujo, Tobogan } from '../../../components/scenery/Elementos'
import { lineas } from '../../../core/audio/narrator'
import { Tocable } from '../../../templates/story/Tocable'
import type { SceneProps } from '../../../templates/story/types'
import textos from '../narracion.json'
import s from '../alegria.module.css'
import { FlorFiesta, Globo, Guirnalda, Patio } from './comunes'

export const L = lineas('alegria', textos)

export function Portada() {
  return (
    <svg viewBox="0 0 400 600">
      <Patio />
      <Arcoiris x={200} y={330} escala={1.7} />
      <Globo x={60} y={150} color="#ff5e57" flota />
      <Globo x={340} y={170} color="#4d96ff" flota />
      <Globo x={320} y={80} color="#9b72cf" escala={0.8} flota />
      <Sol x={80} y={220} size={240} />
      <Flor x={50} y={560} />
      <Flor x={350} y={550} color="#ffc93c" />
    </svg>
  )
}

export function Escena1({ linea }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <rect width="400" height="600" fill="#ffd9a8" />
      <rect y="0" width="400" height="260" fill="#ffb8d0" opacity={0.6} />
      <rect y="0" width="400" height="120" fill="#c9a6ff" opacity={0.5} />
      <path d="M0 470 Q100 380 220 450 T400 420 V600 H0Z" fill="#8fd16d" stroke="#3b2f2f" strokeWidth={3.5} />
      <g className={s.nube}><ellipse cx={90} cy={180} rx={60} ry={18} fill="#fff" opacity={0.8} /></g>
      <Sol x={80} y={190} size={240} expresion={linea >= 1 ? 'feliz' : 'tranquilo'} />
      <Flor x={60} y={560} color="#ff9ecb" />
      <Flor x={340} y={540} color="#ffc93c" />
    </svg>
  )
}

export function Escena2({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Patio />
      <Tobogan x={90} y={500} escala={1.4} />
      <Columpio x={300} y={500} escala={1.3} animado={completada} />
      <Pelota x={210} y={540} escala={1.4} />
      {/* el color vuelve */}
      <rect width="400" height="600" fill="#9e9a94" opacity={completada ? 0 : 0.55} className={s.tinte} pointerEvents="none" />
      {completada && <Arcoiris x={200} y={330} escala={1.5} />}
      <Tocable
        x={200}
        y={160}
        invitar={!completada}
        radio={120}
        etiqueta="Sol"
        sfx="brillo"
        efecto="salto"
        onToque={() => {
          if (completada) return
          completar()
          void decir(L['e2-c'])
        }}
      >
        {completada && (
          <g className={s.rayos}>
            <SolDibujo x={0} y={0} escala={2.3} />
          </g>
        )}
        <Sol x={-100} y={-100} size={200} expresion={completada ? 'feliz' : 'tranquilo'} />
      </Tocable>
    </svg>
  )
}

const COLORES_FLOR = ['#ff5e57', '#ff9ecb', '#9b72cf', '#4d96ff', '#ff9f43']

export function Escena3({ completar, completada, decir }: SceneProps) {
  const [abiertas, setAbiertas] = useState<boolean[]>([false, false, false, false, false])
  const pos = [
    { x: 60, y: 540 },
    { x: 140, y: 470 },
    { x: 230, y: 550 },
    { x: 310, y: 480 },
    { x: 360, y: 560 },
  ]
  return (
    <svg viewBox="0 0 400 600">
      <Patio cielo="#d6efff" />
      <g className={s.rayos} opacity={0.9}>
        <SolDibujo x={330} y={90} escala={1.3} />
      </g>
      {pos.map((p, i) => (
        <Tocable
          key={i}
          x={p.x}
          y={p.y}
          invitar={!abiertas[i]}
          radio={44}
          etiqueta={`Flor ${i + 1}`}
          sfx="brillo"
          efecto="brillo"
          onToque={() => {
            if (abiertas[i]) return
            const n = abiertas.map((a, k) => a || k === i)
            setAbiertas(n)
            if (n.every(Boolean) && !completada) {
              completar()
              void decir(L['e3-c'])
            }
          }}
        >
          <FlorFiesta x={0} y={0} color={COLORES_FLOR[i]} abierta={abiertas[i]} />
        </Tocable>
      ))}
      <Sol x={20} y={150} size={170} expresion="feliz" />
    </svg>
  )
}

export function Escena4() {
  const cs = ['#ff5e57', '#ffc93c', '#5cc98b', '#4d96ff', '#9b72cf', '#ff9ecb', '#ff9f43']
  return (
    <svg viewBox="0 0 400 600">
      <Patio cielo="#c8ecff" />
      <Guirnalda y={40} />
      {cs.map((c, i) => (
        <Globo key={c} x={40 + i * 55} y={150 + ((i * 53) % 120)} color={c} escala={0.9 + (i % 3) * 0.12} flota />
      ))}
      <Sol x={100} y={290} size={210} expresion="sorprendido" />
      <Garabato tipo="corazon" x={330} y={330} escala={2.4} color="#ff5e57" />
      <Garabato tipo="estrella" x={60} y={360} escala={1.6} color="#ffc93c" />
    </svg>
  )
}

const AMIGOS = [
  { id: 'gotita', C: Gotita, x: 10, y: 270, nombre: 'Gotita', cara: 'feliz' as const },
  { id: 'tembli', C: Tembli, x: 210, y: 270, nombre: 'Tembli', cara: 'feliz' as const },
  { id: 'chispa', C: Chispa, x: 10, y: 400, nombre: 'Chispa', cara: 'feliz' as const },
  { id: 'tortu', C: Tortu, x: 210, y: 400, nombre: 'Tortu', cara: 'feliz' as const },
]

export function Escena5({ completar, completada, decir }: SceneProps) {
  const [saludados, setSaludados] = useState<string[]>([])
  return (
    <svg viewBox="0 0 400 600">
      <Patio cielo="#c8ecff" />
      <Guirnalda y={30} />
      <Sol x={120} y={70} size={160} expresion="feliz" />
      {AMIGOS.map(({ id, C, x, y, nombre, cara }) => {
        const ok = saludados.includes(id)
        return (
          <Tocable
            key={id}
            x={x + 90}
            y={y + 80}
            invitar={!ok}
            radio={90}
            etiqueta={nombre}
            sfx="boing"
            efecto="salto"
            onToque={() => {
              if (ok) return
              const n = [...saludados, id]
              setSaludados(n)
              void decir(`¡Hola, ${nombre}!`)
              if (n.length === AMIGOS.length && !completada) {
                setTimeout(() => {
                  completar()
                  void decir(L['e5-c'])
                }, 900)
              }
            }}
          >
            <C x={-90} y={-80} size={180} expresion={ok ? cara : id === 'tembli' ? 'asustado' : 'tranquilo'} />
          </Tocable>
        )
      })}
    </svg>
  )
}

export function Escena6() {
  return (
    <svg viewBox="0 0 400 600">
      <Patio cielo="#ffe9a8" />
      <Guirnalda y={30} />
      <Arcoiris x={200} y={300} escala={1.6} />
      <g className={s.baila}><Sol x={110} y={230} size={190} /></g>
      <g className={`${s.baila} ${s.baila2}`}><Gotita x={0} y={380} size={140} expresion="feliz" /></g>
      <g className={`${s.baila} ${s.baila3}`}><Tembli x={130} y={420} size={140} expresion="feliz" /></g>
      <g className={`${s.baila} ${s.baila2}`}><Chispa x={250} y={400} size={140} expresion="feliz" /></g>
      <g className={s.baila}><Tortu x={250} y={250} size={130} expresion="feliz" /></g>
      <Garabato tipo="estrella" x={60} y={200} escala={2} color="#ff9ecb" />
      <Garabato tipo="corazon" x={350} y={200} escala={2} color="#ff5e57" />
    </svg>
  )
}

export function Escena7() {
  return (
    <svg viewBox="0 0 400 600">
      <rect width="400" height="600" fill="#ff9f6e" />
      <rect y="0" width="400" height="300" fill="#8c6bd1" opacity={0.55} />
      <path d="M0 470 Q100 400 220 450 T400 430 V600 H0Z" fill="#6fb85a" stroke="#3b2f2f" strokeWidth={3.5} />
      {[[60, 80], [150, 40], [300, 70], [350, 140], [230, 110]].map(([x, y], i) => (
        <Garabato key={i} tipo="estrella" x={x} y={y} escala={1} color="#fff4c2" />
      ))}
      <Sol x={100} y={210} size={200} expresion="tranquilo" />
      <Garabato tipo="corazon" x={330} y={330} escala={2.6} color="#ff5e57" />
      <Flor x={50} y={550} color="#ff9ecb" />
      <Flor x={350} y={545} color="#ffc93c" />
    </svg>
  )
}
