import type { Story } from '../../templates/story/types'
import { Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Escena7, L, Portada } from './escenas/escenas'

/** Cuento original de ALEGRÍA: "Sol y la fiesta del patio". */
const cuento: Story = {
  id: 'alegria-cuento',
  titulo: 'Sol y la fiesta del patio',
  Portada,
  escenas: [
    { id: 'e1', narracion: [L['e1-a'], L['e1-b']], Escena: Escena1 },
    { id: 'e2', narracion: [L['e2-a'], L['e2-b']], Escena: Escena2, esperaInteraccion: true, pista: 'Toca a Sol' },
    { id: 'e3', narracion: [L['e3-a'], L['e3-b']], Escena: Escena3, esperaInteraccion: true, pista: 'Toca las 5 flores', sfxEntrada: 'zas' },
    { id: 'e4', narracion: [L['e4-a'], L['e4-b']], Escena: Escena4, sfxEntrada: 'brillo' },
    { id: 'e5', narracion: [L['e5-a'], L['e5-b']], Escena: Escena5, esperaInteraccion: true, pista: 'Toca a los 4 amigos' },
    { id: 'e6', narracion: [L['e6-a'], L['e6-b']], Escena: Escena6, sfxEntrada: 'bien' },
    { id: 'e7', narracion: [L['e7-a'], L['e7-b']], Escena: Escena7 },
  ],
  final: L.final,
}

export default cuento
