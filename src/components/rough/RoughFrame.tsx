import rough from 'roughjs'
import type { Options } from 'roughjs/bin/core'
import { memo, type CSSProperties } from 'react'

/**
 * Trazos "dibujados a mano" con Rough.js (el motor de dibujo de Excalidraw).
 * Los caminos se calculan una sola vez y se guardan en caché: después es SVG
 * estático, así que no cuesta nada en el celular.
 */
const gen = rough.generator()
type P = { d: string; stroke: string; strokeWidth: number; fill?: string; capa: number }
const cache = new Map<string, P[]>()

export type RoughShape = 'rect' | 'ellipse' | 'blob'

type Props = {
  /** Proporción del dibujo (ancho/alto) para que el trazo no se deforme mucho */
  w?: number
  h?: number
  shape?: RoughShape
  fill?: string
  /** Color del rayado tipo crayón encima del relleno */
  scribble?: string
  stroke?: string
  strokeWidth?: number
  seed?: number
  roughness?: number
  className?: string
  style?: CSSProperties
}

function paths(key: string, make: () => [ReturnType<typeof gen.rectangle>, number][]) {
  let p = cache.get(key)
  if (!p) {
    p = make().flatMap(([d, capa]) => gen.toPaths(d).map((x) => ({ ...x, capa })))
    cache.set(key, p)
  }
  return p
}

function blobPoints(w: number, h: number, seed: number): [number, number][] {
  const pts: [number, number][] = []
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const n = 10
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r = 0.9 + rnd() * 0.1
    pts.push([w / 2 + Math.cos(a) * (w / 2 - 6) * r, h / 2 + Math.sin(a) * (h / 2 - 6) * r])
  }
  return pts
}

export const RoughFrame = memo(function RoughFrame({
  w = 300,
  h = 100,
  shape = 'rect',
  fill,
  scribble,
  stroke = 'var(--tinta)',
  strokeWidth = 3,
  seed = 7,
  roughness = 1.6,
  className,
  style,
}: Props) {
  const key = JSON.stringify([w, h, shape, fill, scribble, stroke, strokeWidth, seed, roughness])
  const ps = paths(key, () => {
    const base: Options = { seed, roughness, bowing: 1.2, stroke: 'none', strokeWidth }
    const pad = 5
    const draw = (o: Options) =>
      shape === 'ellipse'
        ? gen.ellipse(w / 2, h / 2, w - pad * 2, h - pad * 2, o)
        : shape === 'blob'
          ? gen.curve(blobPoints(w, h, seed).concat([blobPoints(w, h, seed)[0]]), o)
          : gen.rectangle(pad, pad, w - pad * 2, h - pad * 2, o)
    const layers: [ReturnType<typeof gen.rectangle>, number][] = []
    if (fill) layers.push([draw({ ...base, fill, fillStyle: 'solid' }), 0])
    if (scribble)
      layers.push([
        draw({ ...base, seed: seed + 1, fill: scribble, fillStyle: 'zigzag', fillWeight: 2.2, hachureGap: 9, hachureAngle: -38 }),
        1,
      ])
    layers.push([draw({ ...base, seed: seed + 2, stroke, fill: undefined }), 2])
    return layers
  })
  return (
    <svg
      className={className}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', ...style }}
    >
      {ps.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill ?? 'none'}
          stroke={p.stroke === 'none' ? 'none' : p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          opacity={p.capa === 1 ? 0.5 : 1}
        />
      ))}
    </svg>
  )
})
