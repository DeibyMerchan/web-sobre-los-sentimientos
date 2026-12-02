# Crear o editar un sentimiento

Un hilo de sentimiento **solo toca**:
```
src/feelings/<id>/**            código y textos
public/audio/<id>/**            mp3 propios
public/lottie/<id>/**           (opcional)
tools/audio/sentimientos/<id>.mjs   generador de música
```
Un PR por sentimiento. Si necesita cambios en core/templates/etc., pedirlos aparte. Librería nueva: `npm install` en el proyecto y avisarlo en el PR.

## Estructura final (como en los PR de alegría, tristeza, calma, miedo, enojo)
```
src/feelings/<id>/
├── index.ts          cuento/cancion/actividad con import(), musica: '/audio/<id>/musica.mp3'
├── narracion.json    todos los textos narrados { "e1-a": "…" }
├── cuento.tsx        export default Story
├── cancion.tsx       export default Song
├── actividad.tsx     export default Activity
├── <id>.module.css   estilos del sentimiento (opcional)
└── escenas/ o piezas.tsx   dibujos SVG separados (opcional, se descargan por partes)
```
Patrón en `cuento.tsx`/`actividad.tsx`: `import textos from './narracion.json'` y `const L = lineas('<id>', textos)`.
Audios típicos: `musica.mp3` (bucle de fondo), `cancion.mp3`, y sfx propios (`sfx-*.mp3` o nombres libres), todos generados por `tools/audio/sentimientos/<id>.mjs`.

## Pasos
1. Copiar `src/feelings/_taller/` a `src/feelings/<id>/` y reemplazar contenido.
2. Textos en `narracion.json`; 6–9 escenas, 2–3 interactivas.
3. Generador de música en `tools/audio/sentimientos/<id>.mjs` → `npm run audio` → mp3 en `public/audio/<id>/`; usar los tiempos que imprime para `letra` de la canción.
4. Poner en `precargar` lo que haya que descargar.
5. `npm run build` y `npm run lint`; probar en celular vertical y que se gane la estrella.
