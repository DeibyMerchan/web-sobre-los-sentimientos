import { lineas } from '../../core/audio/narrator'
import type { Story } from '../../templates/story/types'
import { Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Escena7, Portada } from './escenas/Escenas'
import textos from './narracion.json'

/** "Tembli y la noche del patio" — cuento original. */
const L = lineas('miedo', textos)

const cuento: Story = {
  id: 'miedo-cuento',
  titulo: L.portada.text,
  Portada,
  musica: '/audio/miedo/noche.mp3',
  precargar: ['viento', 'toc', 'latido', 'miau', 'aire', 'linterna'].map((n) => `/audio/miedo/sfx-${n}.mp3`),
  escenas: [
    { id: 'e1', narracion: [L['e1-a'], L['e1-b']], Escena: Escena1 },
    { id: 'e2', narracion: [L['e2-a'], L['e2-b']], Escena: Escena2, esperaInteraccion: true, pista: 'Toca la sombra' },
    { id: 'e3', narracion: [L['e3-a'], L['e3-b']], Escena: Escena3, esperaInteraccion: true, pista: 'Toca el tobogán' },
    { id: 'e4', narracion: [L['e4-a'], L['e4-b']], Escena: Escena4, esperaInteraccion: true, pista: 'Toca los ojitos' },
    { id: 'e5', narracion: [L['e5-a'], L['e5-b']], Escena: Escena5, esperaInteraccion: true, pista: 'Toca el globo 3 veces' },
    { id: 'e6', narracion: [L['e6-a'], L['e6-b']], Escena: Escena6, esperaInteraccion: true, pista: 'Toca la linterna' },
    { id: 'e7', narracion: [L['e7-a'], L['e7-b']], Escena: Escena7 },
  ],
  final: L.final,
}

export default cuento
