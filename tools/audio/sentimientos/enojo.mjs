// Música y efectos de ENOJO (Chispa). 100 % originales, hechos con el sintetizador de la base.
// Se ejecuta con `npm run audio` (lo llama tools/audio/generate.mjs).
// Salida: public/audio/enojo/{musica,cancion,humo,pisoton,soplo,derrumbe}.mp3

export default async function ({ S, renderPiece, encode, ROOT, join, guardarMelodia }) {
  const out = (f) => join(ROOT, 'public/audio/enojo', f)
  const n = S.noteFreq

  // ---------- Música de fondo (bucle tranquilo de atardecer) ----------
  const fondo = {
    bpm: 96,
    loop: true,
    bars: [
      { chord: 'Am', melody: [['E5', 1], ['C5', 0.5], ['D5', 0.5], ['E5', 2]] },
      { chord: 'F', melody: [['F5', 1], ['E5', 0.5], ['C5', 0.5], ['A4', 2]] },
      { chord: 'C', melody: [['G4', 1], ['C5', 1], ['E5', 1], ['G5', 1]] },
      { chord: 'G', melody: [['F5', 1], ['D5', 1], ['B4', 2]] },
      { chord: 'Am', melody: [['A4', 0.5], ['C5', 0.5], ['E5', 1], ['A5', 1], ['G5', 1]] },
      { chord: 'F', melody: [['F5', 1], ['A5', 1], ['G5', 0.5], ['F5', 0.5], ['E5', 1]] },
      { chord: 'G', melody: [['D5', 1], ['E5', 0.5], ['F5', 0.5], ['D5', 2]] },
      { chord: 'C', melody: [['E5', 2], ['C5', 2]] },
    ],
  }
  encode(renderPiece({ ...fondo, melodyGain: 0.7 }), out('musica.mp3'), 96)

  // ---------- Canción: "El semáforo de Chispa" ----------
  const bpm = 104
  const beat = 60 / bpm
  const barLen = beat * 4

  // Estrofa (La menor, con pisotones)
  const E = [
    [['A4', 0.5], ['A4', 0.5], ['C5', 0.5], ['A4', 0.5], ['E5', 1], ['D5', 1]],
    [['C5', 1], ['A4', 1], [null, 2]],
    [['B4', 0.5], ['B4', 0.5], ['D5', 0.5], ['B4', 0.5], ['G5', 1], ['F5', 1]],
    [['E5', 1], ['B4', 1], [null, 2]],
    [['A4', 0.5], ['C5', 0.5], ['E5', 0.5], ['E5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 1]],
    [['D5', 1], ['C5', 1], [null, 2]],
    [['G4', 0.5], ['B4', 0.5], ['D5', 0.5], ['F5', 0.5], ['E5', 1], ['D5', 1]],
    [['E5', 1], ['D5', 1], [null, 2]],
  ]
  const estrofa = ['Am', 'F', 'G', 'Em', 'Am', 'F', 'G', 'G'].map((chord, i) => ({ chord, melody: E[i] }))

  // Coro (Do mayor): rojo, amarillo, verde
  const C = [
    [['G5', 1], ['E5', 1], [null, 0.5], ['C5', 0.5], ['D5', 0.5], ['E5', 0.5]],
    [['D5', 1.5], ['B4', 0.5], [null, 2]],
    [['C5', 0.5], ['E5', 0.5], ['A5', 0.5], ['E5', 0.5], [null, 1], ['C5', 0.5], ['D5', 0.5]],
    [['C5', 2], [null, 2]],
    [['A5', 1], ['F5', 1], [null, 0.5], ['C5', 0.5], ['D5', 0.5], ['F5', 0.5]],
    [['E5', 0.5], ['D5', 0.5], ['D5', 1], [null, 2]],
    [['B4', 0.5], ['C5', 0.5], ['D5', 0.5], ['E5', 0.5], ['F5', 1], ['D5', 1]],
    [['C5', 2], [null, 2]],
  ]
  const coro = ['C', 'G', 'Am', 'F', 'F', 'G', 'G', 'C'].map((chord, i) => ({ chord, melody: C[i] }))

  // Puente: respirar (notas largas)
  const puente = [
    { chord: 'F', melody: [['A4', 1], ['C5', 1], ['F5', 1], ['E5', 1]] },
    { chord: 'C', melody: [['C5', 2], [null, 2]] },
    { chord: 'F', melody: [['A4', 1], ['C5', 1], ['F5', 1], ['G5', 1]] },
    { chord: 'G', melody: [['D5', 2], [null, 2]] },
  ]
  const intro = [
    { chord: 'Am', melody: [['A4', 1], [null, 1], ['A4', 1], [null, 1]] },
    { chord: 'G', melody: [['G4', 1], [null, 1], ['B4', 0.5], ['D5', 0.5], ['E5', 1]] },
  ]
  const outro = [
    { chord: 'C', melody: [['E5', 1], ['G5', 1], ['C6', 2]] },
    { chord: 'C', melody: [['C5', 4]] },
  ]
  const secciones = [
    ['intro', intro],
    ['estrofa', estrofa],
    ['coro', coro],
    ['estrofa', estrofa],
    ['puente', puente],
    ['coro', coro],
    ['outro', outro],
  ]
  const bars = secciones.flatMap(([, b]) => b)
  const base = renderPiece({ bpm, bars, melodyGain: 1, padGuide: true })

  // Capa extra de "pisotones" en las estrofas (el enojo que zapatea) y palmas en el coro
  const capa = S.buffer(base.length / S.SR)
  let compas = 0
  for (const [nombre, b] of secciones) {
    for (let i = 0; i < b.length; i++) {
      const t0 = (compas + i) * barLen
      if (nombre === 'estrofa' || nombre === 'intro') {
        S.mixInto(capa, pisoton(0.9), t0, 0.8)
        S.mixInto(capa, pisoton(0.7), t0 + 2 * beat, 0.7)
        if (i % 2 === 1) {
          S.mixInto(capa, S.clap(1), t0 + 3 * beat, 0.7)
          S.mixInto(capa, S.clap(1), t0 + 3.5 * beat, 0.7)
        }
      }
      if (nombre === 'coro') {
        S.mixInto(capa, S.clap(0.9), t0 + beat, 0.45)
        S.mixInto(capa, S.clap(0.9), t0 + 3 * beat, 0.45)
      }
    }
    compas += b.length
  }
  for (let i = 0; i < base.length; i++) base[i] = base[i] * 0.85 + capa[i]
  guardarMelodia('enojo', bpm, bars)
  encode(S.master(base), out('cancion.mp3'), 96)

  // Tiempos de cada verso para la letra (cada verso dura 2 compases)
  const inicio = {}
  compas = 0
  for (const [nombre, b] of secciones) {
    ;(inicio[nombre] ??= []).push(+(compas * barLen).toFixed(2))
    compas += b.length
  }
  console.log('  Enojo · inicio de secciones (s):', JSON.stringify(inicio), '· compás =', barLen.toFixed(4), 's')

  // ---------- Efectos propios ----------
  function pisoton(vel = 1) {
    const b = S.buffer(0.4)
    S.mixInto(b, S.kick(vel), 0, 1)
    S.mixInto(b, S.sweep({ from: 110, to: 55, dur: 0.25, type: 'tri', decay: 0.08, vel }), 0, 0.6)
    S.mixInto(b, S.shaker(vel * 0.6, 0.06), 0.005, 0.5)
    return b
  }

  function ruido(dur, { desde = 0.6, hasta = 0.2, vol = 1, forma = (k) => Math.sin(Math.PI * k), semilla = 11 } = {}) {
    const b = S.buffer(dur)
    let seed = semilla
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
    let lp = 0
    let prev = 0
    for (let i = 0; i < b.length; i++) {
      const k = i / b.length
      const x = rnd()
      // pasa-altos suave sobre ruido filtrado: suena a vapor / soplido
      lp += (desde + (hasta - desde) * k) * (x - lp)
      const hp = lp - prev * 0.6
      prev = lp
      b[i] = hp * forma(k) * vol
    }
    return b
  }

  // Vapor que sale de las orejas: silbido + soplo
  const humo = ruido(0.75, { desde: 0.9, hasta: 0.5, vol: 0.9, forma: (k) => Math.min(1, k * 12) * Math.pow(1 - k, 1.5) })
  S.mixInto(humo, S.sweep({ from: 1400, to: 2100, dur: 0.5, vel: 0.25, decay: 0.3 }), 0.02, 0.6)
  encode(S.master(humo, 0.8), out('humo.mp3'), 64)

  // Soplido largo y suave (respirar)
  encode(S.master(ruido(1.3, { desde: 0.12, hasta: 0.05, vol: 1.2, semilla: 5 }), 0.75), out('soplo.mp3'), 64)

  // Pisotón
  encode(S.master(pisoton(1), 0.85), out('pisoton.mp3'), 64)

  // Torre de bloques que se cae: golpes de madera en cascada
  const derrumbe = S.buffer(1.4)
  const golpes = [
    [0, 'C5'],
    [0.12, 'A4'],
    [0.21, 'F4'],
    [0.33, 'D5'],
    [0.42, 'G4'],
    [0.55, 'E4'],
    [0.7, 'C4'],
  ]
  for (const [t, nota] of golpes) {
    S.mixInto(derrumbe, S.marimba(n(nota), 0.35, 0.9), t, 0.8)
    S.mixInto(derrumbe, S.kick(0.4), t, 0.4)
  }
  S.mixInto(derrumbe, S.sweep({ from: 700, to: 200, dur: 0.35, decay: 0.2 }), 0, 0.3)
  encode(S.master(derrumbe, 0.85), out('derrumbe.mp3'), 64)
}
