import { useSyncExternalStore } from 'react'

/**
 * Estrellas ganadas por el niño en este dispositivo (cuento, canción y actividad
 * de cada sentimiento). Es solo una comodidad: si no hay almacenamiento, funciona igual.
 */
export type Parte = 'cuento' | 'cancion' | 'actividad'
type Progreso = Record<string, Partial<Record<Parte, true>>>

const KEY = 'sentimientos:estrellas'
let state: Progreso = read()
const listeners = new Set<() => void>()

function read(): Progreso {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Progreso
  } catch {
    return {}
  }
}

export function ganarEstrella(sentimiento: string, parte: Parte) {
  if (state[sentimiento]?.[parte]) return
  state = { ...state, [sentimiento]: { ...state[sentimiento], [parte]: true } }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* sin almacenamiento */
  }
  listeners.forEach((l) => l())
}

export function useProgreso() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => state,
  )
}

export const estrellasDe = (p: Progreso, sentimiento: string) => Object.keys(p[sentimiento] ?? {}).length
