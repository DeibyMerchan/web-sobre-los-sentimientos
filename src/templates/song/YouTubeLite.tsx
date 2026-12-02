import { useState } from 'react'
import { createPortal } from 'react-dom'
import { audio } from '../../core/audio/engine'
import { CrayonButton } from '../../components/ui/CrayonButton'
import s from './song.module.css'

/**
 * Video de YouTube "ligero": no descarga nada hasta que el niño lo toca.
 * Usa youtube-nocookie y se abre en una ventana encima de la página.
 */
export function YouTubeLite({ id, titulo }: { id: string; titulo: string }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <CrayonButton
        size="redondo"
        seed={63}
        color="#ff8a80"
        aria-label={`Ver video: ${titulo}`}
        icon={
          <svg width="34" height="34" viewBox="0 0 48 48" aria-hidden>
            <rect x="5" y="11" width="38" height="26" rx="8" fill="#fff" stroke="currentColor" strokeWidth="4" />
            <path d="M20 18l10 6-10 6z" fill="currentColor" />
          </svg>
        }
        onClick={() => setAbierto(true)}
      />
      {abierto &&
        createPortal(
          <div
            className={s.modal}
            role="dialog"
            aria-label={titulo}
            onClick={() => setAbierto(false)}
            ref={(el) => {
              if (el) return audio.holdMusic()
            }}
          >
            <div className={s.modalVideo} onClick={(e) => e.stopPropagation()}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={titulo}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            <CrayonButton size="normal" color="var(--papel)" onClick={() => setAbierto(false)}>
              Cerrar
            </CrayonButton>
          </div>,
          document.body,
        )}
    </>
  )
}
