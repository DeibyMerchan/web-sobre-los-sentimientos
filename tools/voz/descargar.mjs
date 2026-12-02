// Descarga la voz de mujer en español (Piper es_MX "claude", calidad alta) a tools/voz/modelos/.
// Primero intenta el paquete de sherpa-onnx en GitHub (≈65 MB) y, si falla, Hugging Face.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, copyFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const MODELOS = join(DIR, 'modelos')
const NOMBRE = 'es_MX-claude-high'
mkdirSync(MODELOS, { recursive: true })
if (existsSync(join(MODELOS, `${NOMBRE}.onnx`))) {
  console.log('La voz ya está en tools/voz/modelos/')
  process.exit(0)
}

async function bajar(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return Buffer.from(await r.arrayBuffer())
}

try {
  const base = `https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/claude/high/${NOMBRE}`
  console.log('Descargando la voz (Hugging Face)…')
  writeFileSync(join(MODELOS, `${NOMBRE}.onnx.json`), await bajar(`${base}.onnx.json`))
  writeFileSync(join(MODELOS, `${NOMBRE}.onnx`), await bajar(`${base}.onnx`))
} catch (e) {
  console.log('No se pudo con Hugging Face, probando GitHub…', e.message)
  const tmp = join(DIR, '.descarga')
  mkdirSync(tmp, { recursive: true })
  const tar = join(tmp, 'voz.tar.bz2')
  writeFileSync(tar, await bajar(`https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-${NOMBRE}.tar.bz2`))
  execFileSync('tar', ['xjf', tar, '-C', tmp])
  const carpeta = join(tmp, readdirSync(tmp).find((x) => x.startsWith('vits-piper')))
  for (const ext of ['.onnx', '.onnx.json']) copyFileSync(join(carpeta, NOMBRE + ext), join(MODELOS, NOMBRE + ext))
  rmSync(tmp, { recursive: true, force: true })
}
console.log('✔ Voz lista en tools/voz/modelos/')
