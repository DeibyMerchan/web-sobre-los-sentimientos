import type { Song } from '../../templates/song/types'

/**
 * «Está bien sentirse triste» — letra y música originales.
 * Los tiempos salen de `npm run audio` (tools/audio/sentimientos/tristeza.mjs, 88 bpm).
 */
const cancion: Song = {
  id: 'tristeza-cancion',
  titulo: 'Está bien sentirse triste',
  audio: '/audio/tristeza/cancion.mp3',
  bpm: 88,
  letra: [
    { t: 5.45, texto: 'Hoy cayó una gotita' },
    { t: 10.91, texto: 'y mi cara se mojó.' },
    { t: 16.36, texto: 'Algo en mi pecho chiquito' },
    { t: 21.82, texto: 'muy callado se quedó.' },
    { t: 27.27, texto: 'Plic, plic, plic, llueve en mi corazón,' },
    { t: 32.73, texto: 'y está bien sentirse triste, sí señor.' },
    { t: 38.18, texto: 'Puedo llorar un ratito,' },
    { t: 43.64, texto: 'luego el sol va a salir.' },
    { t: 49.09, texto: 'Hoy se rompió mi juguete' },
    { t: 54.55, texto: 'y no sé qué decir.' },
    { t: 60, texto: 'Pero cuento lo que siento' },
    { t: 65.45, texto: 'y me abraza un buen amigo.' },
    { t: 70.91, texto: 'Plic, plic, plic, llueve en mi corazón,' },
    { t: 76.36, texto: 'y está bien sentirse triste, sí señor.' },
    { t: 81.82, texto: 'Puedo llorar un ratito,' },
    { t: 87.27, texto: 'luego el sol va a salir.' },
    { t: 92.73, texto: '¡Y sale un arcoíris para mí!' },
  ],
  precargar: ['/audio/tristeza/cancion.mp3'],
}

export default cancion
