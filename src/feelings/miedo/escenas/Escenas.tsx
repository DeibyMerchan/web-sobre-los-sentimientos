import { useEffect, useState } from 'react'
import { Tembli } from '../../../components/characters/Personajes'
import { Pelota, Garabato, Tobogan, Arbol } from '../../../components/scenery/Elementos'
import { audio } from '../../../core/audio/engine'
import { Tocable } from '../../../templates/story/Tocable'
import type { SceneProps } from '../../../templates/story/types'
import { lineas } from '../../../core/audio/narrator'
import textos from '../narracion.json'
import { Gatito, Linterna, Noche } from './Piezas'

const L = lineas('miedo', textos)
const sonido = (n: string) => audio.play(`/audio/miedo/sfx-${n}.mp3`, 0.8)

export function Portada() {
  return (
    <svg viewBox="0 0 400 600">
      <Noche />
      <Tembli x={60} y={230} size={280} expresion="asustado" />
    </svg>
  )
}

export function Escena1({ linea }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Noche />
      <Tembli x={100} y={300} size={200} expresion={linea >= 1 ? 'asustado' : 'tranquilo'} />
    </svg>
  )
}

export function Escena2({ completar, completada, decir }: SceneProps) {
  useEffect(() => {
    sonido('viento')
  }, [])
  return (
    <svg viewBox="0 0 400 600">
      <Noche patio={false} luz={completada} />
      <Arbol x={270} y={470} escala={1.9} copa={completada ? '#4fae7a' : '#2f7f5b'} />
      {/* sombra grande y rara en el suelo */}
      {!completada && (
        <Tocable x={120} y={430} invitar radio={90} efecto="temblor" etiqueta="Sombra" sfx="zas" onToque={() => { completar(); void decir(L['e2-c']) }}>
          <path d="M-70 20 C-90 -20 -50 -40 -40 -70 C-20 -40 0 -80 20 -50 C40 -90 60 -40 80 -50 C90 -10 70 10 90 30 Z" fill="#17143a" opacity={0.85} />
        </Tocable>
      )}
      <Tembli x={30} y={290} size={180} expresion={completada ? 'feliz' : 'asustado'} />
    </svg>
  )
}

export function Escena3({ completar, completada, decir }: SceneProps) {
  useEffect(() => {
    sonido('toc')
  }, [])
  return (
    <svg viewBox="0 0 400 600">
      <Noche patio={false} luz={completada} />
      <Tobogan x={260} y={460} escala={2.2} />
      <g style={{ transition: 'transform 0.9s cubic-bezier(0.3,1.4,0.5,1)', transform: completada ? 'translate(-90px, 60px)' : 'translate(0,0)' }}>
        <Pelota x={380} y={420} escala={2} />
      </g>
      {!completada && (
        <Tocable x={300} y={400} invitar radio={90} efecto="temblor" etiqueta="Tobogán" sfx="pop" onToque={() => { sonido('latido'); completar(); void decir(L['e3-c']) }}>
          <circle r={1} fill="transparent" />
        </Tocable>
      )}
      <Tembli x={20} y={300} size={180} expresion={completada ? 'feliz' : 'asustado'} />
    </svg>
  )
}

export function Escena4({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Noche patio={false} luz={completada} />
      {/* arbusto */}
      <g transform="translate(270 470)">
        <path d="M-90 0 C-110 -40 -80 -80 -50 -70 C-40 -110 20 -110 30 -70 C70 -90 100 -40 80 0 Z" fill="#2c6b4a" stroke="#3b2f2f" strokeWidth={4} strokeLinejoin="round" />
      </g>
      {completada ? (
        <Gatito x={270} y={440} escala={1.5} />
      ) : (
        <Tocable x={270} y={420} invitar radio={70} efecto="brillo" etiqueta="Ojitos" sfx="pop" onToque={() => { sonido('miau'); completar(); void decir(L['e4-c']) }}>
          <circle cx={-18} r={11} fill="#ffe27a" stroke="#3b2f2f" strokeWidth={3} />
          <circle cx={18} r={11} fill="#ffe27a" stroke="#3b2f2f" strokeWidth={3} />
          <ellipse cx={-18} rx={3} ry={8} fill="#3b2f2f" />
          <ellipse cx={18} rx={3} ry={8} fill="#3b2f2f" />
        </Tocable>
      )}
      <Tembli x={20} y={300} size={180} expresion={completada ? 'feliz' : 'sorprendido'} />
    </svg>
  )
}

export function Escena5({ completar, completada, decir }: SceneProps) {
  const [aire, setAire] = useState(0)
  const respirar = () => {
    if (aire >= 3) return
    sonido('aire')
    const n = aire + 1
    setAire(n)
    if (n === 3) {
      completar()
      window.setTimeout(() => void decir(L['e5-c']), 500)
    }
  }
  const esc = 0.7 + aire * 0.3
  return (
    <svg viewBox="0 0 400 600">
      <Noche luz={completada} />
      <Tembli x={30} y={300} size={200} expresion={completada ? 'tranquilo' : 'asustado'} />
      <Tocable x={300} y={330} invitar={!completada} radio={80} efecto="brillo" etiqueta="Globo" sfx={null} onToque={respirar}>
        <g style={{ transform: `scale(${esc})`, transition: 'transform 0.8s ease-out', transformOrigin: '0px 0px' }}>
          <path d="M0 -60 C50 -60 60 20 0 50 C-60 20 -50 -60 0 -60 Z" fill="#ff9ecb" stroke="#3b2f2f" strokeWidth={4} />
          <path d="M-22 -38 q8 -10 18 -10" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M0 50 l-8 12 h16 Z" fill="#ff9ecb" stroke="#3b2f2f" strokeWidth={3} />
        </g>
      </Tocable>
    </svg>
  )
}

export function Escena6({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Noche luz={completada} />
      {completada && (
        <>
          <path d="M200 380 L380 250 L380 520 Z" fill="#fff4c2" opacity={0.35} />
          <Gatito x={310} y={430} escala={1} />
          <Pelota x={240} y={500} escala={1.4} />
          <Garabato tipo="estrella" x={300} y={300} escala={1.4} color="#ffe27a" />
        </>
      )}
      <Tembli x={30} y={290} size={200} expresion={completada ? 'feliz' : 'asustado'} />
      <Tocable x={110} y={500} invitar={!completada} radio={55} efecto="brillo" etiqueta="Linterna" sfx={null} onToque={() => { if (completada) return; sonido('linterna'); completar(); void decir(L['e6-c']) }}>
        <Linterna escala={0.9} encendida={completada} />
      </Tocable>
    </svg>
  )
}

export function Escena7() {
  return (
    <svg viewBox="0 0 400 600">
      <Noche luz />
      <Garabato tipo="estrella" x={120} y={190} escala={1.5} color="#ffe27a" />
      <Garabato tipo="corazon" x={200} y={260} escala={1.6} color="#ff9ecb" />
      <Pelota x={310} y={520} escala={1.4} />
      <Gatito x={290} y={430} escala={1} />
      <Tembli x={40} y={290} size={230} expresion="feliz" />
    </svg>
  )
}
