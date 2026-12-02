import letra from './letra.json'
import type { Song } from '../../templates/song/types'

/**
 * "Tiemblo, tiemblo" — canción original (música: tools/audio/sentimientos/miedo.mjs).
 * La letra y sus tiempos están en letra.json (2 compases de introducción y un verso cada 2 compases).
 */
const cancion: Song = {
  id: 'miedo-cancion',
  titulo: 'Tiemblo, tiemblo',
  audio: '/audio/miedo/cancion.mp3',
  bpm: 104,
  letra,
}

export default cancion
