import type { SentimientoContenido } from '../types'

/** Enojo con Chispa: cuento, canción y actividad (semáforo). */
const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
  musica: '/audio/enojo/musica.mp3',
}
export default contenido
