// Genera la música base y los efectos de sonido de la web (100 % originales).
// Uso: npm run audio
// Salida: public/audio/musica/*.mp3, public/audio/efectos/efectos.mp3
//         src/core/audio/sfx-sprite.json (mapa del sprite para Howler)
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync, readdirSync, copyFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ffmpegPath from 'ffmpeg-static'
import * as S from './synth.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const TMP = join(ROOT, 'node_modules/.tmp/audio')
const CANCIONES = join(ROOT, 'tools/voz/canciones')
mkdirSync(TMP, { recursive: true })

/**
 * Guarda la melodía de una canción (para que la voz la cante): tools/voz/canciones/<id>.json.
 * `bars`: compases con `melody` o `melodia` = [[nota|null, pulsos]].
 */
function guardarMelodia(id, bpm, bars) {
  const beat = 60 / bpm
  const notas = []
  bars.forEach((b, i) => {
    let pos = 0
    for (const [nota, pulsos] of b.melody ?? b.melodia ?? []) {
      if (nota) notas.push([nota, +((i * 4 + pos) * beat).toFixed(3), +((i * 4 + pos + pulsos) * beat).toFixed(3)])
      pos += pulsos
    }
  })
  mkdirSync(CANCIONES, { recursive: true })
  writeFileSync(join(CANCIONES, `${id}.json`), JSON.stringify({ bpm, notas }))
}

function encode(buf, outPath, kbps = 96) {
  mkdirSync(dirname(outPath), { recursive: true })
  const wav = join(TMP, 'tmp.wav')
  writeFileSync(wav, S.toWav(buf))
  execFileSync(ffmpegPath, ['-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-b:a', `${kbps}k`, outPath])
  // Las canciones guardan además su pista instrumental: `npm run cantar` la mezcla con la voz.
  if (/\/([a-z]+)\/cancion\.mp3$/.test(outPath)) {
    const id = outPath.match(/\/([a-z]+)\/cancion\.mp3$/)[1]
    mkdirSync(CANCIONES, { recursive: true })
    copyFileSync(wav, join(CANCIONES, `${id}.wav`))
  }
  rmSync(wav)
  console.log('✔', outPath.replace(ROOT + '/', ''))
}

const CHORDS = {
  C: ['C4', 'E4', 'G4', 'C5'],
  Am: ['A3', 'C4', 'E4', 'A4'],
  F: ['F3', 'A3', 'C4', 'F4'],
  G: ['G3', 'B3', 'D4', 'G4'],
  Em: ['E3', 'G3', 'B3', 'E4'],
}
const ROOTS = { C: 'C3', Am: 'A2', F: 'F2', G: 'G2', Em: 'E2' }

/** Renderiza una pieza a partir de compases [{chord, melody:[[nota|null, tiempos]]}] */
function renderPiece({ bpm, bars, loop = false, melodyGain = 1, strum = true, drums = true, padGuide = false }) {
  const beat = 60 / bpm
  const barLen = beat * 4
  const total = bars.length * barLen
  const tail = 2
  const out = S.buffer(total + tail)

  bars.forEach((bar, b) => {
    const t0 = b * barLen
    // melodía
    let pos = 0
    for (const [note, beats] of bar.melody) {
      if (note) {
        const f = S.noteFreq(note)
        S.mixInto(out, S.marimba(f, Math.max(0.5, beats * beat + 0.3), 0.9), t0 + pos * beat, melodyGain)
        if (padGuide) S.mixInto(out, S.pad(f, beats * beat + 0.15, 0.8), t0 + pos * beat, melodyGain * 0.8)
      }
      pos += beats
    }
    // acordes rasgueados tipo ukelele
    if (strum && bar.chord) {
      const hits = [
        [0, 0.9],
        [1, 0.55],
        [1.5, 0.45],
        [2.5, 0.5],
        [3, 0.6],
      ]
      for (const [h, v] of hits) {
        CHORDS[bar.chord].forEach((n, i) => {
          S.mixInto(out, S.pluck(S.noteFreq(n), beat * 1.6, v, 0.4), t0 + h * beat + i * 0.012, 0.55)
        })
      }
    }
    // bajo
    if (bar.chord) {
      S.mixInto(out, S.bass(S.noteFreq(ROOTS[bar.chord]), beat * 1.6, 1), t0, 0.9)
      S.mixInto(out, S.bass(S.noteFreq(ROOTS[bar.chord]) * 1.5, beat * 1.4, 0.8), t0 + 2 * beat, 0.8)
    }
    // percusión suave
    if (drums) {
      for (let e = 0; e < 8; e++) S.mixInto(out, S.shaker(e % 2 ? 0.6 : 1), t0 + e * beat * 0.5, 0.8)
      S.mixInto(out, S.kick(0.8), t0, 0.7)
      S.mixInto(out, S.kick(0.6), t0 + 2 * beat, 0.7)
      S.mixInto(out, S.clap(0.7), t0 + beat, 0.5)
      S.mixInto(out, S.clap(0.7), t0 + 3 * beat, 0.5)
    }
  })

  if (!loop) return S.master(out.subarray(0, Math.ceil((total + 1.2) * S.SR)).slice())
  // bucle sin cortes: la cola se suma al inicio
  const len = Math.ceil(total * S.SR)
  const looped = out.slice(0, len)
  for (let i = len; i < out.length; i++) looped[i - len] += out[i]
  return S.master(looped)
}

