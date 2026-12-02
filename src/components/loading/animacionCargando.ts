/**
 * Animación Lottie original: tres pelotas de juguete que rebotan (sin archivos externos).
 * Se construye en código para que sea pequeña; cualquier .json de Lottie
 * (exportado de After Effects o de LottieFiles) se puede usar igual con <Lottie>.
 */
type RGB = [number, number, number]
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB

const ease = { o: { x: [0.33], y: [0] }, i: { x: [0.67], y: [1] } }
const FR = 36

function pelota(ind: number, x: number, color: string, d: number) {
  const suelo = 92
  const alto = 34
  const pos = [
    { t: 0, s: [x, suelo, 0], ...ease },
    { t: d, s: [x, suelo, 0], ...ease },
    { t: d + 9, s: [x, alto, 0], ...ease },
    { t: d + 18, s: [x, suelo, 0], ...ease },
    { t: FR, s: [x, suelo, 0] },
  ]
  const esc = [
    { t: 0, s: [100, 100, 100], ...ease },
    { t: d, s: [122, 80, 100], ...ease },
    { t: d + 4, s: [90, 112, 100], ...ease },
    { t: d + 14, s: [96, 104, 100], ...ease },
    { t: d + 18, s: [122, 80, 100], ...ease },
    { t: d + 22, s: [100, 100, 100], ...ease },
    { t: FR, s: [100, 100, 100] },
  ]
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: `pelota${ind}`,
    sr: 1,
    ks: {
      o: { a: 0, k: 100 },
      r: { a: 0, k: 0 },
      p: { a: 1, k: pos },
      a: { a: 0, k: [0, 16, 0] },
      s: { a: 1, k: esc },
    },
    ao: 0,
    shapes: [
      {
        ty: 'gr',
        nm: 'bola',
        it: [
          { ty: 'el', d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [34, 34] } },
          { ty: 'fl', c: { a: 0, k: [...hex(color), 1] }, o: { a: 0, k: 100 }, r: 1 },
          { ty: 'st', c: { a: 0, k: [0.23, 0.18, 0.18, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 4 }, lc: 2, lj: 2 },
          { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
        ],
      },
      {
        ty: 'gr',
        nm: 'brillo',
        it: [
          { ty: 'el', d: 1, p: { a: 0, k: [-6, -6] }, s: { a: 0, k: [8, 8] } },
          { ty: 'fl', c: { a: 0, k: [1, 1, 1, 0.8] }, o: { a: 0, k: 80 }, r: 1 },
          { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
        ],
      },
    ],
    ip: 0,
    op: FR,
    st: 0,
    bm: 0,
  }
}

export const animacionCargando = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: FR,
  w: 240,
  h: 120,
  nm: 'cargando',
  ddd: 0,
  assets: [],
  layers: [pelota(1, 60, '#ff5e57', 0), pelota(2, 120, '#ffc93c', 6), pelota(3, 180, '#4d96ff', 12)],
}
