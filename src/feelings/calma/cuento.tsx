import { useState, type CSSProperties } from 'react'
import { Chispa } from '../../components/characters/Personajes'
import { Arbol, Flor, Garabato, Pasto, Pelota, Tobogan } from '../../components/scenery/Elementos'
import { audio } from '../../core/audio/engine'
import { lineas } from '../../core/audio/narrator'
import { Tocable } from '../../templates/story/Tocable'
import type { SceneProps, Story } from '../../templates/story/types'
import c from './calma.module.css'
import { Corazon, Jardin, TortuDibujo } from './escenas/Piezas'
import textos from './narracion.json'

/** Cuento de Calma: "La casita de Tortu". Original. */
const L = lineas('calma', textos)
const T = '#3b2f2f'

function Portada() {
  return (
    <svg viewBox="0 0 400 600">
      <Jardin />
      <Arbol x={70} y={470} />
      <TortuDibujo x={90} y={290} size={250} expresion="feliz" />
      {[0, 1, 2].map((i) => (
        <Garabato key={i} tipo="estrella" x={90 + i * 110} y={150 + (i % 2) * 40} escala={1.6} color="#fff4c2" className={c.brillito} />
      ))}
    </svg>
  )
}

/** 1. Tortu camina despacito por el jardín */
function Escena1() {
  return (
    <svg viewBox="0 0 400 600">
      <Jardin />
      <Arbol x={330} y={470} />
      <g className={c.camina}>
        <g className={c.paso}>
          <TortuDibujo x={50} y={300} size={230} />
        </g>
      </g>
    </svg>
  )
}

/** 2. El recreo: pelotas rebotando. Hay que tocar las 3 para que se queden quietas. */
function Escena2({ completar, completada, decir, linea }: SceneProps) {
  const [quietas, setQuietas] = useState<number[]>([])
  const pelotas = [
    { x: 80, y: 300, ret: '0s' },
    { x: 200, y: 330, ret: '-0.25s' },
    { x: 320, y: 295, ret: '-0.4s' },
  ]
  const tocar = (i: number) => {
    if (quietas.includes(i)) return
    const nuevas = [...quietas, i]
    setQuietas(nuevas)
    if (nuevas.length === 3 && !completada) {
      completar()
      audio.sfx('bien')
      void decir(L['e2-d'])
    }
  }
  return (
    <svg viewBox="0 0 400 600">
      <Jardin cielo="#ffe9b8" hojas={false} />
      <Tobogan x={330} y={470} escala={1.1} />
      <TortuDibujo x={90} y={330} size={200} expresion={quietas.length === 3 ? 'tranquilo' : 'asustado'} />
      {linea >= 1 && quietas.length < 3 && (
        <g className={c.ruido}>
          <text x={60} y={170} fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ff6f7d" stroke={T} strokeWidth={1.2}>¡Bum!</text>
          <text x={260} y={210} fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#4d96ff" stroke={T} strokeWidth={1.2}>¡Pla!</text>
        </g>
      )}
      {pelotas.map((p, i) => {
        const quieta = quietas.includes(i)
        return (
          <Tocable key={i} x={p.x} y={p.y} efecto="brillo" sfx="boing" invitar={linea >= 2 && !quieta} radio={42} etiqueta="Pelota" onToque={() => tocar(i)}>
            <g className={quieta ? c.quieta : c.rebota} style={{ animationDelay: p.ret }}>
              <Pelota escala={2} />
            </g>
          </Tocable>
        )
      })}
    </svg>
  )
}

/** 3. El corazón late rápido: Tortu entra en su caparazón */
function Escena3({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Jardin cielo={completada ? '#d6f5e3' : '#ffe9b8'} hojas={false} />
      <Corazon x={200} y={150} escala={3.2} ritmo={completada ? 1.8 : 0.5} />
      {completada && [0, 1, 2, 3].map((i) => <Garabato key={i} tipo="estrella" x={70 + i * 85} y={240 + (i % 2) * 30} escala={1.2} color="#fff4c2" className={c.brillito} />)}
      <Tocable
        x={0}
        y={0}
        efecto="brillo"
        sfx="pop"
        invitar={!completada}
        radio={110}
        etiqueta="Tortu"
        onToque={() => {
          if (completada) return
          completar()
          audio.play('/audio/calma/campanita.mp3', 0.7)
          void decir(L['e3-c'])
        }}
      >
        <g transform="translate(200 400)">
          <TortuDibujo x={-125} y={-120} size={250} dentro={completada} />
        </g>
      </Tocable>
    </svg>
  )
}

