import { useState, type PointerEvent } from 'react'
import { Gotita, Sol } from '../../components/characters/Personajes'
import { Arcoiris, Crayon, Flor, Garabato, Nube, Pasto, SolDibujo } from '../../components/scenery/Elementos'
import { lineas } from '../../core/audio/narrator'
import { Tocable } from '../../templates/story/Tocable'
import type { SceneProps, Story } from '../../templates/story/types'
import textos from './narracion.json'

/**
 * Cuento de EJEMPLO para mostrar cómo se arma un cuento con la plantilla.
 * Los cuentos reales de cada sentimiento siguen esta misma forma.
 */
const L = lineas('_taller', textos)

/** Fondo común: cielo + pasto (cada escena puede tener el suyo) */
function Fondo({ cielo = '#bfe6ff' }: { cielo?: string }) {
  return (
    <>
      <rect width="400" height="600" fill={cielo} />
      <Pasto y={470} ancho={400} />
      <Flor x={40} y={560} />
      <Flor x={360} y={540} color="#ffc93c" />
    </>
  )
}

function Portada() {
  return (
    <svg viewBox="0 0 400 600">
      <Fondo />
      <Arcoiris x={200} y={300} escala={1.5} />
      <Sol x={110} y={250} size={180} />
      <Crayon x={200} y={520} color="#4d96ff" rot={-20} escala={2} />
    </svg>
  )
}

function Escena1({ linea }: SceneProps) {
  const colores = ['#ff5e57', '#ffc93c', '#5cc98b', '#9b72cf']
  return (
    <svg viewBox="0 0 400 600">
      <Fondo />
      <SolDibujo x={340} y={70} escala={0.8} />
      <Sol x={100} y={180} size={200} expresion={linea >= 1 ? 'triste' : 'feliz'} />
      {/* caja de crayones */}
      <g transform="translate(200 470)">
        {colores.map((c, i) => (
          <Crayon key={c} x={-45 + i * 30} y={-40} rot={-90} color={c} escala={1.1} />
        ))}
        <rect x={-80} y={-40} width={160} height={70} rx={8} fill="#ff9f43" stroke="#3b2f2f" strokeWidth={4} />
        <text y={6} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize="22" fill="#3b2f2f">
          CRAYONES
        </text>
      </g>
    </svg>
  )
}

function Escena2({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Fondo cielo="#cfe9ff" />
      {completada && (
        <g>
          <Gotita x={110} y={200} size={180} expresion="feliz" />
          <Crayon x={290} y={300} color="#4d96ff" rot={-30} escala={1.6} />
          <Garabato tipo="estrella" x={320} y={240} escala={1.4} color="#ffc93c" />
        </g>
      )}
      <g style={{ transition: 'transform 0.8s cubic-bezier(0.3, 1.2, 0.5, 1)', transform: completada ? 'translate(260px, -160px) scale(0.6)' : 'none' }}>
        <Tocable
          x={200}
          y={300}
          invitar={!completada}
          radio={120}
          etiqueta="Nube"
          sfx="zas"
          onToque={() => {
            if (completada) return
            completar()
            void decir(L['e2-c'])
          }}
        >
          <Nube x={-150} y={-70} escala={2.8} />
        </Tocable>
      </g>
    </svg>
  )
}

function Escena3({ completar, completada, decir, sfx }: SceneProps) {
  const [estrellas, setEstrellas] = useState<{ x: number; y: number; c: string }[]>([])
  const colores = ['#ffc93c', '#ff9ecb', '#fff4c2', '#5cc98b']
  const pintar = (e: PointerEvent<SVGRectElement>) => {
    const svg = e.currentTarget.ownerSVGElement!
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    sfx('brillo')
    const nuevas = [...estrellas, { x: pt.x, y: pt.y, c: colores[estrellas.length % colores.length] }]
    setEstrellas(nuevas)
    if (nuevas.length === 3 && !completada) {
      completar()
      void decir(L['e3-c'])
    }
  }
  return (
    <svg viewBox="0 0 400 600">
      <rect width="400" height="600" fill="#3d3a7a" />
      <rect width="400" height="470" fill="transparent" onPointerDown={pintar} style={{ cursor: 'crosshair' }} />
      {estrellas.map((s, i) => (
        <Garabato key={i} tipo="estrella" x={s.x} y={s.y} escala={2} color={s.c} />
      ))}
      <Pasto y={470} ancho={400} color="#5f9e57" />
      <Sol x={20} y={330} size={170} expresion="feliz" />
      <Gotita x={210} y={330} size={170} expresion="feliz" />
    </svg>
  )
}

const cuento: Story = {
  id: 'taller-cuento',
  titulo: 'El crayón perdido',
  Portada,
  escenas: [
    { id: 'e1', narracion: [L['e1-a'], L['e1-b']], Escena: Escena1 },
    { id: 'e2', narracion: [L['e2-a'], L['e2-b']], Escena: Escena2, esperaInteraccion: true, pista: 'Toca la nube', sfxEntrada: 'zas' },
    { id: 'e3', narracion: [L['e3-a'], L['e3-b']], Escena: Escena3, esperaInteraccion: true, pista: 'Toca el cielo 3 veces' },
  ],
  final: L.final,
}

export default cuento
