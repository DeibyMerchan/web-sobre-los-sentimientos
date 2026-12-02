import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Reproductor Lottie ligero (lottie_light, renderizado SVG).
 * La librería se descarga solo cuando hace falta. Mientras tanto se ve `fallback`.
 *
 *   <Lottie data={miAnimacion} />           // objeto JSON importado
 *   <Lottie src="/lottie/mariposa.json" />  // archivo en /public
 */
type Props = {
  data?: object
  src?: string
  loop?: boolean
  autoplay?: boolean
  className?: string
  style?: CSSProperties
  fallback?: ReactNode
}

export function Lottie({ data, src, loop = true, autoplay = true, className, style, fallback }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [listo, setListo] = useState(false)

  useEffect(() => {
    let anim: { destroy: () => void } | null = null
    let cancel = false
    void import('lottie-web/build/player/lottie_light').then(({ default: lottie }) => {
      if (cancel || !ref.current) return
      anim = lottie.loadAnimation({
        container: ref.current,
        renderer: 'svg',
        loop,
        autoplay: autoplay && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        ...(data ? { animationData: data } : { path: src }),
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true },
      })
      setListo(true)
    })
    return () => {
      cancel = true
      anim?.destroy()
    }
  }, [data, src, loop, autoplay])

  return (
    <div className={className} style={{ position: 'relative', ...style }}>
      <div ref={ref} style={{ width: '100%', height: '100%' }} />
      {!listo && fallback && <div style={{ position: 'absolute', inset: 0 }}>{fallback}</div>}
    </div>
  )
}
