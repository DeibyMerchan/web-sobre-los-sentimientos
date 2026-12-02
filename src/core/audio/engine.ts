import { Howl, Howler } from 'howler'
import sprite from './sfx-sprite.json'

/**
 * Motor de audio compartido.
 * - Música de fondo en bucle con fundidos y "ducking" (baja sola cuando habla el narrador).
 * - Efectos de sonido en un único sprite (una sola descarga, latencia mínima).
 * - Estado de silencio persistente y pausa automática al cambiar de app.
 *
 * Uso desde React: ver hooks.ts (useMusic, useSfx, useAudioState).
 */

export type SfxName = keyof typeof sprite

const MUSIC_VOLUME = 0.32
const DUCK_VOLUME = 0.08
const STORAGE_KEY = 'sentimientos:audio'

type Listener = () => void

type AudioState = {
  /** Silencia TODO (música, efectos y voz) */
  muted: boolean
  /** Permite apagar solo la música de fondo */
  musicOn: boolean
  /** El navegador ya permitió el audio (tras el primer toque) */
  unlocked: boolean
}

function loadState(): Pick<AudioState, 'muted' | 'musicOn'> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { muted: false, musicOn: true, ...JSON.parse(raw) }
  } catch {
    /* almacenamiento no disponible */
  }
  return { muted: false, musicOn: true }
}

class AudioEngine {
  private sfxHowl: Howl | null = null
  private music: Howl | null = null
  private musicSrc: string | null = null
  private musicId: number | undefined
  private duckCount = 0
  private musicHeld = 0
  private listeners = new Set<Listener>()
  state: AudioState = { ...loadState(), unlocked: false }

  constructor() {
    Howler.autoUnlock = true
    Howler.mute(this.state.muted)
    // descarga los efectos desde el principio para que suenen sin demora
    if (typeof window !== 'undefined') window.setTimeout(() => this.ensureSfx(), 0)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        const hidden = document.visibilityState === 'hidden'
        Howler.mute(hidden || this.state.muted)
        if (hidden && 'speechSynthesis' in window) window.speechSynthesis.cancel()
      })
    }
  }

  /** Llamar dentro del primer toque del usuario (StartGate). */
  unlock() {
    if (this.state.unlocked) return
    this.ensureSfx()
    const ctx = Howler.ctx
    if (ctx && ctx.state === 'suspended') void ctx.resume()
    // iOS: la síntesis de voz también necesita un primer "speak" dentro de un gesto
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' ')
      u.volume = 0
      window.speechSynthesis.speak(u)
    }
    this.set({ unlocked: true })
  }

  private ensureSfx() {
    if (!this.sfxHowl) {
      this.sfxHowl = new Howl({
        src: ['/audio/efectos/efectos.mp3'],
        sprite: sprite as unknown as Record<string, [number, number]>,
        preload: true,
        volume: 0.7,
      })
    }
    return this.sfxHowl
  }

  sfx(name: SfxName, volume = 0.7) {
    const h = this.ensureSfx()
    const id = h.play(name)
    h.volume(volume, id)
  }

  private sueltos = new Map<string, Howl>()

  /**
   * Reproduce un sonido suelto de un archivo (efectos propios de un sentimiento,
   * p. ej. '/audio/enojo/trueno.mp3'). Queda en caché para la próxima vez.
   */
  play(src: string, volume = 0.8) {
    let h = this.sueltos.get(src)
    if (!h) {
      h = new Howl({ src: [src], preload: true })
      this.sueltos.set(src, h)
    }
    const id = h.play()
    h.volume(volume, id)
    return () => h.stop(id)
  }

  /** Cambia la música de fondo (con fundido). Misma pista = no hace nada. */
  playMusic(src: string, { volume = MUSIC_VOLUME, fade = 900 } = {}) {
    if (this.musicSrc === src && this.music) {
      this.resumeMusicIfAllowed()
      return
    }
    this.stopMusic(fade)
    this.musicSrc = src
    const howl = new Howl({ src: [src], loop: true, volume: 0, preload: true })
    this.music = howl
    this.musicId = undefined
    howl.once('load', () => {
      if (this.music !== howl) return
      if (this.canPlayMusic()) {
        this.musicId = howl.play()
        howl.fade(0, this.targetVolume(volume), fade, this.musicId)
      }
    })
    ;(howl as Howl & { _baseVolume?: number })._baseVolume = volume
  }

  stopMusic(fade = 600) {
    const old = this.music
    if (!old) return
    this.music = null
    this.musicSrc = null
    if (old.playing()) {
      old.fade(old.volume(), 0, fade)
      window.setTimeout(() => old.unload(), fade + 50)
    } else old.unload()
  }

  /** Pausa la música mientras suena otra cosa (p. ej. una canción). Devuelve una función para soltarla. */
  holdMusic() {
    this.musicHeld++
    this.music?.pause()
    let released = false
    return () => {
      if (released) return
      released = true
      this.musicHeld = Math.max(0, this.musicHeld - 1)
      this.resumeMusicIfAllowed()
    }
  }

  /** Baja la música mientras habla el narrador. Devuelve una función para restaurarla. */
  duck() {
    this.duckCount++
    this.applyMusicVolume(300)
    let released = false
    return () => {
      if (released) return
      released = true
      this.duckCount = Math.max(0, this.duckCount - 1)
      this.applyMusicVolume(600)
    }
  }

  setMuted(muted: boolean) {
    Howler.mute(muted)
    if (muted && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    this.set({ muted })
    this.persist()
  }

  setMusicOn(musicOn: boolean) {
    this.set({ musicOn })
    this.persist()
    if (musicOn) this.resumeMusicIfAllowed()
    else this.music?.pause()
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  getState = () => this.state

  // ----- internos -----
  private canPlayMusic() {
    return this.state.unlocked && this.state.musicOn && this.musicHeld === 0
  }

  private resumeMusicIfAllowed() {
    const m = this.music
    if (!m || !this.canPlayMusic() || m.playing()) return
    if (m.state() !== 'loaded') return // el evento 'load' la arrancará
    this.musicId = m.play(this.musicId as number)
    m.fade(0, this.targetVolume(), 700, this.musicId)
  }

  private targetVolume(base?: number) {
    const b = base ?? (this.music as (Howl & { _baseVolume?: number }) | null)?._baseVolume ?? MUSIC_VOLUME
    return this.duckCount > 0 ? Math.min(b, DUCK_VOLUME) : b
  }

  private applyMusicVolume(ms: number) {
    const m = this.music
    if (!m || !m.playing()) return
    m.fade(m.volume(), this.targetVolume(), ms)
  }

  private set(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch }
    this.listeners.forEach((l) => l())
  }

  private persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted: this.state.muted, musicOn: this.state.musicOn }))
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  }
}

export const audio = new AudioEngine()

/** Música compartida */
export const MUSICA = {
  patio: '/audio/musica/patio.mp3',
} as const
