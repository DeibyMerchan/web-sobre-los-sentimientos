// Música y efectos de la Tristeza (Gotita). 100 % originales, hechos con el sintetizador de la base.
// Se ejecuta con `npm run audio`. Salida: public/audio/tristeza/*.mp3
//
//  - musica.mp3      bucle suave de lluvia (página de Gotita y cuento)
//  - cancion.mp3     «Está bien sentirse triste» (karaoke)
//  - plic-1..5.mp3   gotas de lluvia afinadas (se tocan en el cuento y la actividad)
//  - ola.mp3         ¡splash! del charco
//  - abrazo.mp3      acorde cálido de abrazo
//  - arcoiris.mp3    escalera de notas que sube (sale el arcoíris)

export default async function ({ S, renderPiece, encode, ROOT, join, guardarMelodia }) {
  const out = (f) => join(ROOT, 'public/audio/tristeza', f)
  const n = S.noteFreq

  // Gotas de lluvia: notas agudas suaves en lugares "al azar" pero siempre iguales
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const GOTAS = ['A5', 'C6', 'E6', 'G6', 'A6', 'E6', 'C6']
  function lluvia(buf, desde, hasta, porSegundo, gain = 0.35) {
    const cuantas = Math.round((hasta - desde) * porSegundo)
    for (let i = 0; i < cuantas; i++) {
      const t = desde + rnd() * (hasta - desde)
      const nota = GOTAS[Math.floor(rnd() * GOTAS.length)]
      S.mixInto(buf, S.marimba(n(nota), 0.35, 0.5 + rnd() * 0.4), t, gain)
    }
  }

  // ---------- Música de fondo (bucle tranquilo, sin batería) ----------
  const fondo = renderPiece({
    bpm: 76,
    loop: true,
    strum: false,
    drums: false,
    padGuide: true,
    melodyGain: 0.6,
    bars: [
      { chord: 'Am', melody: [['E5', 1.5], ['D5', 0.5], ['C5', 2]] },
      { chord: 'F', melody: [['A4', 1.5], ['C5', 0.5], ['F5', 2]] },
      { chord: 'C', melody: [['E5', 1.5], ['G5', 0.5], ['E5', 1], ['C5', 1]] },
      { chord: 'G', melody: [['D5', 3], [null, 1]] },
      { chord: 'Am', melody: [['C5', 1.5], ['B4', 0.5], ['A4', 2]] },
      { chord: 'F', melody: [['C5', 1], ['F5', 1], ['E5', 1], ['C5', 1]] },
      { chord: 'G', melody: [['B4', 1.5], ['D5', 0.5], ['G5', 2]] },
      { chord: 'C', melody: [['E5', 3], [null, 1]] },
    ],
  })
  lluvia(fondo, 0.2, fondo.length / S.SR - 0.5, 1.6, 0.22)
  encode(S.master(fondo, 0.7), out('musica.mp3'), 96)

  // ---------- Canción: «Está bien sentirse triste» ----------
  const BPM = 88
  const intro = [
    { chord: 'Am', melody: [['E5', 0.5], ['A5', 0.5], ['E5', 0.5], ['C5', 0.5], ['E5', 0.5], ['A5', 0.5], ['E5', 1]] },
    { chord: 'F', melody: [['F5', 1], ['C5', 1], ['A4', 2]] },
  ]
  const estrofa = [
    { chord: 'Am', melody: [['E5', 1], ['E5', 1], ['E5', 1], ['C5', 0.5], ['D5', 0.5]] },
    { chord: 'F', melody: [['E5', 1], ['D5', 1], ['C5', 2]] },
    { chord: 'C', melody: [['C5', 0.5], ['D5', 0.5], ['E5', 1], ['G5', 1], ['E5', 1]] },
    { chord: 'G', melody: [['D5', 1], ['C5', 1], ['B4', 2]] },
    { chord: 'Am', melody: [['A4', 1], ['C5', 0.5], ['C5', 0.5], ['E5', 1], ['D5', 0.5], ['C5', 0.5]] },
    { chord: 'F', melody: [['A4', 1], ['C5', 1], ['D5', 2]] },
    { chord: 'G', melody: [['B4', 0.5], ['C5', 0.5], ['D5', 1], ['E5', 1], ['D5', 1]] },
    { chord: 'Am', melody: [['C5', 1], ['B4', 1], ['A4', 2]] },
  ]
  const coro = [
    { chord: 'F', melody: [['A4', 1], ['C5', 1], ['A4', 1], ['C5', 1]] },
    { chord: 'G', melody: [['B4', 0.5], ['D5', 0.5], ['D5', 1], ['G5', 2]] },
    { chord: 'C', melody: [['G5', 1], ['E5', 0.5], ['E5', 0.5], ['C5', 1], ['E5', 1]] },
    { chord: 'Am', melody: [['D5', 1], ['C5', 1], ['A4', 2]] },
    { chord: 'F', melody: [['A4', 0.5], ['A4', 0.5], ['C5', 1], ['F5', 1], ['E5', 1]] },
    { chord: 'G', melody: [['D5', 0.5], ['D5', 0.5], ['E5', 1], ['D5', 2]] },
    { chord: 'C', melody: [['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1]] },
    { chord: 'C', melody: [['E5', 1], ['D5', 1], ['C5', 2]] },
  ]
  const final = [
    { chord: 'C', melody: [['G5', 0.5], ['E5', 0.5], ['C5', 0.5], ['E5', 0.5], ['G5', 0.5], ['C6', 0.5], ['E6', 1]] },
    { chord: 'C', melody: [['C6', 4]] },
  ]
  const bars = [...intro, ...estrofa, ...coro, ...estrofa, ...coro, ...final]
  const cancion = renderPiece({ bpm: BPM, bars, drums: false, padGuide: true, melodyGain: 0.95 })

  // Percusión suavecita solo en los coros (como gotas que marcan el pulso)
  const beat = 60 / BPM
  const compas = beat * 4
  const coros = [10, 26]
  for (const inicio of coros) {
    for (let b = inicio; b < inicio + 8; b++) {
      const t0 = b * compas
      S.mixInto(cancion, S.kick(0.5), t0, 0.5)
      S.mixInto(cancion, S.kick(0.4), t0 + 2 * beat, 0.45)
      for (let e = 0; e < 4; e++) S.mixInto(cancion, S.shaker(0.6), t0 + (e + 0.5) * beat, 0.4)
    }
  }
  // Lluvia en la intro y al final
  lluvia(cancion, 0, 2 * compas, 3, 0.25)
  lluvia(cancion, 34 * compas, cancion.length / S.SR - 0.3, 3, 0.2)
  guardarMelodia('tristeza', BPM, bars)
  encode(S.master(cancion), out('cancion.mp3'), 96)

  const versos = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34]
  console.log('  Tristeza · inicio de cada verso (s):', versos.map((b) => +(b * compas).toFixed(2)).join(', '))

  // ---------- Efectos ----------
  const plic = (nota) => {
    const f = n(nota)
    const buf = S.buffer(0.5)
    S.mixInto(buf, S.sweep({ from: f * 0.7, to: f * 1.25, dur: 0.07, decay: 0.03 }), 0, 0.5)
    S.mixInto(buf, S.marimba(f, 0.45, 0.9), 0.02)
    return S.master(buf, 0.8)
  }
  ;['C6', 'D6', 'E6', 'G6', 'A6'].forEach((nota, i) => encode(plic(nota), out(`plic-${i + 1}.mp3`), 64))

  const ola = S.buffer(1)
  S.mixInto(ola, S.whoosh(0.6, 1), 0)
  S.mixInto(ola, S.sweep({ from: 500, to: 90, dur: 0.5, decay: 0.25 }), 0.12, 0.7)
  for (let i = 0; i < 6; i++) S.mixInto(ola, S.marimba(n(GOTAS[i]), 0.3, 0.6), 0.3 + i * 0.07, 0.4)
  encode(S.master(ola, 0.8), out('ola.mp3'), 64)

  const abrazo = S.buffer(2.2)
  for (const [i, nota] of ['C4', 'E4', 'G4', 'C5'].entries()) {
    S.mixInto(abrazo, S.pad(n(nota), 2, 1), i * 0.04, 1)
    S.mixInto(abrazo, S.pluck(n(nota), 1.6, 0.7), i * 0.06, 0.6)
  }
  S.mixInto(abrazo, S.marimba(n('E6'), 0.8, 0.6), 0.3, 0.5)
  encode(S.master(abrazo, 0.8), out('abrazo.mp3'), 64)

  const arcoiris = S.buffer(2.2)
  ;['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'C7'].forEach((nota, i) =>
    S.mixInto(arcoiris, S.marimba(n(nota), 0.9, 0.8), i * 0.09, 0.8),
  )
  for (const nota of ['C5', 'E5', 'G5', 'C6']) S.mixInto(arcoiris, S.pad(n(nota), 1.4, 0.8), 0.8, 0.6)
  encode(S.master(arcoiris, 0.8), out('arcoiris.mp3'), 64)
}
