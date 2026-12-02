import { Howl } from 'howler'
import { audio } from './engine'
import voces from './voces.json'

/**
 * Narrador: lee una línea de texto con voz.
 * 1) Si la línea trae `audio` (mp3 grabado o generado), reproduce ese archivo.
 * 2) Si no, usa la voz en español del dispositivo (Web Speech API).
 * 3) Si no hay voz disponible o el sonido está apagado, espera el tiempo de lectura
 *    para que los subtítulos sigan avanzando igual.
 * Mientras habla, la música de fondo baja sola.
 */

export type NarrationLine = {
  /** Identificador estable (sirve también para el nombre del mp3) */
  id: string
  text: string
  /** Ruta a un mp3 opcional, p. ej. /audio/alegria/voz/escena-1-a.mp3 */
  audio?: string
}

export type SpeakHandle = {
  /** Se resuelve cuando termina (o se detiene) la línea */
  done: Promise<void>
  stop: () => void
}

type SpeakOptions = {
  /** Índice del carácter que se está leyendo (para resaltar palabras) */
  onProgress?: (charIndex: number) => void
  rate?: number
  pitch?: number
}

let voice: SpeechSynthesisVoice | null = null
const FEMENINAS = /female|mujer|paulina|m[oó]nica|sabina|helena|laura|elena|luc[ií]a|paloma|dalia|camila|valentina|marisol|salom[eé]|elvira|isabela|catalina|sof[ií]a/i
const MASCULINAS = /\bmale\b|hombre|jorge|diego|juan|carlos|pablo|ra[uú]l|enrique|[aá]lvaro|andr[eé]s|miguel|pedro|luis/i
const PREFERRED = ['es-MX', 'es-US', 'es-419', 'es-CO', 'es-AR', 'es-ES']

function pickVoice() {
  if (!('speechSynthesis' in window)) return
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'))
  if (!voices.length) return
  const score = (v: SpeechSynthesisVoice) => {
    const i = PREFERRED.findIndex((p) => v.lang.replace('_', '-').toLowerCase() === p.toLowerCase())
    let s = i === -1 ? 10 : i
    if (/google|natural|neural/i.test(v.name)) s -= 3
    // voz de mujer (es la de reserva, cuando falta el mp3 de la narración)
    if (FEMENINAS.test(v.name)) s -= 8
    if (MASCULINAS.test(v.name)) s += 8
    if (v.localService) s -= 1
    return s
  }
  voice = [...voices].sort((a, b) => score(a) - score(b))[0]
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice)
}

export const hasDeviceVoice = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Tiempo aproximado de lectura en voz alta (ms) */
export const readingTime = (text: string) => Math.max(1200, text.length * 62)

let current: SpeakHandle | null = null

export function stopSpeaking() {
  current?.stop()
  current = null
}

export function speak(line: NarrationLine | string, opts: SpeakOptions = {}): SpeakHandle {
  stopSpeaking()
  const l: NarrationLine = typeof line === 'string' ? { id: line, text: line } : line
  // toda frase conocida (menú, saludos, juegos…) suena con la misma voz de mujer en mp3
  if (!l.audio) l.audio = (voces as Record<string, string>)[l.text.replace(/\s+/g, ' ').trim()]
  const release = audio.duck()
  let finished = false
  let resolveFn!: () => void
  const done = new Promise<void>((r) => (resolveFn = r))
  const cleanups: Array<() => void> = []
  const finish = () => {
    if (finished) return
    finished = true
    cleanups.forEach((c) => c())
    release()
    opts.onProgress?.(l.text.length)
    resolveFn()
  }

  const silentTimer = () => {
    const total = readingTime(l.text)
    const start = performance.now()
    let raf = 0
    const tick = () => {
      const k = (performance.now() - start) / total
      opts.onProgress?.(Math.floor(l.text.length * Math.min(1, k)))
      if (k >= 1) finish()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    cleanups.push(() => cancelAnimationFrame(raf))
  }

  if (audio.state.muted) {
    silentTimer()
  } else if (l.audio) {
    const h = new Howl({ src: [l.audio], volume: 1 })
    let raf = 0
    const tick = () => {
      const d = h.duration()
      if (d > 0) opts.onProgress?.(Math.floor(l.text.length * Math.min(1, (h.seek() as number) / d)))
      raf = requestAnimationFrame(tick)
    }
    h.once('play', () => (raf = requestAnimationFrame(tick)))
    h.once('end', finish)
    h.once('loaderror', () => {
      // si el archivo no existe, que hable la voz del dispositivo
      deviceVoice()
    })
    h.play()
    cleanups.push(() => {
      cancelAnimationFrame(raf)
      h.stop()
      h.unload()
    })
  } else {
    deviceVoice()
  }

  function deviceVoice() {
    if (!hasDeviceVoice()) return silentTimer()
    const synth = window.speechSynthesis
    const u = new SpeechSynthesisUtterance(l.text)
    u.lang = voice?.lang ?? 'es-MX'
    if (voice) u.voice = voice
    u.rate = opts.rate ?? 0.92
    u.pitch = opts.pitch ?? 1.12
    let gotBoundary = false
    u.onboundary = (e) => {
      gotBoundary = true
      opts.onProgress?.(e.charIndex)
    }
    u.onend = finish
    u.onerror = finish
    // Si el navegador no emite 'boundary', avanzamos los subtítulos por tiempo
    const start = performance.now()
    const est = readingTime(l.text) / (u.rate || 1)
    let raf = 0
    const tick = () => {
      if (!gotBoundary) opts.onProgress?.(Math.floor(l.text.length * Math.min(1, (performance.now() - start) / est)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // Seguro: si la voz se queda colgada (pasa en algunos Android), terminamos igual
    const guard = window.setTimeout(finish, est * 2 + 3000)
    cleanups.push(() => {
      cancelAnimationFrame(raf)
      clearTimeout(guard)
      synth.cancel()
    })
    synth.cancel()
    synth.speak(u)
  }

  const handle: SpeakHandle = { done, stop: finish }
  current = handle
  return handle
}

/** Lee varias líneas seguidas. */
export async function speakAll(lines: NarrationLine[], onLine?: (i: number) => void, signal?: { cancelled: boolean }) {
  for (let i = 0; i < lines.length; i++) {
    if (signal?.cancelled) return
    onLine?.(i)
    await speak(lines[i]).done
  }
}

/**
 * Crea las líneas de narración de un sentimiento a partir de su archivo `narracion.json`.
 * Cada línea apunta a /audio/<sentimiento>/voz/<id>.mp3: la voz de mujer generada con
 * `npm run voz` (suena igual en todos los celulares). Si falta el mp3, habla la voz del dispositivo.
 * Con `conAudio = false` se usa siempre la voz del dispositivo.
 */
export function lineas(sentimiento: string, textos: Record<string, string>, conAudio = true) {
  const out: Record<string, NarrationLine> = {}
  for (const [id, text] of Object.entries(textos)) {
    out[id] = { id, text, audio: conAudio ? `/audio/${sentimiento}/voz/${id}.mp3` : undefined }
  }
  return out
}
