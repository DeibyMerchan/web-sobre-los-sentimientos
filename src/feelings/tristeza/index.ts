import type { SentimientoContenido } from '../types'

/** Tristeza — Gotita. Cuento, canción y actividad originales. */
const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
  musica: '/audio/tristeza/musica.mp3',
}

export default contenido
