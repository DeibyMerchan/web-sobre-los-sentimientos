import { Gotita, Sol, Tembli, Tortu } from '../../components/characters/Personajes'
import letra from './letra.json'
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
  letra,
}

export default cancion
