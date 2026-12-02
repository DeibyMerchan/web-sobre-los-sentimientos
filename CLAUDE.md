# El Patio de los Sentimientos — guía para agentes

Web interactiva para **niños de primaria** sobre 5 sentimientos (alegría, tristeza, miedo, enojo, calma).
Cada uno tiene **cuento narrado**, **canción** y **actividad/juego**. Vite + React 19 + TypeScript, wouter, Howler, Rough.js, Lottie.

## Reglas fijas del usuario (no negociables)
- Todo el contenido visible en **español**, frases cortas, tono cálido. Ningún sentimiento es "malo".
- Público: niños de primaria. **Celular primero** (vertical) y **fluido** (solo animar `transform`/`opacity`).
- **Nada en la web sobre docentes, clases, evaluación, educación o "herramienta de enseñanza".** Es para que el niño juegue.
- Contenido **100 % original** (personajes, letras, música). Los videos de referencia son solo inspiración.
- **Todo se instala a nivel de proyecto** (`npm install <pkg>`, nunca `-g`; entornos como `tools/voz/.venv` dentro del repo).
- Se publica en **Vercel** (`vercel.json`: Vite, `dist/`, rutas SPA, caché de audio).

## Comandos
`npm install` · `npm run dev` (`-- --host` para el celular) · `npm run build` (tsc + vite) · `npm run lint` (oxlint) ·
`npm run audio` (genera música/efectos) · `npm run voz -- todos` (narración con voz de mujer) · `npm run cantar -- <id>` (canta la canción; tras `npm run audio`).
Antes de un PR: `npm run build` y `npm run lint` sin errores.

## Mapa rápido
- `src/core/` audio (`engine.ts`, `narrator.ts`, `hooks.ts`), `preload.ts`, `progress.ts` (estrellas), `router.ts`
- `src/templates/` `story/`, `song/`, `activity/` (plantillas reutilizables)
- `src/components/` personajes, escenario/elementos, UI de crayón, carga, `StartGate`
- `src/feelings/<id>/` contenido de cada sentimiento · `registry.ts` · `types.ts` · `_taller/` (ejemplo en `/taller`)
- `src/pages/` Inicio, Sentimiento, Parte, 404 · `src/styles/global.css` colores y tipografías
- `tools/audio/` generador de música (`sentimientos/<id>.mjs`) · `tools/voz/` narración opcional
- `ROADMAP.md` guía larga de creación (leer solo si hace falta más detalle)

## Qué evitar
- Tocar `src/core`, `templates`, `components`, `pages`, `registry.ts`, `types.ts`, `styles` o `package.json` para trabajo de un solo sentimiento.
- `filter: blur`, sombras animadas, miles de nodos SVG, audios pesados, recursos externos con copyright.
- Descargar audio/imágenes grandes antes de que el niño los pida; usar `precargar` y carga diferida.

## Guías detalladas (`.claude/`)
- `estructura.md` — árbol, rutas y flujo de datos
- `agregar-sentimiento.md` — cómo crear o editar un sentimiento
- `audio.md` — motor de audio, narrador, generador de música
- `plantillas.md` — cuento, canción, actividad
- `estilo.md` — estilo visual, contenido, rendimiento
