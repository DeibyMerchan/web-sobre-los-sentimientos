import type { ComponentType } from 'react'
import type { SfxName } from '../../core/audio/engine'
import type { NarrationLine } from '../../core/audio/narrator'

/** Lo que recibe el juego de una actividad. */
export type ActivityProps = {
  /** Llamar cuando el niño termina. Muestra la celebración y da la estrella. */
  terminar: () => void
  decir: (linea: NarrationLine | string) => Promise<void>
  sfx: (nombre: SfxName) => void
  /** Cambia cada vez que se pulsa "jugar otra vez" (útil como `key` para reiniciar) */
  ronda: number
}

export type Activity = {
  id: string
  titulo: string
  /** Instrucción que se narra al empezar */
  instruccion: NarrationLine
  Juego: ComponentType<ActivityProps>
  /** Frase al terminar */
  felicitacion?: NarrationLine
  musica?: string
  precargar?: string[]
}
