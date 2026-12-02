import { Gotita, Sol, Tembli, Tortu } from '../../components/characters/Personajes'
import type { Song } from '../../templates/song/types'
import s from './alegria.module.css'

/** Sol al centro y los amigos saltando al ritmo. */
function Bailarines({ pulso, sonando }: { pulso: number; sonando: boolean }) {
  const dur = { animationDuration: `${pulso * 2}s`, animationPlayState: sonando ? 'running' : 'paused' }
  return (
    <svg viewBox="0 0 300 300" width="100%" height="100%">
      <g className={s.baila} style={dur}><Sol x={65} y={20} size={170} animado={false} /></g>
      <g className={`${s.baila} ${s.baila2}`} style={dur}><Gotita x={0} y={170} size={100} expresion="feliz" animado={false} /></g>
      <g className={`${s.baila} ${s.baila3}`} style={dur}><Tembli x={100} y={190} size={100} expresion="feliz" animado={false} /></g>
      <g className={`${s.baila} ${s.baila2}`} style={dur}><Tortu x={200} y={170} size={100} expresion="feliz" animado={false} /></g>
    </svg>
  )
}

const cancion: Song = {
  id: 'alegria-cancion',
  titulo: '¡Brilla, alegría!',
  audio: '/audio/alegria/cancion.mp3',
  bpm: 120,
  Bailarin: Bailarines,
  letra: [
    ['Sale el sol, ya es de mañana,'],
    ['salto de la cama con ganas.'],
    ['Siento cosquillas en la panza,'],
    ['¡la alegría baila y no se cansa!'],
    ['¡Alegría, alegría, brilla, brilla en mí!'],
    ['Salta, salta, vamos todos a reír.'],
    ['Con mis amigos bajo el cielo azul,'],
    ['¡tengo el corazón lleno de luz!'],
    ['Aplaudo fuerte: una, dos, tres,'],
    ['doy una vuelta y otra vez.'],
    ['Comparto mi risa, la quiero dar,'],
    ['¡la alegría crece al regalar!'],
    ['¡Alegría, alegría, brilla, brilla en mí!'],
    ['Salta, salta, vamos todos a reír.'],
    ['Con mis amigos bajo el cielo azul,'],
    ['¡tengo el corazón lleno de luz!'],
  ].map(([texto], i) => ({ t: 4 + i * 4, texto })),
}

export default cancion
