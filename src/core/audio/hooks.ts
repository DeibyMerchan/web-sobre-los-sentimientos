import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { audio, type SfxName } from './engine'
import { speak, stopSpeaking, type NarrationLine } from './narrator'

export function useAudioState() {
  return useSyncExternalStore(
    (fn) => audio.subscribe(fn),
    () => audio.state,
  )
}

/** Pone una pista de música de fondo mientras el componente está montado. */
export function useMusic(src: string | undefined) {
  const { unlocked } = useAudioState()
  useEffect(() => {
    if (src && unlocked) audio.playMusic(src)
  }, [src, unlocked])
}

export function useSfx() {
  return useCallback((name: SfxName, volume?: number) => audio.sfx(name, volume), [])
}

/**
 * Narración con resaltado de palabras.
 * `say(linea)` devuelve una promesa que se resuelve al terminar.
 */
export function useNarrator() {
  const [line, setLine] = useState<NarrationLine | null>(null)
  const [charIndex, setCharIndex] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const token = useRef(0)

  const say = useCallback(async (l: NarrationLine | string) => {
    const my = ++token.current
    const ln = typeof l === 'string' ? { id: l, text: l } : l
    setLine(ln)
    setCharIndex(0)
    setSpeaking(true)
    const h = speak(ln, { onProgress: (i) => token.current === my && setCharIndex(i) })
    await h.done
    if (token.current === my) setSpeaking(false)
  }, [])

  const stop = useCallback(() => {
    token.current++
    stopSpeaking()
    setSpeaking(false)
  }, [])

  useEffect(() => () => {
    token.current++
    stopSpeaking()
  }, [])

  return { say, stop, line, charIndex, speaking }
}
