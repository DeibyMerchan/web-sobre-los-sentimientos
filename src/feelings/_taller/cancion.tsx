import type { Song } from '../../templates/song/types'

/**
 * Canción de EJEMPLO (letra y música originales, generada con `npm run audio`).
 * Los tiempos `t` marcan en qué segundo empieza cada verso.
 */
const cancion: Song = {
  id: 'taller-cancion',
  titulo: 'Colores en mi corazón',
  audio: '/audio/musica/cancion-ejemplo.mp3',
  bpm: 100,
  letra: [
    { t: 4.8, texto: 'Pinto el cielo de azul,' },
    { t: 9.6, texto: 'pinto el sol amarillo,' },
    { t: 14.4, texto: 'cada cosa que siento' },
    { t: 19.2, texto: 'la canto muy sencillo.' },
    { t: 24.0, texto: 'Alegre, triste o con miedo,' },
    { t: 28.8, texto: 'enojado o en calma,' },
    { t: 33.6, texto: 'todo lo que yo siento' },
    { t: 38.4, texto: 'tiene un lugar en mi alma.' },
  ],
}

export default cancion
