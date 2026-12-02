import type { SentimientoContenido } from '../types'

/** Alegría con Sol: cuento, canción con karaoke y actividad de pintar. */
const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
  musica: '/audio/alegria/musica.mp3',
}

export default contenido
