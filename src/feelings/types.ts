import type { ComponentType } from 'react'
import type { PersonajeId } from '../components/characters/Personajes'
import type { Clima } from '../components/scenery/Escenario'
import type { Activity } from '../templates/activity/types'
import type { Song } from '../templates/song/types'
import type { Story } from '../templates/story/types'

export type SentimientoId = 'alegria' | 'tristeza' | 'miedo' | 'enojo' | 'calma'

/** Datos fijos de cada sentimiento (viven en registry.ts y casi no cambian). */
export type SentimientoMeta = {
  id: SentimientoId | 'taller'
  nombre: string
  personaje: PersonajeId
  nombrePersonaje: string
  /** Saludo que dice el personaje en su página (se narra en voz alta) */
  saludo: string
  clima: Clima
  /** Variables CSS: base, oscuro y claro */
  color: string
  colorOscuro: string
  colorClaro: string
  oculto?: boolean
}

/**
 * Contenido de un sentimiento. Cada parte se carga bajo demanda (code-splitting),
 * así el celular solo descarga lo que el niño abre.
 * Si una parte no existe todavía, la página muestra "¡Muy pronto!".
 */
export type SentimientoContenido = {
  cuento?: () => Promise<{ default: Story }>
  cancion?: () => Promise<{ default: Song }>
  actividad?: () => Promise<{ default: Activity }>
  /** Música de fondo propia del sentimiento (opcional, si no suena la del patio) */
  musica?: string
  /** Reemplaza el saludo del personaje definido en registry.ts */
  saludo?: string
}

export type { ComponentType }
