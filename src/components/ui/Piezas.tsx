import { memo, useMemo, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from '../../core/router'
import { audio } from '../../core/audio/engine'
import { useAudioState } from '../../core/audio/hooks'
import { RoughFrame } from '../rough/RoughFrame'
import { CrayonButton } from './CrayonButton'
import { IconoAtras, IconoCasa, IconoEstrella, IconoMusica, IconoSonido } from './Iconos'
import s from './ui.module.css'

/** Hoja de papel con borde dibujado a mano. */
export function PaperCard({
  children,
  color = 'var(--papel)',
  scribble,
  seed = 11,
  className,
  style,
  w = 300,
  h = 200,
}: {
  children: ReactNode
  color?: string
  scribble?: string
  seed?: number
  className?: string
  style?: CSSProperties
  w?: number
  h?: number
}) {
  return (
    <div className={[s.papel, className].filter(Boolean).join(' ')} style={style}>
      <RoughFrame w={w} h={h} fill={color} scribble={scribble} seed={seed} />
      <div className={s.papelContenido}>{children}</div>
    </div>
  )
}

/** Globo de diálogo. Si se pasa `leido`, colorea las letras ya leídas (karaoke). */
export function SpeechBubble({
  texto,
  leido,
  color = '#fff',
  className,
  style,
}: {
  texto: string
  leido?: number
  color?: string
  className?: string
  style?: CSSProperties
}) {
  const corte = leido === undefined ? texto.length : finDePalabra(texto, leido)
  return (
    <div className={[s.globo, className].filter(Boolean).join(' ')} style={style} aria-live="polite">
      <RoughFrame w={300} h={120} fill={color} seed={21} />
      <svg className={s.globoCola} viewBox="0 0 30 22" aria-hidden>
        <path d="M2 0 L10 20 L22 0" fill={color} stroke="var(--tinta)" strokeWidth={3} strokeLinejoin="round" />
        <path d="M0 1 H24" stroke={color} strokeWidth={5} />
      </svg>
      <p className={s.globoTexto} style={{ margin: 0 }}>
        {leido === undefined ? (
          texto
        ) : (
          <>
            <span className={s.palabraLeida}>{texto.slice(0, corte)}</span>
            {texto.slice(corte)}
          </>
        )}
      </p>
    </div>
  )
}

/** Avanza hasta el final de la palabra para que el resaltado no corte letras. */
export function finDePalabra(texto: string, i: number) {
  if (i <= 0) return 0
  const m = /[\s,.;:!?¡¿]/.exec(texto.slice(i))
  return m ? i + m.index : texto.length
}

/** Barra superior: volver / inicio + controles de sonido. */
export function TopBar({ volverA, casa = true }: { volverA?: string; casa?: boolean }) {
  const nav = useNavigate()
  const { muted, musicOn } = useAudioState()
  return (
    <nav className={s.barra} aria-label="Controles">
      <div className={s.barraGrupo}>
        {volverA && (
          <CrayonButton
            size="redondo"
            className={s.chico}
            seed={5}
            icon={<IconoAtras size={28} />}
            aria-label="Volver"
            onClick={() => nav(volverA)}
          />
        )}
        {casa && (
          <CrayonButton
            size="redondo"
            className={s.chico}
            seed={6}
            icon={<IconoCasa size={28} />}
            aria-label="Ir al inicio"
            onClick={() => nav('/')}
          />
        )}
      </div>
      <div className={s.barraGrupo}>
        <CrayonButton
          size="redondo"
          className={s.chico}
          seed={8}
          color={musicOn ? 'var(--papel)' : '#ddd'}
          icon={<IconoMusica size={26} apagado={!musicOn} />}
          aria-label={musicOn ? 'Apagar música' : 'Encender música'}
          onClick={() => audio.setMusicOn(!musicOn)}
        />
        <CrayonButton
          size="redondo"
          className={s.chico}
          seed={9}
          sfx={muted ? null : 'toque'}
          color={muted ? '#ddd' : 'var(--papel)'}
          icon={<IconoSonido size={28} apagado={muted} />}
          aria-label={muted ? 'Encender sonido' : 'Silenciar'}
          onClick={() => {
            audio.setMuted(!muted)
            if (muted) window.setTimeout(() => audio.sfx('toque'), 30)
          }}
        />
      </div>
    </nav>
  )
}

export function Estrellas({ ganadas, total = 3, size = 22 }: { ganadas: number; total?: number; size?: number }) {
  return (
    <span className={s.estrellas} aria-label={`${ganadas} de ${total} estrellas`}>
      {Array.from({ length: total }, (_, i) => (
        <IconoEstrella key={i} size={size} llena={i < ganadas} />
      ))}
    </span>
  )
}

const COLORES = ['#ffc93c', '#4d96ff', '#9b72cf', '#ff5e57', '#5cc98b', '#ff9ecb', '#ff9f43']

/** Lluvia de crayones para celebrar (CSS puro, ~40 elementos). */
export const Confeti = memo(function Confeti({ cantidad = 36 }: { cantidad?: number }) {
  const piezas = useMemo(
    () =>
      Array.from({ length: cantidad }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        bg: COLORES[i % COLORES.length],
        x: `${((i * 53) % 120) - 60}px`,
        r: `${360 + ((i * 131) % 540)}deg`,
        d: `${1.4 + ((i * 7) % 10) / 10}s`,
        retraso: `${((i * 13) % 10) / 25}s`,
      })),
    [cantidad],
  )
  return (
    <div className={s.confeti} aria-hidden>
      {piezas.map((p, i) => (
        <i
          key={i}
          style={
            {
              left: p.left,
              background: p.bg,
              '--x': p.x,
              '--r': p.r,
              '--d': p.d,
              '--retraso': p.retraso,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
})