// ---------- Tema principal del patio (bucle) ----------
const tema = {
  bpm: 112,
  loop: true,
  bars: [
    { chord: 'C', melody: [['E5', 1], ['G5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1]] },
    { chord: 'Am', melody: [['A4', 1], ['C5', 1], ['E5', 2]] },
    { chord: 'F', melody: [['F5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1], ['A4', 1]] },
    { chord: 'G', melody: [['G4', 1], ['B4', 1], ['D5', 2]] },
    { chord: 'C', melody: [['E5', 0.5], ['E5', 0.5], ['G5', 1], ['A5', 1], ['G5', 1]] },
    { chord: 'Am', melody: [['E5', 1], ['C5', 1], ['A4', 2]] },
    { chord: 'F', melody: [['A4', 0.5], ['C5', 0.5], ['F5', 1], ['E5', 1], ['D5', 1]] },
    { chord: 'G', melody: [['D5', 1], ['E5', 0.5], ['D5', 0.5], ['B4', 2]] },
    { chord: 'F', melody: [['C5', 1], ['F5', 1], ['A5', 1], ['F5', 1]] },
    { chord: 'G', melody: [['D5', 1], ['G5', 1], ['B5', 1], ['G5', 1]] },
    { chord: 'Em', melody: [['E5', 1], ['G5', 0.5], ['E5', 0.5], ['B4', 2]] },
    { chord: 'Am', melody: [['C5', 1], ['E5', 1], ['A5', 2]] },
    { chord: 'F', melody: [['A5', 0.5], ['G5', 0.5], ['F5', 1], ['C5', 1], ['A4', 1]] },
    { chord: 'G', melody: [['B4', 0.5], ['C5', 0.5], ['D5', 1], ['G5', 1], ['F5', 1]] },
    { chord: 'C', melody: [['E5', 1], ['G5', 1], ['C6', 2]] },
    { chord: 'C', melody: [['G5', 1], ['E5', 1], ['C5', 2]] },
  ],
}
encode(renderPiece({ ...tema, melodyGain: 0.8 }), join(ROOT, 'public/audio/musica/patio.mp3'), 96)

// ---------- Canción de ejemplo (para probar la plantilla de canción) ----------
const A1 = [['G4', 0.5], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['C5', 1], ['B4', 1]]
const A2 = [['A4', 0.5], ['G4', 0.5], ['G4', 2], [null, 1]]
const B1 = [['G4', 0.5], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['D5', 1], ['C5', 1]]
const B2 = [['A4', 0.5], ['C5', 0.5], ['C5', 2], [null, 1]]
const C1 = [['F4', 0.5], ['A4', 0.5], ['C5', 0.5], ['C5', 0.5], ['A4', 1], ['C5', 1]]
const C2 = [['G4', 0.5], ['E4', 0.5], ['G4', 2], [null, 1]]
const D1 = [['D4', 0.5], ['F4', 0.5], ['B4', 0.5], ['B4', 0.5], ['A4', 1], ['G4', 1]]
const D2 = [['E4', 0.5], ['D4', 0.5], ['C4', 2], [null, 1]]
const estrofa = [
  { chord: 'C', melody: A1 },
  { chord: 'G', melody: A2 },
  { chord: 'C', melody: B1 },
  { chord: 'F', melody: B2 },
  { chord: 'F', melody: C1 },
  { chord: 'C', melody: C2 },
  { chord: 'G', melody: D1 },
  { chord: 'C', melody: D2 },
]
const intro = [
  { chord: 'C', melody: [['C5', 1], ['E5', 1], ['G5', 1], ['E5', 1]] },
  { chord: 'G', melody: [['D5', 1], ['B4', 1], ['G4', 2]] },
]
const outro = [{ chord: 'C', melody: [['C5', 4]] }]
encode(
  renderPiece({ bpm: 100, bars: [...intro, ...estrofa, ...estrofa, ...outro], melodyGain: 1, padGuide: true }),
  join(ROOT, 'public/audio/musica/cancion-ejemplo.mp3'),
  96,
)

// ---------- Efectos de sonido (sprite) ----------
const seq = (parts) => {
  const len = Math.max(...parts.map(([buf, at]) => at + buf.length / S.SR))
  const out = S.buffer(len)
  for (const [buf, at, g = 1] of parts) S.mixInto(out, buf, at, g)
  return out
}
const n = S.noteFreq
const fx = {
  toque: S.marimba(n('C6'), 0.18, 0.9),
  pop: seq([
    [S.sweep({ from: 380, to: 1300, dur: 0.09, decay: 0.035 }), 0],
    [S.shaker(1, 0.05), 0, 0.6],
  ]),
  zas: S.whoosh(0.42),
  pagina: seq([
    [S.whoosh(0.32, 0.8), 0],
    [S.pluck(n('G5'), 0.25, 0.4), 0.18, 0.5],
  ]),
  brillo: seq(['C6', 'E6', 'G6', 'C7', 'E7'].map((x, i) => [S.marimba(n(x), 0.5, 0.7), i * 0.055])),
  bien: seq([
    [S.marimba(n('G5'), 0.4), 0],
    [S.marimba(n('C6'), 0.6), 0.12],
    [S.pluck(n('E5'), 0.6, 0.6), 0.12, 0.6],
  ]),
  ups: seq([
    [S.sweep({ from: 420, to: 260, dur: 0.22, type: 'tri', decay: 0.12 }), 0],
    [S.sweep({ from: 330, to: 200, dur: 0.28, type: 'tri', decay: 0.15 }), 0.16],
  ]),
  estrella: seq([
    ...['C5', 'E5', 'G5'].map((x, i) => [S.marimba(n(x), 0.4), i * 0.09]),
    ...['C5', 'E5', 'G5', 'C6'].map((x, i) => [S.pluck(n(x), 1.2, 0.7), 0.27 + i * 0.015, 0.7]),
    [S.marimba(n('C6'), 1), 0.27],
    [S.marimba(n('E6'), 0.8), 0.27, 0.5],
  ]),
  boing: seq([
    [S.sweep({ from: 120, to: 520, dur: 0.12 }), 0],
    [S.sweep({ from: 520, to: 260, dur: 0.22, decay: 0.12 }), 0.12],
  ]),
  caer: S.sweep({ from: 900, to: 280, dur: 0.16, decay: 0.09 }),
  inicio: seq([
    ...['C4', 'E4', 'G4', 'C5', 'E5'].map((x, i) => [S.pluck(n(x), 1.4, 0.8), i * 0.03, 0.8]),
    [S.marimba(n('G5'), 0.5), 0.15],
    [S.marimba(n('C6'), 0.9), 0.3],
  ]),
}

const gap = 0.15
const parts = []
const sprite = {}
let cursor = 0
for (const [name, buf] of Object.entries(fx)) {
  S.master(buf, 0.8)
  const dur = buf.length / S.SR
  parts.push([buf, cursor])
  sprite[name] = [Math.round(cursor * 1000), Math.round(dur * 1000)]
  cursor += dur + gap
}
encode(seq(parts), join(ROOT, 'public/audio/efectos/efectos.mp3'), 80)
writeFileSync(join(ROOT, 'src/core/audio/sfx-sprite.json'), JSON.stringify(sprite, null, 2) + '\n')
console.log('✔ src/core/audio/sfx-sprite.json')

// Tiempos de la canción de ejemplo (para la letra sincronizada)
const bar = (4 * 60) / 100
console.log(
  'Inicio de cada verso (s):',
  Array.from({ length: 8 }, (_, i) => +(2 * bar + i * 2 * bar).toFixed(2)).join(', '),
)

// ---------- Música propia de cada sentimiento ----------
// Cada hilo agrega su archivo en tools/audio/sentimientos/<id>.mjs (sin tocar este):
//   export default async function ({ S, renderPiece, encode, ROOT, join }) {
//     encode(renderPiece({ bpm: 90, bars: [...] }), join(ROOT, 'public/audio/<id>/musica.mp3'))
//   }
const dirSent = join(ROOT, 'tools/audio/sentimientos')
for (const f of readdirSync(dirSent).filter((x) => x.endsWith('.mjs')).sort()) {
  const mod = await import(pathToFileURL(join(dirSent, f)).href)
  console.log(`— ${f}`)
  await mod.default({ S, renderPiece, encode, ROOT, join, CHORDS, ROOTS, guardarMelodia })
}
