# Audio

## Motor (`src/core/audio/engine.ts`, instancia `audio`)
- `audio.sfx(nombre)`: efectos base en un sprite (`toque, pop, zas, pagina, brillo, bien, ups, estrella, boing, caer, inicio`; definidos en `sfx-sprite.json`, archivo `public/audio/efectos/efectos.mp3`).
- `audio.play('/audio/<id>/x.mp3', vol)`: efecto propio suelto (cacheado); devuelve función para detenerlo.
- `audio.playMusic(src)` / `stopMusic()`: música de fondo en bucle con fundido. `MUSICA.patio` es la por defecto.
- `audio.holdMusic()` pausa la música (la canción lo usa); `audio.duck()` la baja mientras habla el narrador. Ambos devuelven una función de liberación.
- Silencio y música on/off se guardan en localStorage; todo se silencia al ocultar la pestaña. `audio.unlock()` va dentro del primer toque (`StartGate`).
- React: `core/audio/hooks.ts` (`useMusic`, `useSfx`, `useAudioState`).

## Narrador (`narrator.ts`)
- Por defecto usa la voz en español del dispositivo (Web Speech). `speak`, `speakAll`, `stopSpeaking`.
- `lineas('<id>', textos, conAudio?)` crea las líneas desde `narracion.json`; con `true` usa `public/audio/<id>/voz/<id-línea>.mp3` y cae a la voz del dispositivo si falta.
- Voz generada opcional: `npm run voz -- <id>` (Piper, entorno en `tools/voz/.venv`, ver `tools/voz/README.md`).

## Generador de música
- `tools/audio/generate.mjs` sintetiza la base y luego ejecuta cada `tools/audio/sentimientos/<id>.mjs`, que exporta `default async ({ S, renderPiece, encode, ROOT, join })`.
- Se usa `renderPiece({ bpm, loop, bars:[{chord, melody:[[nota, pulsos]]}] })` y `encode(buffer, ruta, kbps)`.
- Formato: mp3 mono; música 96 kbps, voz 48 kbps (~700 KB por minuto de canción). ffmpeg viene de `ffmpeg-static` (proyecto).
