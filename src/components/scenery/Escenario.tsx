import { memo, type ReactNode } from 'react'
import { Arbol, Arcoiris, Cerca, Columpio, Flor, Garabato, Luna, Nube, Pasto, Pelota, SolDibujo, Tobogan } from './Elementos'
import s from './escenario.module.css'

/**
 * Fondo de página: cielo + patio de juegos dibujado con crayones.
 * `clima` cambia el ambiente según el sentimiento.
 * Todo se anima solo con transform/opacity (fluido en celulares).
 */
export type Clima = 'soleado' | 'lluvia' | 'noche' | 'atardecer' | 'brisa'

type Props = {
  clima?: Clima
  /** Mostrar el patio (columpio, tobogán, árbol). Si es false solo cielo y pasto. */
  patio?: boolean
  children?: ReactNode
}

export const Escenario = memo(function Escenario({ clima = 'soleado', patio = true, children }: Props) {
  return (
    <div className={`${s.escenario} ${s[clima]}`} aria-hidden>
      {/* astro */}
      <svg className={s.astro} viewBox="-80 -80 160 160">
        {clima === 'noche' ? <Luna /> : clima === 'lluvia' ? null : <SolDibujo className={s.solGira} />}
      </svg>

      {/* nubes que viajan */}
      <svg className={`${s.nube} ${s.nube1}`} viewBox="-10 -5 125 60">
        <Nube color={clima === 'lluvia' ? '#cfd9e6' : clima === 'noche' ? '#b9b0dd' : '#fff'} />
      </svg>
      <svg className={`${s.nube} ${s.nube2}`} viewBox="-10 -5 125 60">
        <Nube color={clima === 'lluvia' ? '#dde5ef' : clima === 'noche' ? '#a99fd3' : '#fff'} />
      </svg>
      <svg className={`${s.nube} ${s.nube3}`} viewBox="-10 -5 125 60">
        <Nube color={clima === 'lluvia' ? '#c4cfdc' : '#fff'} />
      </svg>

      {/* partículas según el clima */}
      {clima === 'lluvia' && (
        <div className={s.lluvia}>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.17) % 1.2}s` }} />
          ))}
        </div>
      )}
      {clima === 'noche' && (
        <svg className={s.estrellas} viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">
          {Array.from({ length: 14 }, (_, i) => (
            <Garabato
              key={i}
              tipo="estrella"
              color="#fff4c2"
              x={(i * 89) % 400}
              y={20 + ((i * 53) % 220)}
              escala={0.5 + (i % 3) * 0.2}
              className={s.titila}
            />
          ))}
        </svg>
      )}
      {clima === 'brisa' && (
        <div className={s.hojas}>
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} style={{ top: `${10 + ((i * 23) % 55)}%`, animationDelay: `${i * 1.3}s` }} />
          ))}
        </div>
      )}
      {clima === 'soleado' && (
        <svg className={s.arcoiris} viewBox="-110 -110 220 120">
          <Arcoiris />
        </svg>
      )}

      {/* suelo y patio */}
      {/* el suelo mide 3 veces el ancho del patio: en celular se ve el centro y en pantallas anchas no se agranda de más */}
      <svg className={s.suelo} viewBox="-400 0 1200 170" preserveAspectRatio="xMidYMax slice">
        {patio && (
          <>
            <Arbol x={52} y={62} escala={0.9} copa={clima === 'noche' ? '#4c9a7a' : clima === 'atardecer' ? '#8ccf6a' : '#5cc98b'} />
            <Columpio x={330} y={64} escala={0.8} animado />
            <Tobogan x={190} y={66} escala={0.7} />
            <Arbol x={-220} y={62} escala={0.8} />
            <Arbol x={640} y={62} escala={0.85} copa="#7bd39b" />
          </>
        )}
        <Cerca x={-400} y={64} ancho={1200} />
        <Pasto x={-400} y={56} ancho={1200} color={clima === 'noche' ? '#5f9e57' : '#7bc950'} />
        <Flor x={110} y={110} color="#ff9ecb" />
        <Flor x={270} y={124} color="#ffc93c" />
        <Flor x={360} y={104} color="#9b72cf" />
        <Flor x={-120} y={112} color="#ffc93c" />
        <Flor x={-300} y={124} color="#ff5e57" />
        <Flor x={520} y={118} color="#ff9ecb" />
        <Flor x={700} y={108} color="#4d96ff" />
        <Pelota x={240} y={98} escala={0.8} />
      </svg>
      {children}
    </div>
  )
})
