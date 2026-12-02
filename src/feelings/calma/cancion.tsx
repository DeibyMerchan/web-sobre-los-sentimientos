import { Garabato } from '../../components/scenery/Elementos'
import type { Song } from '../../templates/song/types'
import c from './calma.module.css'
import { TortuDibujo } from './escenas/Piezas'

/** Canción original: "Con calma, como Tortu". La música se genera en tools/audio/sentimientos/calma.mjs */

function Bailarin({ sonando }: { pulso: number; sonando: boolean }) {
  return (
    <div className={`${c.bailarin} ${sonando ? c.sonando : ''}`}>
      <svg viewBox="0 0 240 220">
        <circle className={c.aro} cx="120" cy="115" r="92" fill="#dcf5e7" stroke="#fff" strokeWidth={6} strokeDasharray="14 12" />
        <g className={c.mece}>
          <TortuDibujo x={20} y={20} size={200} expresion={sonando ? 'feliz' : 'tranquilo'} />
        </g>
        {[0, 1, 2].map((i) => (
          <Garabato key={i} tipo="estrella" x={30 + i * 90} y={26 + (i % 2) * 14} escala={1.1} color="#fff4c2" className={c.brillito} />
        ))}
      </svg>
    </div>
  )
}

const cancion: Song = {
  id: 'calma-cancion',
  titulo: 'Con calma, como Tortu',
  audio: '/audio/calma/cancion.mp3',
  bpm: 88,
  Bailarin,
  precargar: ['/audio/calma/cancion.mp3'],
  letra: [
    { t: 5.45, texto: 'Tortu camina despacito,' },
    { t: 10.91, texto: 'sin prisa y sin correr,' },
    { t: 16.36, texto: 'si el corazón va muy rápido' },
    { t: 21.82, texto: 'se detiene a respirar.' },
    { t: 27.27, texto: 'Inhala, huele la flor,' },
    { t: 32.73, texto: 'exhala, sopla la vela,' },
    { t: 38.18, texto: 'uno, dos, tres, con calma' },
    { t: 43.64, texto: 'se me pasa la tormenta.' },
    { t: 49.09, texto: 'Aaah… todo está en calma.' },
    { t: 54.55, texto: 'Entro en mi casita verde,' },
    { t: 60, texto: 'todo es quieto y suave,' },
    { t: 65.45, texto: 'mi cuerpo es una pluma,' },
    { t: 70.91, texto: 'mi mente, un cielo azul.' },
    { t: 76.36, texto: 'Inhala, huele la flor,' },
    { t: 81.82, texto: 'exhala, sopla la vela,' },
    { t: 87.27, texto: 'uno, dos, tres, con calma' },
    { t: 92.73, texto: 'se me pasa la tormenta.' },
    { t: 98.18, texto: 'Con calma, como Tortu.' },
  ],
}

export default cancion
