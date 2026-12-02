import { useRef, useState, type ReactNode } from 'react'
import { RoughFrame } from '../../components/rough/RoughFrame'
import type { NarrationLine } from '../../core/audio/narrator'
import type { ActivityProps } from './types'
import s from './activity.module.css'

export type Destino = { id: string; contenido: ReactNode; etiqueta: string }
export type Pieza = { id: string; contenido: ReactNode; etiqueta: string; destino: string; alAcertar?: NarrationLine | string }

/**
 * Actividad de arrastrar cada pieza a su lugar (p. ej. cada cara a su sentimiento).
 * Arrastre con Pointer Events y transform directo: no re-renderiza en cada movimiento.
 * Uso: Juego: (p) => <Emparejar {...p} destinos={DESTINOS} piezas={PIEZAS} />
 */
export function Emparejar({ destinos, piezas, terminar, decir, sfx }: ActivityProps & { destinos: Destino[]; piezas: Pieza[] }) {
  const [colocadas, setColocadas] = useState<Record<string, string>>({})
  const zonas = useRef<Record<string, HTMLDivElement | null>>({})
  const arrastre = useRef<{ id: string; el: HTMLElement; x0: number; y0: number } | null>(null)

  const soltarEn = (x: number, y: number) =>
    Object.entries(zonas.current).find(([, el]) => {
      if (!el) return false
      const r = el.getBoundingClientRect()
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    })?.[0]

  const onDown = (e: React.PointerEvent<HTMLButtonElement>, p: Pieza) => {
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    arrastre.current = { id: p.id, el, x0: e.clientX, y0: e.clientY }
    el.style.transition = 'none'
    el.style.zIndex = '10'
    sfx('toque')
  }
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const a = arrastre.current
    if (!a) return
    a.el.style.transform = `translate3d(${e.clientX - a.x0}px, ${e.clientY - a.y0}px, 0) scale(1.08)`
  }
  const onUp = (e: React.PointerEvent<HTMLButtonElement>, p: Pieza) => {
    const a = arrastre.current
    if (!a) return
    arrastre.current = null
    const destino = soltarEn(e.clientX, e.clientY)
    a.el.style.transition = 'transform 0.25s cubic-bezier(0.3, 1.4, 0.5, 1)'
    a.el.style.transform = ''
    a.el.style.zIndex = ''
    if (!destino) return
    if (destino === p.destino) {
      sfx('bien')
      const nuevas = { ...colocadas, [p.id]: destino }
      setColocadas(nuevas)
      if (p.alAcertar) void decir(p.alAcertar)
      if (Object.keys(nuevas).length === piezas.length) window.setTimeout(terminar, 700)
    } else {
      sfx('ups')
      void decir('¡Uy! Ese no es su lugar. Prueba otra vez.')
    }
  }

  return (
    <div className={s.emparejar}>
      <div className={s.destinos} data-n={destinos.length}>
        {destinos.map((d, k) => (
          <div key={d.id} ref={(el) => void (zonas.current[d.id] = el)} className={s.destino} aria-label={d.etiqueta}>
            <RoughFrame w={150} h={190} fill="var(--c-claro)" seed={80 + k} />
            <span className={s.opcionDibujo}>{d.contenido}</span>
            <span className={s.opcionTexto}>{d.etiqueta}</span>
            <div className={s.colocadas}>
              {piezas
                .filter((p) => colocadas[p.id] === d.id)
                .map((p) => (
                  <span key={p.id} className={s.piezaColocada}>
                    {p.contenido}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className={s.piezas}>
        {piezas
          .filter((p) => !colocadas[p.id])
          .map((p, k) => (
            <button
              key={p.id}
              type="button"
              className={s.pieza}
              aria-label={p.etiqueta}
              onPointerDown={(e) => onDown(e, p)}
              onPointerMove={onMove}
              onPointerUp={(e) => onUp(e, p)}
              onPointerCancel={(e) => onUp(e, p)}
            >
              <RoughFrame w={100} h={100} shape="ellipse" fill="#fff" seed={90 + k} />
              <span className={s.piezaDibujo}>{p.contenido}</span>
            </button>
          ))}
      </div>
    </div>
  )
}
