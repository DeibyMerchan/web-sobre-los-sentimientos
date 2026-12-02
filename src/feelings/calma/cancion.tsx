import { Garabato } from '../../components/scenery/Elementos'
import letra from './letra.json'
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
  letra,
}

export default cancion
