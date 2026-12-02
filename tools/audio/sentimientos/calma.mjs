// Música y efectos propios de CALMA (Tortu). 100 % originales, hechos con el sintetizador del proyecto.
// Se ejecuta con `npm run audio` (después de la música base).
// Salida: public/audio/calma/{musica,cancion,inhalar,exhalar,campanita,latido,semillas}.mp3

const ACORDES = {
  C: ['C4', 'E4', 'G4'],
  Am: ['A3', 'C4', 'E4'],
  F: ['F3', 'A3', 'C4'],
  G: ['G3', 'B3', 'D4'],
  Dm: ['D4', 'F4', 'A4'],
  Em: ['E3', 'G3', 'B3'],
}
const BAJOS = { C: 'C3', Am: 'A2', F: 'F2', G: 'G2', Dm: 'D3', Em: 'E2' }

/** Ruido determinista (mismo resultado en cada generación) */
const ruido = (semilla = 11) => {
  let s = semilla
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1
}

export default async function ({ S, encode, ROOT, join, guardarMelodia }) {
  const n = S.noteFreq
  const out = (f) => join(ROOT, 'public/audio/calma', f)

  /**
   * Arreglo suave: colchón de pad, arpegio de cuerdas pulsadas, bajo redondo,
   * melodía de marimba doblada por un pad y una percusión muy ligera (opcional).
   */
  function arreglo({ bpm, compases, percusion = false, melodia = 1, loop = false }) {
    const pulso = 60 / bpm
    const compas = pulso * 4
    const total = compases.length * compas
    const buf = S.buffer(total + 3)
    compases.forEach((c, b) => {
      const t0 = b * compas
      const notas = ACORDES[c.acorde]
      // colchón
      for (const nota of notas) S.mixInto(buf, S.pad(n(nota), compas + 0.5, 0.9), t0, 0.55)
      // arpegio en corcheas: 1-3-5-8-5-3-1-3
      const orden = [0, 1, 2, 3, 2, 1, 0, 1]
      orden.forEach((k, i) => {
        const f = k === 3 ? n(notas[0]) * 2 : n(notas[k])
        S.mixInto(buf, S.pluck(f * 2, pulso * 2, i % 2 ? 0.45 : 0.6, 0.25), t0 + i * pulso * 0.5, 0.5)
      })
      // bajo en el 1 y el 3
      S.mixInto(buf, S.bass(n(BAJOS[c.acorde]), pulso * 1.8, 0.9), t0, 0.8)
      S.mixInto(buf, S.bass(n(BAJOS[c.acorde]), pulso * 1.6, 0.6), t0 + 2 * pulso, 0.7)
      // melodía
      let pos = 0
      for (const [nota, tiempos] of c.melodia ?? []) {
        if (nota) {
          const f = n(nota)
          S.mixInto(buf, S.marimba(f, Math.max(0.6, tiempos * pulso + 0.4), 0.9), t0 + pos * pulso, melodia)
          S.mixInto(buf, S.pad(f, tiempos * pulso + 0.2, 0.8), t0 + pos * pulso, melodia * 0.7)
        }
        pos += tiempos
      }
      // percusión de cepillo: shaker en corcheas y un "pum" suave en el 1
      if (percusion) {
        for (let e = 0; e < 8; e++) S.mixInto(buf, S.shaker(e % 2 ? 0.35 : 0.6), t0 + e * pulso * 0.5, 0.6)
        S.mixInto(buf, S.kick(0.5), t0, 0.5)
        S.mixInto(buf, S.clap(0.4), t0 + pulso, 0.22)
        S.mixInto(buf, S.clap(0.4), t0 + 3 * pulso, 0.22)
      }
      // campanita al empezar cada sección
      if (c.campana) {
        ;['C6', 'E6', 'G6'].forEach((x, i) => S.mixInto(buf, S.marimba(n(x), 1.2, 0.5), t0 + i * 0.09, 0.45))
      }
    })
    if (!loop) return S.master(buf.subarray(0, Math.ceil((total + 2) * S.SR)).slice(), 0.85)
    const len = Math.ceil(total * S.SR)
    const cerrado = buf.slice(0, len)
    for (let i = len; i < buf.length; i++) cerrado[i - len] += buf[i]
    return S.master(cerrado, 0.85)
  }

  // ---------- Música de fondo (bucle tranquilo, 72 bpm) ----------
  const fondo = [
    { acorde: 'C', melodia: [['E5', 2], ['G5', 2]] },
    { acorde: 'Am', melodia: [['C5', 3], [null, 1]] },
    { acorde: 'F', melodia: [['A5', 2], ['G5', 1], ['F5', 1]] },
    { acorde: 'G', melodia: [['D5', 3], [null, 1]] },
    { acorde: 'C', melodia: [['E5', 1], ['G5', 1], ['C6', 2]] },
    { acorde: 'Em', melodia: [['B5', 2], ['G5', 2]] },
    { acorde: 'F', melodia: [['A5', 1], ['G5', 1], ['F5', 1], ['D5', 1]] },
    { acorde: 'G', melodia: [['D5', 2], [null, 2]] },
  ]
  encode(arreglo({ bpm: 72, compases: fondo, melodia: 0.55, loop: true }), out('musica.mp3'), 80)

  // ---------- Canción: "Con calma, como Tortu" (88 bpm) ----------
  const estrofa = [
    { acorde: 'C', campana: true, melodia: [['G4', 0.5], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['C5', 0.5], ['E5', 1], ['D5', 0.5]] },
    { acorde: 'Am', melodia: [['C5', 2], [null, 2]] },
    { acorde: 'F', melodia: [['A4', 0.5], ['A4', 0.5], ['C5', 0.5], ['F5', 1], ['E5', 0.5], ['D5', 0.5], [null, 0.5]] },
    { acorde: 'G', melodia: [['D5', 1], ['G4', 1], [null, 2]] },
    { acorde: 'C', melodia: [['G4', 0.5], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['C5', 1], ['D5', 1]] },
    { acorde: 'Am', melodia: [['E5', 2], [null, 2]] },
    { acorde: 'G', melodia: [['D5', 0.5], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['B4', 1], ['D5', 1]] },
    { acorde: 'C', melodia: [['C5', 3], [null, 1]] },
  ]
  const coro = [
    { acorde: 'F', campana: true, melodia: [['A4', 0.5], ['A4', 0.5], ['C5', 1], ['F5', 2]] },
    { acorde: 'C', melodia: [['E5', 3], [null, 1]] },
    { acorde: 'G', melodia: [['G4', 0.5], ['G4', 0.5], ['B4', 1], ['D5', 1], ['B4', 1]] },
    { acorde: 'Am', melodia: [['A4', 3], [null, 1]] },
    { acorde: 'F', melodia: [['A4', 1], ['C5', 0.5], ['A4', 1], ['C5', 0.5], ['F5', 1]] },
    { acorde: 'C', melodia: [['E5', 1], ['D5', 1], ['C5', 1], [null, 1]] },
    { acorde: 'G', melodia: [['B4', 0.5], ['D5', 1], ['D5', 0.5], ['G5', 1], ['F5', 1]] },
    { acorde: 'C', melodia: [['E5', 1], ['C5', 2], [null, 1]] },
  ]
  const intro = [
    { acorde: 'C', campana: true, melodia: [['E5', 2], ['G5', 2]] },
    { acorde: 'G', melodia: [['D5', 2], ['B4', 2]] },
  ]
  // respiración: sin percusión de melodía, solo el colchón
  const respiro = [
    { acorde: 'F', campana: true, melodia: [['C5', 4]] },
    { acorde: 'C', melodia: [['G4', 4]] },
  ]
  const final = [
    { acorde: 'C', campana: true, melodia: [['G4', 0.5], ['C5', 1], ['C5', 0.5], ['E5', 0.5], ['D5', 0.5], ['D5', 1]] },
    { acorde: 'C', melodia: [['C5', 4]] },
  ]
  const bpm = 88
  const partes = [intro, estrofa, coro, respiro, estrofa, coro, final]
  const compases = partes.flat()
  guardarMelodia('calma', bpm, compases)
  encode(arreglo({ bpm, compases, percusion: true, melodia: 1 }), out('cancion.mp3'), 96)

  // tiempos de cada verso (cada verso dura 2 compases) para la letra karaoke
  const compas = (4 * 60) / bpm
  const versos = []
  let c = 2 // después de la intro
  for (const parte of partes.slice(1)) {
    for (let i = 0; i < parte.length; i += 2) versos.push(+(c * compas + i * compas).toFixed(2))
    c += parte.length
  }
  console.log('  Calma — inicio de cada verso (s):', versos.join(', '))

  // ---------- Efectos propios ----------
  // Inhalar: aire que sube (ruido filtrado que se abre) + nota que crece
  const aire = (dur, sube) => {
    const b = S.buffer(dur)
    const r = ruido(sube ? 5 : 9)
    let lp = 0
    for (let i = 0; i < b.length; i++) {
      const k = i / b.length
      const forma = sube ? Math.sin((Math.PI / 2) * k) * Math.min(1, (1 - k) / 0.08) : Math.sin(Math.PI * Math.min(1, k * 1.6 + 0.0)) ** 0.6 * (1 - k)
      const corte = sube ? 0.02 + 0.1 * k : 0.12 - 0.1 * k
      lp += corte * (r() - lp)
      b[i] = lp * forma * 1.6
    }
    return b
  }
  const inhalar = aire(3.2, true)
  ;['C4', 'E4', 'G4'].forEach((x, i) => S.mixInto(inhalar, S.pad(n(x), 3.2 - i * 0.6, 0.7), i * 0.6, 0.6))
  encode(S.master(inhalar, 0.7), out('inhalar.mp3'), 64)

  const exhalar = aire(3.2, false)
  ;['G4', 'E4', 'C4'].forEach((x, i) => S.mixInto(exhalar, S.pad(n(x), 1.6, 0.6), i * 0.7, 0.5))
  encode(S.master(exhalar, 0.7), out('exhalar.mp3'), 64)

  // Campanita: una flor que se abre
  const campanita = S.buffer(1.8)
  ;['G5', 'C6', 'E6', 'G6'].forEach((x, i) => {
    S.mixInto(campanita, S.marimba(n(x), 1.2, 0.8), i * 0.08, 0.8)
    S.mixInto(campanita, S.pad(n(x), 1.4, 0.5), i * 0.08, 0.5)
  })
  encode(S.master(campanita, 0.75), out('campanita.mp3'), 64)

  // Latido: pum-pum suave
  const latido = S.buffer(0.7)
  S.mixInto(latido, S.kick(0.9), 0, 1)
  S.mixInto(latido, S.kick(0.6), 0.22, 0.8)
  encode(S.master(latido, 0.8), out('latido.mp3'), 64)

  // Semillas del diente de león que vuelan: soplido + brillitos
  const semillas = S.buffer(2.2)
  S.mixInto(semillas, aire(1.4, false), 0, 0.8)
  ;['E6', 'G6', 'C7', 'E6', 'A6', 'D7'].forEach((x, i) => S.mixInto(semillas, S.marimba(n(x), 0.6, 0.5), 0.3 + i * 0.22, 0.5))
  encode(S.master(semillas, 0.75), out('semillas.mp3'), 64)
}
