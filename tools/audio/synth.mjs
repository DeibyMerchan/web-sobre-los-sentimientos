// Pequeño sintetizador offline: instrumentos simples para generar música y
// efectos originales (sin samples externos). Todo se renderiza a Float32Array.

export const SR = 44100

export const noteFreq = (name) => {
  // "C4", "F#3", "Bb4"
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name)
  if (!m) throw new Error(`Nota inválida: ${name}`)
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]]
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0
  const midi = (Number(m[3]) + 1) * 12 + base + acc
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export const buffer = (seconds) => new Float32Array(Math.ceil(seconds * SR))

export function mixInto(target, src, atSeconds, gain = 1) {
  const off = Math.floor(atSeconds * SR)
  for (let i = 0; i < src.length && off + i < target.length; i++) target[off + i] += src[i] * gain
}

const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d))

// Marimba / xilófono de juguete: parciales inarmónicos con caída rápida
export function marimba(freq, dur = 0.8, vel = 1) {
  const out = buffer(dur)
  const partials = [
    [1, 1, 0.5],
    [3.93, 0.25, 0.12],
    [9.2, 0.08, 0.04],
  ]
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    let s = 0
    for (const [mul, amp, dec] of partials) s += Math.sin(2 * Math.PI * freq * mul * t) * amp * env(t, 0.002, dec)
    out[i] = s * vel * 0.5
  }
  return out
}

// Cuerda pulsada (Karplus-Strong) tipo ukelele
export function pluck(freq, dur = 1.2, vel = 1, bright = 0.5) {
  const out = buffer(dur)
  const n = Math.max(2, Math.round(SR / freq))
  const ring = new Float32Array(n)
  let seed = Math.round(freq * 1000) % 2147483647 || 1
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
  for (let i = 0; i < n; i++) ring[i] = rnd()
  let idx = 0
  let prev = 0
  const damp = 0.996
  for (let i = 0; i < out.length; i++) {
    const cur = ring[idx]
    const next = ring[(idx + 1) % n]
    const avg = (cur * (1 - bright * 0.5) + next * (1 + bright * 0.5)) * 0.5 * damp
    ring[idx] = avg
    out[i] = cur * vel * 0.35
    prev = cur
    idx = (idx + 1) % n
  }
  void prev
  // micro fundido de salida
  const fade = Math.floor(0.03 * SR)
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade
  return out
}

// Bajo redondo (triangular con caída)
export function bass(freq, dur = 0.5, vel = 1) {
  const out = buffer(dur)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const ph = (freq * t) % 1
    const tri = 4 * Math.abs(ph - 0.5) - 1
    out[i] = tri * env(t, 0.005, dur * 0.6) * vel * 0.45
  }
  return out
}

// Pad suave (para calma / fondos)
export function pad(freq, dur = 2, vel = 1) {
  const out = buffer(dur)
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const a = Math.min(1, t / 0.4) * Math.min(1, (dur - t) / 0.6)
    out[i] =
      (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.003 * t) + 0.2 * Math.sin(2 * Math.PI * freq * 0.5 * t)) *
      a *
      vel *
      0.18
  }
  return out
}

function noise(seedInit = 1) {
  let seed = seedInit
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
}

export function shaker(vel = 1, dur = 0.08) {
  const out = buffer(dur)
  const rnd = noise(7)
  let hp = 0
  let last = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const n = rnd()
    hp = 0.6 * (hp + n - last)
    last = n
    out[i] = hp * env(t, 0.004, 0.02) * vel * 0.25
  }
  return out
}

export function kick(vel = 1) {
  const dur = 0.35
  const out = buffer(dur)
  let ph = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const f = 50 + 90 * Math.exp(-t / 0.04)
    ph += f / SR
    out[i] = Math.sin(2 * Math.PI * ph) * env(t, 0.002, 0.12) * vel * 0.6
  }
  return out
}

export function clap(vel = 1) {
  const dur = 0.25
  const out = buffer(dur)
  const rnd = noise(99)
  let lp = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const bursts = [0, 0.012, 0.024].reduce((acc, b) => acc + (t >= b ? env(t - b, 0.001, 0.015) : 0), 0)
    const tail = env(t, 0.03, 0.06)
    lp += 0.5 * (rnd() - lp)
    out[i] = (rnd() - lp) * (bursts * 0.5 + tail * 0.4) * vel * 0.3
  }
  return out
}

// Barrido de frecuencia genérico (para efectos)
export function sweep({ from, to, dur, type = 'sine', vel = 1, attack = 0.005, decay }) {
  const out = buffer(dur)
  let ph = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const k = t / dur
    const f = from * Math.pow(to / from, k)
    ph += f / SR
    const p = ph % 1
    const w = type === 'square' ? (p < 0.5 ? 0.6 : -0.6) : type === 'tri' ? 4 * Math.abs(p - 0.5) - 1 : Math.sin(2 * Math.PI * p)
    const a = decay ? env(t, attack, decay) : Math.min(1, t / attack) * Math.min(1, (dur - t) / 0.02)
    out[i] = w * a * vel * 0.5
  }
  return out
}

export function whoosh(dur = 0.45, vel = 1) {
  const out = buffer(dur)
  const rnd = noise(3)
  let lp = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / SR
    const k = t / dur
    const cutoff = 0.02 + 0.25 * Math.sin(Math.PI * k)
    lp += cutoff * (rnd() - lp)
    out[i] = lp * Math.sin(Math.PI * k) * vel * 1.4
  }
  return out
}

// Compresor/limitador muy simple + normalización
export function master(buf, peak = 0.89) {
  let max = 0
  for (let i = 0; i < buf.length; i++) {
    buf[i] = Math.tanh(buf[i] * 1.1)
    max = Math.max(max, Math.abs(buf[i]))
  }
  const g = max > 0 ? peak / max : 1
  for (let i = 0; i < buf.length; i++) buf[i] *= g
  return buf
}

export function toWav(buf) {
  const data = Buffer.alloc(44 + buf.length * 2)
  data.write('RIFF', 0)
  data.writeUInt32LE(36 + buf.length * 2, 4)
  data.write('WAVE', 8)
  data.write('fmt ', 12)
  data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20)
  data.writeUInt16LE(1, 22)
  data.writeUInt32LE(SR, 24)
  data.writeUInt32LE(SR * 2, 28)
  data.writeUInt16LE(2, 32)
  data.writeUInt16LE(16, 34)
  data.write('data', 36)
  data.writeUInt32LE(buf.length * 2, 40)
  for (let i = 0; i < buf.length; i++) data.writeInt16LE(Math.max(-1, Math.min(1, buf[i])) * 32767, 44 + i * 2)
  return data
}
