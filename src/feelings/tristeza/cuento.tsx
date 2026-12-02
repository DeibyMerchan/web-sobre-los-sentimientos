import { useState } from 'react'
import { Gotita, Tortu } from '../../components/characters/Personajes'
import { Arcoiris, Flor, Garabato, Pasto, SolDibujo } from '../../components/scenery/Elementos'
import { audio } from '../../core/audio/engine'
import { lineas } from '../../core/audio/narrator'
import { Tocable } from '../../templates/story/Tocable'
import type { SceneProps, Story } from '../../templates/story/types'
import {
  Arbusto, BARCO_NUEVO, BARCO_VIEJO, Barquito, Charco, Cielo, Corazon, Lluvia, NubeGrande, Patio,
} from './escenas/piezas'
import textos from './narracion.json'
import s from './tristeza.module.css'

const L = lineas('tristeza', textos)
const PRECARGAR = ['abrazo', 'ola', 'arcoiris', 'plic-1', 'plic-2', 'plic-3'].map((n) => `/audio/tristeza/${n}.mp3`)

function Portada() {
  return (
    <svg viewBox="0 0 400 600">
      <Patio gris={0.5} />
      <NubeGrande x={20} y={50} />
      <NubeGrande x={200} y={90} escala={2} />
      <Lluvia cantidad={10} lenta />
      <Charco y={540} />
      <Gotita x={120} y={290} size={180} expresion="triste" />
      <Barquito x={90} y={535} escala={0.7} colores={BARCO_VIEJO} className={s.mecer} />
    </svg>
  )
}

function E1({ linea }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Patio />
      <SolDibujo x={340} y={70} escala={0.8} />
      <Charco y={540} />
      <Flor x={40} y={580} />
      <Gotita x={110} y={290} size={180} expresion={linea >= 0 ? 'feliz' : 'tranquilo'} />
      <Barquito x={290} y={535} escala={0.8} colores={BARCO_VIEJO} className={s.mecer} />
    </svg>
  )
}

function E2({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Patio gris={completada ? 1 : 0.3} />
      <Tocable
        x={200}
        y={90}
        radio={130}
        invitar={!completada}
        etiqueta="Nube"
        sfx="zas"
        onToque={() => {
          if (completada) return
          completar()
          audio.play('/audio/tristeza/plic-3.mp3')
          void decir(L['e2-c'])
        }}
      >
        <NubeGrande x={-130} y={-60} escala={2.8} />
      </Tocable>
      {completada && <Lluvia cantidad={14} />}
      <Charco y={540} rx={completada ? 170 : 110} />
      <Gotita x={110} y={300} size={170} expresion={completada ? 'sorprendido' : 'tranquilo'} />
    </svg>
  )
}

function E3({ completar, completada, decir }: SceneProps) {
  const [rota, setRota] = useState(false)
  return (
    <svg viewBox="0 0 400 600">
      <Patio gris={1} />
      <Lluvia />
      <Charco y={540} rx={170} />
      <Gotita x={20} y={300} size={170} expresion={rota ? 'triste' : 'sorprendido'} />
      <Barquito x={250} y={545} escala={0.9} colores={BARCO_VIEJO} roto={rota} className={rota ? undefined : s.mecer} />
      {rota && <Garabato tipo="espiral" x={330} y={430} color="#5aa2ff" escala={1.6} />}
      {!completada && (
        <Tocable
          x={290}
          y={520}
          radio={90}
          invitar
          etiqueta="Ola"
          sfx="zas"
          onToque={() => {
            audio.play('/audio/tristeza/ola.mp3')
            setRota(true)
            completar()
            setTimeout(() => void decir(L['e3-c']), 600)
          }}
        >
          <ellipse rx={80} ry={26} fill="#a9d3ff" stroke="#3b2f2f" strokeWidth={3} opacity={0.9} />
        </Tocable>
      )}
      {rota && (
        <g className={s.ola}>
          <ellipse cx={250} cy={535} rx={90} ry={22} fill="#a9d3ff" stroke="#3b2f2f" strokeWidth={3} />
        </g>
      )}
    </svg>
  )
}

function E4({ linea }: SceneProps) {
  const [lagrimas, setLagrimas] = useState(0)
  return (
    <svg viewBox="0 0 400 600">
      <Cielo gris={1} />
      <Pasto y={470} ancho={400} />
      <Lluvia lenta cantidad={10} opacidad={0.5} />
      <Gotita x={140} y={340} size={150} expresion="triste" animado={false} />
      <Arbusto x={140} y={585} escala={1.3} />
      <Arbusto x={330} y={575} escala={0.9} />
      {linea >= 1 && (
        <Tocable x={340} y={400} radio={36} sfx={null} etiqueta="Lagrimita" onToque={() => { audio.play(`/audio/tristeza/plic-${(lagrimas % 5) + 1}.mp3`); setLagrimas((v) => v + 1) }}>
          <path d="M0 -20 C6 -8 16 2 16 10 A16 16 0 0 1 -16 10 C-16 2 -6 -8 0 -20 Z" fill="#7fc4ff" stroke="#3b2f2f" strokeWidth={3} />
        </Tocable>
      )}
    </svg>
  )
}

