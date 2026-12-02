import { useEffect, useRef, useState } from 'react'
import { Chispa, Sol } from '../../components/characters/Personajes'
import { Flor, Garabato, Pelota } from '../../components/scenery/Elementos'
import { audio } from '../../core/audio/engine'
import { lineas } from '../../core/audio/narrator'
import { Tocable } from '../../templates/story/Tocable'
import type { SceneProps, Story } from '../../templates/story/types'
import s from './enojo.module.css'
import textos from './narracion.json'
import { AUDIO, Bloque, COLORES_BLOQUE, FondoAtardecer, Globo, Humo, Mover, Semaforo, T, Termometro } from './piezas'

const L = lineas('enojo', textos)

/** Torre de bloques centrada en x; el último bloque "aparece" con rebote. */
function Torre({ n, x, caida }: { n: number; x: number; caida?: boolean }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const dir = i % 2 ? 1 : -1
        return (
          <g key={i} transform={`translate(${x} ${440 - i * 44})`}>
            <Mover
              x={0}
              y={0}
              dx={caida ? dir * (50 + i * 22) : 0}
              dy={caida ? i * 44 : 0}
              rot={caida ? dir * (40 + i * 35) : 0}
              ms={500 + i * 90}
              className={caida ? s.caida : undefined}
            >
              <g className={!caida && i === n - 1 ? s.aparece : undefined}>
                <Bloque color={COLORES_BLOQUE[i % COLORES_BLOQUE.length]} letra={'ABCDEFG'[i]} />
              </g>
            </Mover>
          </g>
        )
      })}
    </g>
  )
}

/** Pila de bloques para tocar: cada toque suma bloques a la torre. */
function Pila({ x, y, invitar, onToque }: { x: number; y: number; invitar: boolean; onToque: () => void }) {
  return (
    <Tocable x={x} y={y} invitar={invitar} radio={62} etiqueta="Bloques" sfx="pop" onToque={onToque}>
      <g transform="translate(-24 6)">
        <Bloque color="#4d96ff" />
      </g>
      <g transform="translate(24 6)">
        <Bloque color="#ffc93c" />
      </g>
      <g transform="translate(0 -38)">
        <Bloque color="#5cc98b" />
      </g>
    </Tocable>
  )
}

function Portada() {
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer />
      <Torre n={4} x={290} />
      <Chispa x={10} y={190} size={230} expresion="feliz" />
      <Flor x={60} y={580} color="#ffc93c" />
    </svg>
  )
}

function Escena1({ completar, completada, decir, sfx }: SceneProps) {
  const [n, setN] = useState(1)
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer />
      <Chispa x={-10} y={250} size={190} expresion="feliz" />
      <Torre n={n} x={300} />
      {n < 6 && (
        <Pila
          x={130}
          y={500}
          invitar={!completada}
          onToque={() => {
            if (completada) return
            const m = n + 1
            setN(m)
            if (m >= 6) {
              completar()
              sfx('bien')
              void decir(L['e1-c'])
            }
          }}
        />
      )}
    </svg>
  )
}

function Escena2({ linea }: SceneProps) {
  const cayo = linea >= 1
  useEffect(() => {
    if (linea === 1) audio.play(AUDIO.derrumbe)
  }, [linea])
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer />
      <Chispa x={-10} y={250} size={190} expresion={cayo ? 'sorprendido' : 'feliz'} />
      <Torre n={6} x={300} caida={cayo} />
      <Mover x={440} y={440} dx={linea >= 1 ? -135 : linea >= 0 ? -60 : 0} rot={linea >= 1 ? -300 : linea >= 0 ? -140 : 0} ms={linea >= 1 ? 900 : 1800} className={s.rodar}>
        <Pelota escala={1.6} />
      </Mover>
    </svg>
  )
}

function Escena3({ completar, completada, decir, sfx }: SceneProps) {
  const [n, setN] = useState(0)
  const nivel = n / 3
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer cerca={false} sol={false} />
      <rect width="400" height="600" fill="#ff5e57" opacity={nivel * 0.28} />
      <Mover x={150} y={330} escala={1 + n * 0.14} ms={400}>
        <Tocable invitar={!completada} radio={110} etiqueta="Chispa" sfx={null} efecto="temblor" onToque={() => {
          if (completada) return
          const m = n + 1
          setN(m)
          audio.play(AUDIO.pisoton)
          if (m >= 3) {
            completar()
            audio.play(AUDIO.humo)
            void decir(L['e3-c'])
          } else sfx('boing')
        }}>
          <Chispa x={-100} y={-110} size={200} expresion="enojado" />
        </Tocable>
      </Mover>
      <g transform="translate(335 330)">
        <Termometro nivel={nivel} />
      </g>
      {n >= 2 && (
        <g className={s.humoSube}>
          <g transform="translate(60 210)">
            <Humo escala={1.2} />
          </g>
        </g>
      )}
      {n >= 3 && (
        <g className={s.humoSube}>
          <g transform="translate(250 200)">
            <Humo escala={1.2} />
          </g>
        </g>
      )}
    </svg>
  )
}

function Escena4({ completar, completada, decir, sfx }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer cerca={false} sol={false} />
      <Chispa x={-10} y={250} size={190} expresion={completada ? 'tranquilo' : 'enojado'} />
      <g transform="translate(300 250)">
        <Semaforo
          activa={completada ? null : null}
          encendidas={completada ? ['rojo'] : []}
          invitar={completada ? null : 'rojo'}
          onLuz={(l) => {
            if (l !== 'rojo' || completada) return
            completar()
            sfx('bien')
            void decir(L['e4-c'])
          }}
        />
      </g>
      {completada && (
        <text x="130" y="200" textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill="#d63a33" stroke={T} strokeWidth={3} paintOrder="stroke" className={s.aparece}>
          ¡ALTO!
        </text>
      )}
    </svg>
  )
}

