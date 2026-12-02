import type { ComponentType } from 'react'
import type { SfxName } from '../../core/audio/engine'
import type { NarrationLine } from '../../core/audio/narrator'

/** Lo que recibe cada escena del cuento. */
export type SceneProps = {
  /** Índice de la línea de narración que se está leyendo (-1 antes de empezar) */
  linea: number
  /** true mientras el narrador habla */
  narrando: boolean
  /** Marca la escena como completada (si `esperaInteraccion` es true, habilita "siguiente") */
  completar: () => void
  /** true cuando la escena ya está completada */
  completada: boolean
  /** Dice una línea extra (p. ej. al tocar un objeto) */
  decir: (linea: NarrationLine | string) => Promise<void>
  sfx: (nombre: SfxName) => void
}

export type StoryScene = {
  id: string
  /** Se leen en orden al entrar en la escena */
  narracion: NarrationLine[]
  /** Dibujo de la escena. Recomendado: <svg viewBox="0 0 400 600"> */
  Escena: ComponentType<SceneProps>
  /** Si es true, el botón "siguiente" aparece solo cuando la escena llama a completar() */
  esperaInteraccion?: boolean
  /** Pista que se muestra mientras se espera la interacción, p. ej. "Toca a Sol" */
  pista?: string
  /** Efecto al entrar a la escena */
  sfxEntrada?: SfxName
}

export type Story = {
  id: string
  titulo: string
  /** Portada (ocupa el escenario completo) */
  Portada: ComponentType
  escenas: StoryScene[]
  /** Música de fondo durante el cuento (baja sola cuando habla el narrador) */
  musica?: string
  /** Archivos para precargar con la pantalla de carga (audios, imágenes) */
  precargar?: string[]
  /** Frase final (se narra) */
  final?: NarrationLine
}
