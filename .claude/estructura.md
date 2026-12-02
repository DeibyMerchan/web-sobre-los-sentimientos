# Estructura

- Entrada: `src/main.tsx` → `App.tsx` (`StartGate` pide el primer toque para desbloquear audio; pantalla de carga con Lottie).
- Rutas (`src/core/router.ts`, wouter): `/` Inicio, `/<id>` página del sentimiento, `/<id>/<parte>` con parte = cuento | cancion | actividad, `/taller` (ejemplos, oculto), 404.
- `src/feelings/registry.ts`: `SENTIMIENTOS` (metadatos: nombre, personaje, saludo, clima, colores) y `CONTENIDO` (import de cada `index.ts`). Ya están los 5 + `taller`; añadir un sentimiento nuevo es raro.
- `src/feelings/types.ts`: `SentimientoContenido { cuento?, cancion?, actividad?, musica?, saludo? }`, cada parte con `import()` diferido. Si falta una parte, la página muestra "¡Muy pronto!".
- Progreso: `core/progress.ts` guarda estrellas en localStorage (`ganarEstrella(id, parte)`); 3 por sentimiento, 15 en total.
- Personajes/clima: Sol (alegría, `soleado`), Gotita (tristeza, `lluvia`), Tembli (miedo, `noche`), Chispa (enojo, `atardecer`), Tortu (calma, `brisa`).
- Estado de las ramas: el contenido de los 5 sentimientos llegó por PRs separados (uno por sentimiento); en `main` pueden faltar si aún no se fusionan.
