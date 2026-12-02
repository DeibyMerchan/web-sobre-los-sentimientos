import { Chispa } from '../../components/characters/Personajes'
import letra from './letra.json'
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
  letra,
}

export default cancion