/** 4. Dentro de la casita: oler la flor y soplar la vela */
function Escena4({ completar, completada, decir }: SceneProps) {
  const [paso, setPaso] = useState(0)
  const [aroma, setAroma] = useState(0)
  const [soplo, setSoplo] = useState(0)
  return (
    <svg viewBox="0 0 400 600">
      <rect width="400" height="600" fill="#b9e6cc" />
      <ellipse cx="200" cy="300" rx="240" ry="260" fill="#8fd1ac" stroke={T} strokeWidth={4} />
      <g className={`${c.circulo} ${paso >= 1 ? c.circuloLleno : ''}`}>
        <circle cx="200" cy="300" r="120" fill="#dcf5e7" stroke="#fff" strokeWidth={6} strokeDasharray="14 12" opacity={0.8} />
      </g>
      <Corazon x={200} y={120} escala={2.6} ritmo={paso === 2 ? 2 : 1.1} />
      <Tocable
        x={110}
        y={380}
        efecto="giro"
        sfx="brillo"
        invitar={paso === 0}
        radio={62}
        etiqueta="Flor"
        onToque={() => {
          if (paso !== 0) return
          setPaso(1)
          setAroma((a) => a + 1)
          audio.play('/audio/calma/inhalar.mp3', 0.8)
          void decir(L['e4-flor'])
        }}
      >
        <g className={aroma ? c.huele : undefined} key={aroma}>
          <Flor x={0} y={50} escala={3} />
        </g>
      </Tocable>
      {aroma > 0 &&
        [0, 1, 2].map((i) => (
          <circle key={`${aroma}-${i}`} cx={130 + i * 18} cy={350 - i * 14} r={7 - i} fill="#ff9ecb" className={c.aroma} style={{ animationDelay: `${i * 0.35}s` }} />
        ))}
      <Tocable
        x={295}
        y={390}
        efecto="temblor"
        sfx={null}
        invitar={paso === 1}
        radio={62}
        etiqueta="Vela"
        onToque={() => {
          if (paso !== 1) return
          setPaso(2)
          setSoplo((s) => s + 1)
          audio.play('/audio/calma/exhalar.mp3', 0.8)
          void decir(L['e4-vela']).then(() => {
            if (!completada) {
              completar()
              audio.sfx('bien')
              void decir(L['e4-c'])
            }
          })
        }}
      >
        <rect x={-16} y={-10} width={32} height={80} rx={6} fill="#fff4c2" stroke={T} strokeWidth={4} />
        <path d="M0 -10 v-10" stroke={T} strokeWidth={3} />
        <g key={soplo} className={soplo ? c.soplada : c.llama}>
          <path d="M0 -18 C-14 -36 -4 -50 0 -64 C6 -50 14 -36 0 -18 Z" fill="#ffb020" stroke={T} strokeWidth={3} strokeLinejoin="round" />
        </g>
      </Tocable>
      <TortuDibujo x={110} y={420} size={180} dentro expresion="tranquilo" />
    </svg>
  )
}

/** 5. Tortu sale con calma */
function Escena5({ completar, completada, decir }: SceneProps) {
  return (
    <svg viewBox="0 0 400 600">
      <Jardin cielo="#d8f1ff" />
      <Corazon x={200} y={150} escala={3} ritmo={1.9} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Garabato key={i} tipo="estrella" x={50 + i * 75} y={230 + (i % 2) * 35} escala={1.1} color="#fff4c2" className={c.brillito} />
      ))}
      <Tocable
        x={0}
        y={0}
        efecto="salto"
        sfx="pop"
        invitar={!completada}
        radio={110}
        etiqueta="Caparazón"
        onToque={() => {
          if (completada) return
          completar()
          audio.play('/audio/calma/campanita.mp3', 0.7)
          void decir(L['e5-c'])
        }}
      >
        <g transform="translate(200 400)">
          <TortuDibujo x={-125} y={-120} size={250} dentro={!completada} expresion="feliz" />
        </g>
      </Tocable>
    </svg>
  )
}

