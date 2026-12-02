import type { SentimientoContenido } from '../types'

/**
 * Taller de ejemplo (ruta /taller, no aparece en el inicio).
 * Sirve de referencia para construir cada sentimiento: copiar esta carpeta
 * a src/feelings/<id>/ y reemplazar el contenido.
 */
const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
}

export default contenido
