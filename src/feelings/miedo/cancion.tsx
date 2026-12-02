import type { Song } from '../../templates/song/types'

/**
 * "Tiemblo, tiemblo" — canción original (música: tools/audio/sentimientos/miedo.mjs).
 * Los tiempos salen de `npm run audio`: 2 compases de introducción y un verso cada 2 compases.
 */
const T0 = 4.62
const PASO = 4.615
const versos = [
  'Cuando se apaga el día en el patio,',
  'tiemblo, tiemblo, tiemblo así.',
  'Las sombras bailan en la pared,',
  'y yo me escondo aquí.',
  // coro
  'Tengo miedo y está bien,',
  'lo puedo respirar.',
  'Si me abrazo y pido ayuda,',
  '¡se me empieza a quitar!',
  // estrofa 2
  'Hay un ruido que hace toc, toc, toc,',
  '¿quién será, quién será?',
  'Prendo mi luz y miro bien,',
  '¡era solo una pelota!',
  // coro
  'Tengo miedo y está bien,',
  'lo puedo respirar.',
  'Si me abrazo y pido ayuda,',
  '¡se me empieza a quitar!',
  // final
  'Tembli ya no tiembla tanto,',
  '¡qué valiente soy hoy!',
]

const cancion: Song = {
  id: 'miedo-cancion',
  titulo: 'Tiemblo, tiemblo',
  audio: '/audio/miedo/cancion.mp3',
  bpm: 104,
  letra: versos.map((texto, i) => ({ t: +(T0 + i * PASO).toFixed(2), texto })),
}

export default cancion
