import type { SentimientoContenido, SentimientoId, SentimientoMeta } from './types'
import alegria from './alegria'
import calma from './calma'
import enojo from './enojo'
import miedo from './miedo'
import tristeza from './tristeza'
import taller from './_taller'

/**
 * Registro central de sentimientos.
 * ⚠️ Los hilos de cada sentimiento NO necesitan tocar este archivo:
 * todo su trabajo va dentro de src/feelings/<id>/ y public/audio/<id>/.
 */
export const SENTIMIENTOS: SentimientoMeta[] = [
  {
    id: 'alegria',
    nombre: 'Alegría',
    personaje: 'sol',
    nombrePersonaje: 'Sol',
    saludo: '¡Hola! Soy Sol. Cuando estoy alegre, ¡brillo muchísimo!',
    clima: 'soleado',
    color: 'var(--alegria)',
    colorOscuro: 'var(--alegria-osc)',
    colorClaro: 'var(--alegria-claro)',
  },
  {
    id: 'tristeza',
    nombre: 'Tristeza',
    personaje: 'gotita',
    nombrePersonaje: 'Gotita',
    saludo: 'Hola, soy Gotita. A veces me siento triste, y eso también está bien.',
    clima: 'lluvia',
    color: 'var(--tristeza)',
    colorOscuro: 'var(--tristeza-osc)',
    colorClaro: 'var(--tristeza-claro)',
  },
  {
    id: 'miedo',
    nombre: 'Miedo',
    personaje: 'tembli',
    nombrePersonaje: 'Tembli',
    saludo: 'Ho… hola. Soy Tembli. Cuando tengo miedo, ¡tiemblo un poquito!',
    clima: 'noche',
    color: 'var(--miedo)',
    colorOscuro: 'var(--miedo-osc)',
    colorClaro: 'var(--miedo-claro)',
  },
  {
    id: 'enojo',
    nombre: 'Enojo',
    personaje: 'chispa',
    nombrePersonaje: 'Chispa',
    saludo: '¡Grrr! Soy Chispa. Cuando me enojo, ¡echo humo como un volcán!',
    clima: 'atardecer',
    color: 'var(--enojo)',
    colorOscuro: 'var(--enojo-osc)',
    colorClaro: 'var(--enojo-claro)',
  },
  {
    id: 'calma',
    nombre: 'Calma',
    personaje: 'tortu',
    nombrePersonaje: 'Tortu',
    saludo: 'Hola… soy Tortu. Respiro despacito y me siento en calma.',
    clima: 'brisa',
    color: 'var(--calma)',
    colorOscuro: 'var(--calma-osc)',
    colorClaro: 'var(--calma-claro)',
  },
  {
    // Ejemplos de las plantillas (no aparece en el inicio). Ruta: /taller
    id: 'taller',
    nombre: 'Taller',
    personaje: 'sol',
    nombrePersonaje: 'Sol',
    saludo: '¡Bienvenido al taller de crayones!',
    clima: 'soleado',
    color: '#ff9ecb',
    colorOscuro: '#d6578f',
    colorClaro: '#ffe3f0',
    oculto: true,
  },
]

export const CONTENIDO: Record<SentimientoId | 'taller', SentimientoContenido> = {
  alegria,
  tristeza,
  miedo,
  enojo,
  calma,
  taller,
}

export const getSentimiento = (id: string | undefined) => SENTIMIENTOS.find((s) => s.id === id)
