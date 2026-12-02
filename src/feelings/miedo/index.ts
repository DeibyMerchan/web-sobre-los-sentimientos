import type { SentimientoContenido } from '../types'

/** Miedo — Tembli. Cuento, canción y actividad (todo original). */
const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
  musica: '/audio/miedo/noche.mp3',
}
export default contenido
