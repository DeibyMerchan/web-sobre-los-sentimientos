import type { SentimientoContenido } from '../types'

const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
  musica: '/audio/calma/musica.mp3',
}
export default contenido