/** 6. Chispa echa humo: respirar juntos 3 veces */
function Escena6({ completar, completada, decir }: SceneProps) {
  const [veces, setVeces] = useState(0)
  const frases = [L['e6-1'], L['e6-2'], L['e6-3']]
  const tocar = async () => {
    if (veces >= 3) return
    const n = veces + 1
    setVeces(n)
    audio.play(n === 2 ? '/audio/calma/exhalar.mp3' : '/audio/calma/inhalar.mp3', 0.7)
    await decir(frases[n - 1])
    if (n === 3) {
      completar()
      audio.sfx('bien')
      void decir(L['e6-c'])
    }
  }
  return (
    <svg viewBox="0 0 400 600">
      <Jardin cielo="#ffe0cc" hojas={false} />
      <Tobogan x={280} y={450} escala={1.4} />
      {veces < 3 &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx={95 + i * 30} cy={230 - i * 16} r={16 - i * 3} fill="#cfcfcf" stroke={T} strokeWidth={2.5} className={c.humo} opacity={1 - veces * 0.33} style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
      <Tocable x={0} y={0} efecto="temblor" sfx={null} invitar={!completada} radio={80} etiqueta="Chispa" onToque={() => void tocar()}>
        <Chispa x={20} y={250} size={190} expresion={veces >= 3 ? 'tranquilo' : 'enojado'} animado={veces < 3} />
        <circle cx={115} cy={345} r={0} />
      </Tocable>
      <TortuDibujo x={190} y={380} size={190} expresion="feliz" />
      {veces > 0 && [0, 1, 2].map((i) => <Garabato key={i} tipo={i < veces ? 'corazon' : 'espiral'} x={90 + i * 40} y={500} escala={1.6} color={i < veces ? '#ff6f7d' : '#bbb'} />)}
    </svg>
  )
}

/** 7. Diente de león: soplar las semillas */
function Escena7({ completar, completada, decir }: SceneProps) {
  const semillas = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    return { x: Math.cos(a) * 34, y: Math.sin(a) * 34, dx: 160 + (i % 4) * 60, dy: -120 - (i % 3) * 70, g: 80 + i * 20, r: i * 0.12 }
  })
  return (
    <svg viewBox="0 0 400 600">
      <Jardin cielo="#ffd9e8" />
      <TortuDibujo x={20} y={400} size={170} expresion="feliz" />
      <Tocable
        x={290}
        y={300}
        efecto="salto"
        sfx={null}
        invitar={!completada}
        radio={90}
        etiqueta="Diente de león"
        onToque={() => {
          if (completada) return
          completar()
          audio.play('/audio/calma/semillas.mp3', 0.8)
          void decir(L['e7-c'])
        }}
      >
        <path d="M0 150 q-8 -60 0 -118" stroke="#4f9e34" strokeWidth={6} fill="none" strokeLinecap="round" />
        <g className={completada ? undefined : c.balanceo}>
          {!completada && <circle r={26} fill="#fff" opacity={0.0} />}
          {semillas.map((s, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y})`}>
              <g
                className={`${c.semilla} ${completada ? c.semillaVuela : ''}`}
                style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, '--giro': `${s.g}deg`, '--retraso': `${s.r}s` } as CSSProperties}
              >
                <path d={`M0 0 L${s.x * 0.5} ${s.y * 0.5}`} stroke="#fff" strokeWidth={2} opacity={0.9} />
                <circle r={5} fill="#fff" stroke={T} strokeWidth={2} />
              </g>
            </g>
          ))}
          <circle r={8} fill="#ffe27a" stroke={T} strokeWidth={2.5} />
        </g>
      </Tocable>
      <Pasto y={560} ancho={400} />
    </svg>
  )
}

const cuento: Story = {
  id: 'calma-cuento',
  titulo: 'La casita de Tortu',
  Portada,
  musica: '/audio/calma/musica.mp3',
  precargar: ['/audio/calma/musica.mp3', '/audio/calma/inhalar.mp3', '/audio/calma/exhalar.mp3', '/audio/calma/campanita.mp3', '/audio/calma/semillas.mp3'],
  escenas: [
    { id: 'e1', narracion: [L['e1-a'], L['e1-b']], Escena: Escena1 },
    { id: 'e2', narracion: [L['e2-a'], L['e2-b'], L['e2-c']], Escena: Escena2, esperaInteraccion: true, pista: 'Toca las 3 pelotas', sfxEntrada: 'zas' },
    { id: 'e3', narracion: [L['e3-a'], L['e3-b']], Escena: Escena3, esperaInteraccion: true, pista: 'Toca a Tortu' },
    { id: 'e4', narracion: [L['e4-a'], L['e4-b']], Escena: Escena4, esperaInteraccion: true, pista: 'Toca la flor y luego la vela' },
    { id: 'e5', narracion: [L['e5-a'], L['e5-b']], Escena: Escena5, esperaInteraccion: true, pista: 'Toca el caparazón' },
    { id: 'e6', narracion: [L['e6-a'], L['e6-b']], Escena: Escena6, esperaInteraccion: true, pista: 'Toca a Chispa 3 veces' },
    { id: 'e7', narracion: [L['e7-a'], L['e7-b']], Escena: Escena7, esperaInteraccion: true, pista: 'Toca el diente de león' },
  ],
  final: L.final,
}

export default cuento
