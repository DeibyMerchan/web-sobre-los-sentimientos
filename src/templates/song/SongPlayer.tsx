import { Howl } from 'howler'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from '../../core/router'
import { Personaje } from '../../components/characters/Personajes'
import { RoughFrame } from '../../components/rough/RoughFrame'
import { CrayonButton } from '../../components/ui/CrayonButton'
import { IconoPausa, IconoPlay, IconoRepetir } from '../../components/ui/Iconos'
import { Confeti, finDePalabra } from '../../components/ui/Piezas'
import { audio } from '../../core/audio/engine'
import { ganarEstrella } from '../../core/progress'
import type { SentimientoMeta } from '../../feelings/types'
import type { Song } from './types'
import { YouTubeLite } from './YouTubeLite'
import s from './song.module.css'

/** Inicio y fin (posición de letras) de cada palabra de un verso. */
function textoPalabras(texto: string): Array<[number, number]> {
  return Array.from(texto.matchAll(/\S+/g), (m) => [m.index, m.index + m[0].length])
}

/** Reproductor de canciones con letra tipo karaoke y un personaje que baila al ritmo. */
export function SongPlayer({ song, meta }: { song: Song; meta: SentimientoMeta }) {
  const nav = useNavigate()
  const howl = useRef<Howl | null>(null)
  const barra = useRef<HTMLDivElement>(null)
  const [sonando, setSonando] = useState(false)
  const [terminada, setTerminada] = useState(false)
  const [verso, setVerso] = useState(-1)
  const [corte, setCorte] = useState(0)

  useEffect(() => {
    const h = new Howl({ src: [song.audio], preload: true })
    howl.current = h
    let soltar: (() => void) | null = null
    let raf = 0
    const tick = () => {
      const t = (h.seek() as number) || 0
      const d = h.duration() || 1
      if (barra.current) barra.current.style.transform = `scaleX(${Math.min(1, t / d)})`
      let i = -1
      for (let k = 0; k < song.letra.length; k++) if (t >= song.letra[k].t) i = k
      setVerso(i)
      if (i >= 0) {
        const v = song.letra[i]
        const texto = v.texto
        if (v.p && v.p.length) {
          // la letra se ilumina palabra por palabra, justo cuando suena (tiempos de `npm run cantar`)
          const rel = t - v.t
          const ini = textoPalabras(texto)
          let j = -1
          for (let k = 0; k < v.p.length; k++) if (rel >= v.p[k] - 0.05) j = k
          if (j < 0) setCorte(0)
          else {
            const fin = v.p[j + 1] ?? v.f ?? v.p[j] + 0.6
            const k = Math.min(1, Math.max(0, (rel - v.p[j]) / Math.max(0.15, fin - v.p[j])))
            const [a, b] = ini[j] ?? [0, texto.length]
            setCorte(Math.round(a + (b - a) * k))
          }
        } else {
          const ini = v.t
          const fin = song.letra[i + 1]?.t ?? d
          const k = Math.min(1, (t - ini) / ((fin - ini) * 0.8))
          setCorte(finDePalabra(texto, Math.floor(texto.length * k)))
        }
      }
      raf = requestAnimationFrame(tick)
    }
    h.on('play', () => {
      soltar ??= audio.holdMusic()
      setSonando(true)
      setTerminada(false)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    })
    h.on('pause', () => {
      setSonando(false)
      cancelAnimationFrame(raf)
    })
    h.on('end', () => {
      setSonando(false)
      setTerminada(true)
      cancelAnimationFrame(raf)
      soltar?.()
      soltar = null
      ganarEstrella(meta.id, 'cancion')
      audio.sfx('estrella')
    })
    return () => {
      cancelAnimationFrame(raf)
      h.unload()
      soltar?.()
    }
  }, [song, meta.id])

  const alternar = () => {
    const h = howl.current
    if (!h) return
    if (h.playing()) h.pause()
    else h.play()
  }
  const reiniciar = () => {
    const h = howl.current
    if (!h) return
    h.stop()
    setVerso(-1)
    h.play()
  }

  const pulso = 60 / song.bpm
  const vars = { '--c': meta.color, '--c-osc': meta.colorOscuro, '--c-claro': meta.colorClaro, '--pulso': `${pulso}s` } as CSSProperties
  const actual = song.letra[verso]
  const Bailarin = song.Bailarin

  return (
    <div className={s.cancion} style={vars}>
      <h1 className={s.titulo}>{song.titulo}</h1>

      <div className={`${s.pista} ${sonando ? s.bailando : ''}`}>
        {Bailarin ? (
          <Bailarin pulso={pulso} sonando={sonando} />
        ) : (
          <div className={s.bailarin}>
            <Personaje id={meta.personaje} expresion="feliz" size="100%" animado={false} />
          </div>
        )}
        <div className={s.notas} aria-hidden>
          <i>♪</i>
          <i>♫</i>
          <i>♪</i>
        </div>
      </div>

      <div className={s.letra} aria-live="polite">
        <RoughFrame w={300} h={150} fill="#fff" seed={51} />
        <p className={s.versoPrevio}>{song.letra[verso - 1]?.texto ?? ' '}</p>
        <p className={s.versoActual}>
          {actual ? (
            <>
              <span className={s.cantado}>{actual.texto.slice(0, corte)}</span>
              {actual.texto.slice(corte)}
            </>
          ) : terminada ? (
            '¡Bravo! 👏'
          ) : (
            song.letra[0]?.texto
          )}
        </p>
        <p className={s.versoSiguiente}>{song.letra[verso + 1]?.texto ?? ' '}</p>
      </div>

      <div className={s.progreso} aria-hidden>
        <div ref={barra} className={s.progresoLleno} />
      </div>

      <div className={s.controles}>
        <CrayonButton size="redondo" seed={61} icon={<IconoRepetir size={30} />} aria-label="Desde el principio" onClick={reiniciar} />
        <CrayonButton
          size="redondo"
          className={s.play}
          seed={62}
          color={meta.color}
          scribble={meta.colorOscuro}
          icon={sonando ? <IconoPausa size={40} /> : <IconoPlay size={42} />}
          aria-label={sonando ? 'Pausar' : 'Cantar'}
          pulse={!sonando && !terminada}
          onClick={alternar}
          sfx={null}
        />
        {song.youtube && <YouTubeLite id={song.youtube.id} titulo={song.youtube.titulo} />}
      </div>

      {terminada && (
        <>
          <Confeti />
          <CrayonButton size="grande" color="var(--papel)" onClick={() => nav(`/${meta.id}`)}>
            Volver con {meta.nombrePersonaje}
          </CrayonButton>
        </>
      )}
    </div>
  )
}
