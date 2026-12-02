import type { ComponentType } from 'react'

export type LyricLine = {
  /** Segundo en el que empieza el verso */
  t: number
  texto: string
  /** Segundo (desde `t`) en que empieza a sonar cada palabra; lo escribe `npm run cantar` */
  p?: number[]
  /** Segundo (desde `t`) en que termina de cantarse el verso */
  f?: number
}

export type Song = {
  id: string
  titulo: string
  /** mp3 de la canción (instrumental o cantada) */
  audio: string
  /** Pulsos por minuto: el personaje baila a este ritmo */
  bpm: number
  letra: LyricLine[]
  /** Personaje o escena que baila. Recibe `pulso` (duración de un pulso en s) y `sonando`. */
  Bailarin?: ComponentType<{ pulso: number; sonando: boolean }>
  /**
   * Video de referencia opcional de YouTube (se muestra como botón aparte y solo se
   * carga si el niño lo toca). Usar solo si de verdad aporta.
   */
  youtube?: { id: string; titulo: string }
  precargar?: string[]
}
