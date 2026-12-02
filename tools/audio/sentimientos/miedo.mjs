// Música y efectos del MIEDO (Tembli). 100 % originales, hechos con el sintetizador del proyecto.
// Se ejecuta con `npm run audio` (lo llama tools/audio/generate.mjs).
// Salida:
//   public/audio/miedo/cancion.mp3   ← "Tiemblo, tiemblo" (instrumental con melodía guía)
//   public/audio/miedo/noche.mp3     ← nana nocturna en bucle (fondo del cuento y la actividad)
//   public/audio/miedo/sfx-*.mp3     ← efectos propios (viento, toc, linterna, búho, latido, miau, aire)

const CH = {
  Am: ['A3', 'C4', 'E4', 'A4'],
  E: ['E3', 'G#3', 'B3', 'E4'],
  Dm: ['D3', 'F3', 'A3', 'D4'],
  C: ['C4', 'E4', 'G4', 'C5'],
  G: ['G3', 'B3', 'D4', 'G4'],
  F: ['F3', 'A3', 'C4', 'F4'],
}
const RAIZ = { Am: 'A2', E: 'E2', Dm: 'D2', C: 'C3', G: 'G2', F: 'F2' }

export default async function ({ S, encode, ROOT, join, guardarMelodia }) {
  const n = S.noteFreq
  const out = (f) => join(ROOT, 'public/audio/miedo', f)

  /**
   * Renderiza compases. Cada compás: { chord, melody: [[nota|null, tiempos]], estilo }
   * estilo: 'puntillas' (estrofa misteriosa y juguetona), 'coro' (alegre), 'nana' (suave) o 'final'.
   */
  function render({ bpm, bars, loop = false, guia = true, melodyGain = 1 }) {
    const beat = 60 / bpm
    const barLen = beat * 4
    const total = bars.length * barLen
    const buf = S.buffer(total + 3)

    bars.forEach((bar, b) => {
      const t0 = b * barLen
      const est = bar.estilo ?? 'coro'
      // melodía (marimba + pad suave como guía para cantar)
      let pos = 0
      for (const [nota, beats] of bar.melody ?? []) {
        if (nota) {
          const f = n(nota)
          const oct = est === 'nana' ? 2 : 1
          S.mixInto(buf, S.marimba(f * oct, Math.max(0.5, beats * beat + 0.4), 0.9), t0 + pos * beat, melodyGain)
          if (guia) S.mixInto(buf, S.pad(f, beats * beat + 0.12, 0.75), t0 + pos * beat, melodyGain * 0.8)
        }
        pos += beats
      }
      if (!bar.chord) return
      const acorde = CH[bar.chord]
      const raiz = n(RAIZ[bar.chord])

      if (est === 'puntillas') {
        // pizzicato de puntitas: bajo en 1 y 3, acorde cortito en 2 y 4
        S.mixInto(buf, S.bass(raiz, beat * 0.7, 1), t0, 0.95)
        S.mixInto(buf, S.bass(raiz * 1.5, beat * 0.7, 0.8), t0 + 2 * beat, 0.85)
        for (const h of [1, 3]) acorde.forEach((x, i) => S.mixInto(buf, S.pluck(n(x), beat * 0.45, 0.6, 0.2), t0 + h * beat + i * 0.008, 0.5))
        for (let e = 0; e < 8; e++) S.mixInto(buf, S.shaker(e % 2 ? 0.35 : 0.6), t0 + e * beat * 0.5, 0.6)
        S.mixInto(buf, S.kick(0.5), t0, 0.5)
        S.mixInto(buf, S.kick(0.4), t0 + 2 * beat, 0.5)
      } else if (est === 'nana') {
        // nana: acorde largo de pad + arpegio muy suave
        acorde.forEach((x) => S.mixInto(buf, S.pad(n(x), barLen + 0.3, 0.55), t0, 0.7))
        S.mixInto(buf, S.bass(raiz, barLen * 0.9, 0.6), t0, 0.6)
        acorde.forEach((x, i) => S.mixInto(buf, S.pluck(n(x) * 2, beat * 2, 0.35, 0.1), t0 + i * beat, 0.35))
      } else {
        // coro y final: rasgueo tipo ukelele + percusión con palmas
        const hits = est === 'final' ? [[0, 1]] : [[0, 0.9], [1, 0.55], [1.5, 0.45], [2.5, 0.5], [3, 0.6]]
        for (const [h, v] of hits) acorde.forEach((x, i) => S.mixInto(buf, S.pluck(n(x), est === 'final' ? barLen : beat * 1.6, v, 0.4), t0 + h * beat + i * 0.012, 0.55))
        S.mixInto(buf, S.bass(raiz, beat * 1.6, 1), t0, 0.9)
        if (est !== 'final') {
          S.mixInto(buf, S.bass(raiz * 1.5, beat * 1.4, 0.8), t0 + 2 * beat, 0.8)
          for (let e = 0; e < 8; e++) S.mixInto(buf, S.shaker(e % 2 ? 0.6 : 1), t0 + e * beat * 0.5, 0.8)
          S.mixInto(buf, S.kick(0.8), t0, 0.7)
          S.mixInto(buf, S.kick(0.6), t0 + 2 * beat, 0.7)
          S.mixInto(buf, S.clap(0.7), t0 + beat, 0.5)
          S.mixInto(buf, S.clap(0.7), t0 + 3 * beat, 0.5)
        }
      }
    })

    if (!loop) return S.master(buf.subarray(0, Math.ceil((total + 1.5) * S.SR)).slice())
    const len = Math.ceil(total * S.SR)
    const looped = buf.slice(0, len)
    for (let i = len; i < buf.length; i++) looped[i - len] += buf[i]
    return S.master(looped)
  }

  // ---------------- Canción: "Tiemblo, tiemblo" ----------------
  // Cada verso dura 2 compases. [acorde compás 1, acorde compás 2, melodía compás 1, melodía compás 2]
  const P = 'puntillas'
  const verso = (c1, c2, m1, m2, estilo) => [
    { chord: c1, melody: m1, estilo },
    { chord: c2, melody: m2, estilo },
  ]
  // Estrofa (La menor, de puntitas)
  const e1 = verso('Am', 'Am', [['E4', 0.5], ['A4', 0.5], ['A4', 0.5], ['B4', 0.5], ['C5', 1], ['B4', 0.5], ['A4', 0.5]], [['B4', 1], ['C5', 1], ['A4', 1], [null, 1]], P)
  const e2 = verso('Dm', 'E', [['F4', 0.5], ['F4', 0.5], ['A4', 0.5], ['F4', 0.5], ['D5', 1], [null, 1]], [['E5', 1], ['D5', 1], ['B4', 1], [null, 1]], P)
  const e3 = verso('Am', 'Am', [['E4', 0.5], ['A4', 0.5], ['A4', 0.5], ['B4', 0.5], ['C5', 1], ['A4', 1]], [['E5', 1], ['D5', 1], ['C5', 2]], P)
  const e4a = verso('E', 'Am', [[null, 0.5], ['B4', 0.5], ['G#4', 0.5], ['B4', 0.5], ['G#4', 0.5], ['B4', 0.5], ['G#4', 0.5], [null, 0.5]], [['A4', 1], [null, 3]], P)
  const e4b = verso('E', 'Am', [['B4', 0.5], ['B4', 0.5], ['B4', 0.5], ['E5', 1], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5]], [['B4', 1], ['A4', 2], [null, 1]], P)
  // Coro (Do mayor, alegre)
  const c1 = verso('C', 'G', [['G4', 0.5], ['G4', 0.5], ['G4', 0.5], ['E5', 1], ['C5', 1], [null, 0.5]], [['B4', 0.5], ['B4', 0.5], ['C5', 1], ['D5', 1], [null, 1]])
  const c2 = verso('F', 'C', [['A4', 0.5], ['A4', 0.5], ['A4', 0.5], ['C5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5]], [['E5', 2], [null, 2]])
  const c3 = verso('F', 'G', [['A4', 0.5], ['A4', 0.5], ['C5', 0.5], ['F5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5]], [['D5', 1], ['B4', 1], [null, 2]])
  const c4 = verso('C', 'C', [['G4', 0.5], ['G4', 0.5], ['A4', 0.5], ['B4', 0.5], ['C5', 1], ['E5', 1]], [['D5', 1], ['C5', 1], [null, 2]])
  const coro = [...c1, ...c2, ...c3, ...c4]
  // Final
  const f1 = verso('C', 'G', [['G4', 0.5], ['C5', 0.5], ['E5', 1], ['D5', 1], ['C5', 1]], [['D5', 2], [null, 2]])
  const f2 = verso('F', 'C', [['A4', 0.5], ['A4', 0.5], ['A4', 0.5], ['C5', 0.5], ['F5', 1], ['E5', 0.5], ['D5', 0.5]], [['E5', 1], ['D5', 1], ['C5', 2]])
  const intro = verso(
    'Am',
    'E',
    [['A4', 0.5], ['C5', 0.5], ['E5', 0.5], ['C5', 0.5], ['A4', 0.5], ['C5', 0.5], ['E5', 0.5], ['C5', 0.5]],
    [['G#4', 0.5], ['B4', 0.5], ['E5', 0.5], ['B4', 0.5], ['G#4', 1], [null, 1]],
    P,
  )
  const cierre = [{ chord: 'C', melody: [['C5', 0.5], ['E5', 0.5], ['G5', 0.5], ['C6', 2.5]], estilo: 'final' }]

  const BPM = 104
  const bars = [...intro, ...e1, ...e2, ...e3, ...e4a, ...coro, ...e1, ...e2, ...e3, ...e4b, ...coro, ...f1, ...f2, ...cierre]
  guardarMelodia('miedo', BPM, bars)
  encode(render({ bpm: BPM, bars, melodyGain: 1 }), out('cancion.mp3'), 96)
  const barLen = (4 * 60) / BPM
  // los versos empiezan cada 2 compases después de la intro (2 compases); son 18 versos
  console.log('  Miedo — inicio de cada verso (s):', Array.from({ length: 18 }, (_, i) => +((2 + i * 2) * barLen).toFixed(2)).join(', '))

  // ---------------- Nana de la noche (bucle de fondo) ----------------
  const N = 'nana'
  const nana = [
    { chord: 'C', melody: [['E5', 1], ['G5', 1], ['E5', 2]], estilo: N },
    { chord: 'Am', melody: [['C5', 1], ['E5', 1], ['A4', 2]], estilo: N },
    { chord: 'F', melody: [['A4', 1], ['C5', 1], ['F5', 1], ['E5', 1]], estilo: N },
    { chord: 'G', melody: [['D5', 2], ['B4', 2]], estilo: N },
    { chord: 'C', melody: [['E5', 1], ['G5', 1], ['C6', 2]], estilo: N },
    { chord: 'Am', melody: [['B5', 1], ['A5', 1], ['E5', 2]], estilo: N },
    { chord: 'F', melody: [['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1]], estilo: N },
    { chord: 'G', melody: [['D5', 2], ['G4', 2]], estilo: N },
  ]
  encode(render({ bpm: 72, bars: nana, loop: true, guia: false, melodyGain: 0.55 }), out('noche.mp3'), 96)

  // ---------------- Efectos propios ----------------
  const seq = (parts) => {
    const len = Math.max(...parts.map(([b, at]) => at + b.length / S.SR))
    const o = S.buffer(len)
    for (const [b, at, g = 1] of parts) S.mixInto(o, b, at, g)
    return o
  }
  const fx = {
    // viento entre las ramas
    viento: seq([
      [S.whoosh(1.8, 0.9), 0],
      [S.whoosh(1.3, 0.6), 0.5],
      [S.sweep({ from: 320, to: 520, dur: 1.4, type: 'sine', vel: 0.12, attack: 0.5 }), 0.2],
    ]),
    // toc, toc, toc (pelota en el tobogán)
    toc: seq([0, 0.3, 0.6].map((t) => [S.marimba(n('G3'), 0.2, 1), t]).concat([0, 0.3, 0.6].map((t) => [S.kick(0.4), t, 0.5]))),
    // clic de la linterna + destello
    linterna: seq([
      [S.shaker(1, 0.04), 0, 1.5],
      [S.sweep({ from: 1800, to: 900, dur: 0.03, decay: 0.01 }), 0],
      ...['G5', 'C6', 'E6', 'G6'].map((x, i) => [S.marimba(n(x), 0.5, 0.5), 0.08 + i * 0.06, 0.7]),
    ]),
    // búho: uu… uu
    buho: seq([
      [S.sweep({ from: 410, to: 360, dur: 0.38, type: 'sine', attack: 0.06, decay: 0.2 }), 0],
      [S.sweep({ from: 390, to: 330, dur: 0.55, type: 'sine', attack: 0.08, decay: 0.3 }), 0.5],
    ]),
    // pum-pum del corazón
    latido: seq([
      [S.kick(1), 0],
      [S.kick(0.7), 0.22],
      [S.kick(1), 0.8],
      [S.kick(0.7), 1.02],
    ]),
    // miau del gatito
    miau: seq([
      [S.sweep({ from: 520, to: 820, dur: 0.18, type: 'tri', attack: 0.03 }), 0],
      [S.sweep({ from: 820, to: 430, dur: 0.42, type: 'tri', attack: 0.01, decay: 0.25 }), 0.17],
    ]),
    // aire: respirar despacito
    aire: S.whoosh(1.4, 0.7),
  }
  for (const [nombre, b] of Object.entries(fx)) encode(S.master(b, 0.8), out(`sfx-${nombre}.mp3`), 64)
}
