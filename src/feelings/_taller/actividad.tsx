import { useState } from 'react'
import { Chispa, Gotita, Sol, Tembli, Tortu } from '../../components/characters/Personajes'
import { Elegir, type RondaElegir } from '../../templates/activity/Elegir'
import { Emparejar } from '../../templates/activity/Emparejar'
import type { Activity, ActivityProps } from '../../templates/activity/types'

/**
 * Actividad de EJEMPLO: combina las dos plantillas (Elegir y Emparejar).
 * Una actividad real puede usar una de ellas o un juego propio.
 */
const RONDAS: RondaElegir[] = [
  {
    pregunta: { id: 'p1', text: '¿Quién está alegre?' },
    opciones: [
      { id: 'sol', etiqueta: 'Sol', contenido: <Sol size="100%" animado={false} />, correcta: true },
      { id: 'gotita', etiqueta: 'Gotita', contenido: <Gotita size="100%" animado={false} /> },
    ],
  },
  {
    pregunta: { id: 'p2', text: '¿Quién está en calma?' },
    opciones: [
      { id: 'chispa', etiqueta: 'Chispa', contenido: <Chispa size="100%" animado={false} /> },
      { id: 'tembli', etiqueta: 'Tembli', contenido: <Tembli size="100%" animado={false} /> },
      { id: 'tortu', etiqueta: 'Tortu', contenido: <Tortu size="100%" animado={false} />, correcta: true },
    ],
  },
]

function Juego(p: ActivityProps) {
  const [fase, setFase] = useState(0)
  if (fase === 0) return <Elegir {...p} rondas={RONDAS} terminar={() => setFase(1)} />
  return (
    <Emparejar
      {...p}
      destinos={[
        { id: 'feliz', etiqueta: 'Feliz', contenido: <Sol size="100%" animado={false} /> },
        { id: 'triste', etiqueta: 'Triste', contenido: <Gotita size="100%" animado={false} /> },
      ]}
      piezas={[
        { id: 'a', etiqueta: 'Cara feliz', destino: 'feliz', contenido: <Tortu expresion="feliz" size="100%" animado={false} /> },
        { id: 'b', etiqueta: 'Cara triste', destino: 'triste', contenido: <Tembli expresion="triste" size="100%" animado={false} /> },
        { id: 'c', etiqueta: 'Cara feliz', destino: 'feliz', contenido: <Chispa expresion="feliz" size="100%" animado={false} /> },
      ]}
    />
  )
}

const actividad: Activity = {
  id: 'taller-actividad',
  titulo: '¿Cómo se sienten?',
  instruccion: { id: 'inst', text: 'Mira a los amigos. ¿Quién está alegre? Tócalo.' },
  felicitacion: { id: 'fel', text: '¡Excelente! Reconoces muy bien los sentimientos.' },
  Juego,
}

export default actividad