const PUFFS = [
  { x: 60, y: 250 },
  { x: 150, y: 190 },
  { x: 250, y: 250 },
  { x: 100, y: 130 },
  { x: 220, y: 150 },
]

function Escena5({ completar, completada, decir }: SceneProps) {
  const [fuera, setFuera] = useState<number[]>([])
  const soplar = (i: number) => {
    if (fuera.includes(i) || completada) return
    const nuevo = [...fuera, i]
    setFuera(nuevo)
    audio.play(AUDIO.soplo, 0.9)
    if (nuevo.length >= PUFFS.length) {
      completar()
      void decir(L['e5-c'])
    }
  }
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer cerca={false} nubes={false} />
      <Flor x={340} y={560} />
      <Flor x={55} y={575} color="#ffc93c" />
      <Chispa x={85} y={300} size={210} expresion={fuera.length >= PUFFS.length ? 'tranquilo' : 'enojado'} />
      <g transform="translate(345 90) scale(0.5)">
        <Semaforo encendidas={['amarillo']} />
      </g>
      {PUFFS.map((p, i) => {
        const va = fuera.includes(i)
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <Mover x={0} y={0} dx={va ? 260 : 0} dy={va ? -90 : 0} escala={va ? 1.6 : 1} ms={900} className={va ? s.seVa : s.flota}>
              <Humo escala={1.5} />
            </Mover>
            {!va && <circle r={46} fill="transparent" style={{ cursor: 'pointer' }} role="button" aria-label="Soplar el humo" onPointerDown={(e) => { e.preventDefault(); soplar(i) }} />}
            {!va && !completada && i === fuera.length && <circle r={50} className={s.anillo} pointerEvents="none" />}
          </g>
        )
      })}
    </svg>
  )
}

function Escena6({ completar, completada, decir, sfx }: SceneProps) {
  const [fase, setFase] = useState(0)
  const ocupado = useRef(false)
  const hablar = async () => {
    if (ocupado.current || completada) return
    ocupado.current = true
    sfx('bien')
    setFase(1)
    await decir(L['e6-b'])
    setFase(2)
    await decir(L['e6-c'])
    completar()
  }
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer cerca={false} sol={false} />
      <Chispa x={-20} y={300} size={190} expresion="tranquilo" />
      {fase >= 2 && <Sol x={215} y={300} size={190} expresion="feliz" />}
      <g transform="translate(345 80) scale(0.5)">
        <Semaforo encendidas={fase >= 1 ? ['verde'] : []} invitar={fase === 0 ? 'verde' : null} onLuz={(l) => l === 'verde' && void hablar()} />
      </g>
      {fase === 1 && <Globo x={10} y={175} w={250} lineas={['Me enojé porque', 'se cayó mi torre.']} className={s.aparece} />}
      {fase >= 2 && <Globo x={130} y={175} w={260} lineas={['¡Perdón, fue sin querer!', '¿La armamos juntos?']} punta="der" className={s.aparece} />}
    </svg>
  )
}

function Escena7({ completar, completada, decir, sfx }: SceneProps) {
  const [n, setN] = useState(1)
  return (
    <svg viewBox="0 0 400 600">
      <FondoAtardecer sol={false} />
      <Chispa x={-40} y={300} size={150} expresion="feliz" />
      <Sol x={85} y={300} size={150} expresion="feliz" />
      <Torre n={n} x={300} />
      {!completada && (
        <Pila
          x={110}
          y={510}
          invitar
          onToque={() => {
            const m = Math.min(8, n + 2)
            setN(m)
            if (m >= 8) {
              completar()
              sfx('estrella')
              void decir(L['e7-c'])
            }
          }}
        />
      )}
      {completada && (
        <>
          <Garabato tipo="estrella" x={330} y={90} escala={2.4} color="#ffc93c" className={s.brilla} />
          <Garabato tipo="corazon" x={60} y={120} escala={2.4} color="#ff9ecb" className={s.brilla} />
          <Garabato tipo="estrella" x={90} y={230} escala={1.6} color="#fff4c2" className={s.brilla} />
        </>
      )}
    </svg>
  )
}

const cuento: Story = {
  id: 'enojo-cuento',
  titulo: 'Chispa y la torre de bloques',
  Portada,
  musica: AUDIO.musica,
  precargar: [AUDIO.musica, AUDIO.humo, AUDIO.soplo, AUDIO.pisoton, AUDIO.derrumbe],
  escenas: [
    { id: 'e1', narracion: [L['e1-a'], L['e1-b']], Escena: Escena1, esperaInteraccion: true, pista: 'Toca los bloques' },
    { id: 'e2', narracion: [L['e2-a'], L['e2-b']], Escena: Escena2 },
    { id: 'e3', narracion: [L['e3-a'], L['e3-b']], Escena: Escena3, esperaInteraccion: true, pista: 'Toca a Chispa', sfxEntrada: 'ups' },
    { id: 'e4', narracion: [L['e4-a'], L['e4-b']], Escena: Escena4, esperaInteraccion: true, pista: 'Toca la luz roja' },
    { id: 'e5', narracion: [L['e5-a'], L['e5-b']], Escena: Escena5, esperaInteraccion: true, pista: 'Toca el humo para soplarlo' },
    { id: 'e6', narracion: [L['e6-a']], Escena: Escena6, esperaInteraccion: true, pista: 'Toca la luz verde' },
    { id: 'e7', narracion: [L['e7-a'], L['e7-b']], Escena: Escena7, esperaInteraccion: true, pista: 'Toca los bloques', sfxEntrada: 'brillo' },
  ],
  final: L.final,
}

export default cuento
