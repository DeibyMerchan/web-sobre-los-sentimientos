// Música de ALEGRÍA (100 % original): canción "¡Brilla, alegría!" y el bucle de fondo de Sol.
// Se ejecuta con `npm run audio` (después de la música base).
// Salida: public/audio/alegria/cancion.mp3 y public/audio/alegria/musica.mp3

/** @param {{ S: any, renderPiece: Function, encode: Function, ROOT: string, join: Function }} ctx */
export default async function alegria({ S, renderPiece, encode, ROOT, join, guardarMelodia }) {
  // ---------- Canción: "¡Brilla, alegría!" (120 bpm, 1 verso = 2 compases = 4 s) ----------
  const BPM = 120
  const verso = (c1, m1, c2, m2) => [
    { chord: c1, melody: m1 },
    { chord: c2, melody: m2 },
  ]

  // Estrofa 1
  const e1 = [
    // Sale el sol, ya es de mañana,
    ...verso('C', [['E5', 0.5], ['E5', 0.5], ['G5', 1], ['G5', 0.5], ['E5', 0.5], ['C5', 1]], 'G', [['D5', 0.5], ['D5', 0.5], ['E5', 1], ['D5', 2]]),
    // salto de la cama con ganas.
    ...verso('C', [['E5', 0.5], ['E5', 0.5], ['G5', 1], ['A5', 0.5], ['G5', 0.5], ['E5', 1]], 'G', [['D5', 1], ['B4', 1], ['G4', 2]]),
    // Siento cosquillas en la panza,
    ...verso('Am', [['A4', 0.5], ['C5', 0.5], ['E5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1]], 'F', [['C5', 1], ['A4', 1], ['F4', 2]]),
    // ¡la alegría baila y no se cansa!
    ...verso('G', [['B4', 0.5], ['D5', 0.5], ['G5', 1], ['G5', 0.5], ['F5', 0.5], ['E5', 1]], 'C', [['E5', 1], ['D5', 1], ['C5', 2]]),
  ]

  // Coro
  const coro = [
    // ¡Alegría, alegría, brilla, brilla en mí!
    ...verso('F', [['A5', 1], ['A5', 0.5], ['C6', 0.5], ['A5', 1], ['F5', 1]], 'C', [['G5', 0.5], ['G5', 0.5], ['E5', 1], ['C5', 2]]),
    // Salta, salta, vamos todos a reír.
    ...verso('F', [['A5', 1], ['A5', 0.5], ['C6', 0.5], ['A5', 1], ['F5', 1]], 'G', [['G5', 0.5], ['F5', 0.5], ['E5', 1], ['D5', 1], ['B4', 1]]),
    // Con mis amigos bajo el cielo azul,
    ...verso('Am', [['E5', 0.5], ['E5', 0.5], ['A5', 1], ['A5', 0.5], ['G5', 0.5], ['E5', 1]], 'F', [['F5', 1], ['A5', 1], ['C6', 2]]),
    // ¡tengo el corazón lleno de luz!
    ...verso('G', [['D5', 0.5], ['D5', 0.5], ['G5', 1], ['B5', 1], ['G5', 1]], 'C', [['C6', 2], ['G5', 1], ['C5', 1]]),
  ]

  // Estrofa 2
  const e2 = [
    // Aplaudo fuerte: una, dos, tres,
    ...verso('C', [['G5', 0.5], ['G5', 0.5], ['E5', 1], ['G5', 0.5], ['A5', 0.5], ['G5', 1]], 'G', [['B4', 0.5], ['D5', 0.5], ['G5', 1], ['D5', 2]]),
    // doy una vuelta y otra vez.
    ...verso('Am', [['A5', 0.5], ['A5', 0.5], ['E5', 1], ['C5', 0.5], ['E5', 0.5], ['A5', 1]], 'F', [['A5', 1], ['F5', 1], ['C5', 2]]),
    // Comparto mi risa, la quiero dar,
    ...verso('C', [['C5', 0.5], ['E5', 0.5], ['G5', 1], ['G5', 0.5], ['E5', 0.5], ['C5', 1]], 'Em', [['E5', 1], ['G5', 1], ['E5', 2]]),
    // ¡la alegría crece al regalar!
    ...verso('F', [['A5', 0.5], ['A5', 0.5], ['C6', 1], ['A5', 0.5], ['F5', 0.5], ['A5', 1]], 'G', [['G5', 1], ['D5', 1], ['B4', 2]]),
  ]

  const intro = [
    { chord: 'C', melody: [['G5', 0.5], ['E5', 0.5], ['G5', 0.5], ['C6', 0.5], ['G5', 1], [null, 1]] },
    { chord: 'G', melody: [['D5', 0.5], ['B4', 0.5], ['D5', 0.5], ['G5', 0.5], ['D5', 1], [null, 1]] },
  ]
  const final = [{ chord: 'C', melody: [['C6', 4]] }]

  const bars = [...intro, ...e1, ...coro, ...e2, ...coro, ...final]
  const cancion = renderPiece({ bpm: BPM, bars, melodyGain: 1, padGuide: true })

  // Palmas extra en "Aplaudo fuerte: una, dos, tres" (compás 2 de ese verso)
  const beat = 60 / BPM
  const bar = beat * 4
  const inicioE2 = (intro.length + e1.length + coro.length) * bar
  for (const b of [1, 2, 3]) S.mixInto(cancion, S.clap(1), inicioE2 + bar + (b - 1) * beat, 0.5)
  // Brillito al final de cada coro
  const finCoro = [intro.length + e1.length + coro.length, intro.length + e1.length + coro.length + e2.length + coro.length]
  for (const c of finCoro) {
    ;['C6', 'E6', 'G6'].forEach((n, i) => S.mixInto(cancion, S.marimba(S.noteFreq(n), 0.5, 0.5), c * bar - beat + i * 0.08, 0.35))
  }
  guardarMelodia('alegria', BPM, bars)
  encode(S.master(cancion), join(ROOT, 'public/audio/alegria/cancion.mp3'), 80)

  const versos = (bars.length - intro.length - final.length) / 2
  console.log(
    'Alegría — inicio de cada verso (s):',
    Array.from({ length: versos }, (_, i) => +(intro.length * bar + i * 2 * bar).toFixed(2)).join(', '),
  )

  // ---------- Música de fondo de Alegría (bucle alegre y suave) ----------
  const fondo = {
    bpm: 116,
    loop: true,
    bars: [
      { chord: 'C', melody: [['G5', 0.5], ['A5', 0.5], ['G5', 0.5], ['E5', 0.5], ['C5', 1], ['E5', 1]] },
      { chord: 'F', melody: [['F5', 0.5], ['A5', 0.5], ['C6', 1], ['A5', 1], [null, 1]] },
      { chord: 'G', melody: [['G5', 0.5], ['F5', 0.5], ['D5', 1], ['B4', 1], ['D5', 1]] },
      { chord: 'C', melody: [['E5', 1], ['G5', 1], ['C5', 1], [null, 1]] },
      { chord: 'Am', melody: [['A5', 0.5], ['G5', 0.5], ['E5', 1], ['C5', 1], ['E5', 1]] },
      { chord: 'F', melody: [['F5', 0.5], ['G5', 0.5], ['A5', 1], ['C6', 1], ['A5', 1]] },
      { chord: 'G', melody: [['B5', 0.5], ['A5', 0.5], ['G5', 1], ['D5', 0.5], ['E5', 0.5], ['F5', 1]] },
      { chord: 'C', melody: [['E5', 1], ['C5', 1], ['G4', 1], [null, 1]] },
    ],
  }
  encode(renderPiece({ ...fondo, melodyGain: 0.7 }), join(ROOT, 'public/audio/alegria/musica.mp3'), 80)
}