function E5({ completar, completada, decir, linea }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Cielo gris={completada ? 0.3 : 0.7} />
      <Pasto y={470} ancho={400} />
      {!completada && <Lluvia lenta cantidad={8} opacidad={0.5} />}
      <Charco y={555} rx={110} />
      <Gotita x={50} y={300} size={170} expresion={completada ? 'tranquilo' : 'triste'} />
      <g className={s.mover} style={{ transform: linea >= 0 ? 'translateX(0)' : 'translateX(260px)' }}>
        <Tocable x={300} y={400} radio={100} invitar={!completada} etiqueta="Tortu" sfx="pop" efecto="brillo"
          onToque={() => {
            if (completada) return
            completar()
            audio.play('/audio/tristeza/abrazo.mp3')
            void decir(L['e5-c'])
          }}
        >
          <Tortu x={-100} y={-100} size={200} expresion="tranquilo" animado={false} />
        </Tocable>
      </g>
      {completada && (
        <>
          <g className={s.corazon}><Corazon x={170} y={300} escala={1.1} /></g>
          <g className={s.corazon} style={{ animationDelay: '0.5s' }}><Corazon x={230} y={310} escala={0.8} color="#ff9ecb" /></g>
        </>
      )}
    </svg>
  )
}

function E6({ completar, completada, decir, sfx }: SceneProps) {
  const [n, setN] = useState(0)
  const c = { casco: n >= 1 ? BARCO_NUEVO.casco : BARCO_VIEJO.casco, vela: n >= 2 ? BARCO_NUEVO.vela : BARCO_VIEJO.vela, bandera: n >= 3 ? BARCO_NUEVO.bandera : BARCO_VIEJO.bandera }
  return (
    <svg viewBox="0 0 400 600">
      <Cielo gris={0.1} />
      <Patio gris={0} conColumpio={false} conTobogan={false} />
      <Gotita x={10} y={330} size={130} expresion="tranquilo" />
      <Tortu x={260} y={340} size={130} expresion="feliz" />
      <Charco y={555} rx={110} />
      <Tocable x={200} y={545} radio={90} invitar={!completada} etiqueta="Barquito" sfx="brillo" efecto="giro"
        onToque={() => {
          if (n >= 3) return
          const v = n + 1
          setN(v)
          sfx('brillo')
          if (v === 3) {
            completar()
            void decir(L['e6-c'])
          }
        }}
      >
        <Barquito colores={c} escala={1.3} />
      </Tocable>
    </svg>
  )
}

function E7({ linea }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Cielo />
      <SolDibujo x={330} y={80} escala={0.9} />
      <g className={s.arcoiris}><Arcoiris x={200} y={360} escala={1.9} /></g>
      <Patio conColumpio={false} conTobogan={false} />
      <Charco y={545} />
      <Gotita x={50} y={310} size={160} expresion={linea >= 1 ? 'feliz' : 'tranquilo'} />
      <Tortu x={200} y={320} size={150} expresion="feliz" />
      <Barquito x={340} y={545} escala={0.6} colores={BARCO_NUEVO} className={s.mecer} />
    </svg>
  )
}

const cuento: Story = {
  id: 'tristeza-cuento',
  titulo: 'Gotita y el barquito de papel',
  Portada,
  musica: '/audio/tristeza/musica.mp3',
  precargar: PRECARGAR,
  escenas: [
    { id: 'e1', narracion: [L['e1-a'], L['e1-b']], Escena: E1 },
    { id: 'e2', narracion: [L['e2-a'], L['e2-b']], Escena: E2, esperaInteraccion: true, pista: 'Toca la nube' },
    { id: 'e3', narracion: [L['e3-a'], L['e3-b']], Escena: E3, esperaInteraccion: true, pista: 'Toca la ola' },
    { id: 'e4', narracion: [L['e4-a'], L['e4-b']], Escena: E4 },
    { id: 'e5', narracion: [L['e5-a'], L['e5-b']], Escena: E5, esperaInteraccion: true, pista: 'Toca a Tortu' },
    { id: 'e6', narracion: [L['e6-a'], L['e6-b']], Escena: E6, esperaInteraccion: true, pista: 'Toca el barquito 3 veces', sfxEntrada: 'brillo' },
    { id: 'e7', narracion: [L['e7-a'], L['e7-b']], Escena: E7, sfxEntrada: 'estrella' },
  ],
  final: L.final,
}

export default cuento

