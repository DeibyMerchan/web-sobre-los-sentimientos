import { Chispa } from '../../components/characters/Personajes'
import type { Song } from '../../templates/song/types'
import s from './enojo.module.css'
import { AUDIO, Humo, LUCES, T } from './piezas'

/**
 * "El semáforo de Chispa": canción original (letra y música propias).
 * Los tiempos salen de tools/audio/sentimientos/enojo.mjs (compás = 2.3077 s, 104 bpm).
 */

function Bailarin({ pulso, sonando }: { pulso: number; sonando: boolean }) {
  return (
    <div className={`${s.bailarin} ${sonando ? s.sonando : ''}`} style={{ '--pulso': `${pulso}s` } as React.CSSProperties}>
      <svg viewBox="0 0 300 300" aria-hidden>
        <g className={s.baila}>
          <Chispa x={20} y={30} size={210} expresion={sonando ? 'feliz' : 'enojado'} animado={false} />
        </g>
        <g className={s.humoBaile}>
          <g transform="translate(40 40)">
            <Humo escala={0.8} />
          </g>
        </g>
        <g transform="translate(255 150)">
          <rect x={-26} y={-75} width={52} height={150} rx={14} fill="#4a4a5e" stroke={T} strokeWidth={3.5} />
          {LUCES.map((l, i) => (
            <circle key={l.id} cx={0} cy={-45 + i * 45} r={15} fill={l.apagado} stroke={T} strokeWidth={3} />
          ))}
          <g>
            {LUCES.map((l, i) => (
              <circle key={l.id} className={s.luzCiclo} cx={0} cy={-45 + i * 45} r={15} fill={l.color} stroke={T} strokeWidth={3} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}

const cancion: Song = {
  id: 'enojo-cancion',
  titulo: 'El semáforo de Chispa',
  audio: AUDIO.cancion,
  bpm: 104,
  Bailarin,
  precargar: [AUDIO.cancion],
  letra: [
    // Estrofa 1
    { t: 4.62, texto: 'Se cayó mi torre, ¡grrr!' },
    { t: 9.23, texto: 'me sube el fuego al corazón,' },
    { t: 13.85, texto: 'pataleo, hago ruido,' },
    { t: 18.46, texto: 'pero así no se arregla, no.' },
    // Coro
    { t: 23.08, texto: 'Rojo: ¡me paro, alto ya!' },
    { t: 27.69, texto: 'Amarillo: respiro y soplo,' },
    { t: 32.31, texto: 'Verde: cuento lo que siento,' },
    { t: 36.92, texto: 'y el enojo se va, se va.' },
    // Estrofa 2
    { t: 41.54, texto: 'Si algo me molesta mucho' },
    { t: 46.15, texto: 'no le pego a nadie, no,' },
    { t: 50.77, texto: 'cuento hasta diez despacito' },
    { t: 55.38, texto: 'y el humo se va, adiós.' },
    // Puente
    { t: 60.0, texto: 'Aire por la nariz, como oliendo una flor…' },
    { t: 64.62, texto: 'y soplo despacito, como un globo… ¡fuuu!' },
    // Coro
    { t: 69.23, texto: 'Rojo: ¡me paro, alto ya!' },
    { t: 73.85, texto: 'Amarillo: respiro y soplo,' },
    { t: 78.46, texto: 'Verde: cuento lo que siento,' },
    { t: 83.08, texto: 'y el enojo se va, se va.' },
    // Final
    { t: 87.69, texto: '¡Enojarse está bien!' },
  ],
}

export default cancion
