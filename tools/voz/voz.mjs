// Prepara el entorno de Python DEL PROYECTO (tools/voz/.venv) y ejecuta narrar.py.
// Nada se instala fuera de la carpeta del proyecto.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const VENV = join(DIR, '.venv')
const win = process.platform === 'win32'
const py = join(VENV, win ? 'Scripts/python.exe' : 'bin/python')

if (!existsSync(py)) {
  console.log('Creando entorno de Python del proyecto en tools/voz/.venv …')
  execFileSync(win ? 'python' : 'python3', ['-m', 'venv', VENV], { stdio: 'inherit' })
  execFileSync(py, ['-m', 'pip', 'install', '-q', '-r', join(DIR, 'requirements.txt')], { stdio: 'inherit' })
}
execFileSync(py, [join(DIR, 'narrar.py'), ...process.argv.slice(2)], { stdio: 'inherit' })
