import letra from './letra.json'
import type { Song } from '../../templates/song/types'

/**
 * «Está bien sentirse triste» — letra y música originales.
 * Los tiempos salen de `npm run audio` (tools/audio/sentimientos/tristeza.mjs, 88 bpm).
 */
const cancion: Song = {
  id: 'tristeza-cancion',
  titulo: 'Está bien sentirse triste',
  audio: '/audio/tristeza/cancion.mp3',
  bpm: 88,
  letra,
  precargar: ['/audio/tristeza/cancion.mp3'],
}

export default cancion
