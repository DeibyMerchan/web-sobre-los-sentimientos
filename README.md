# El Patio de los Sentimientos

Web interactiva para niños de primaria sobre cinco sentimientos: **alegría, tristeza, miedo, enojo y calma**.
Cada sentimiento tiene un cuento narrado e interactivo, una canción y un juego. Pensada primero para celular.

## Empezar

```bash
npm install      # todo queda dentro del proyecto (node_modules), nada global
npm run dev      # http://localhost:5173  (con --host para abrirla desde el celular en la misma wifi)
npm run build    # versión de producción en dist/
npm run preview  # ver la versión de producción
```

Otras tareas:

| Comando | Qué hace |
| --- | --- |
| `npm run audio` | Genera la música y los efectos originales (sintetizador propio + ffmpeg del proyecto) |
| `npm run voz -- <id>` | (Opcional) genera los mp3 de narración con Piper. Ver `tools/voz/README.md` |
| `npm run lint` | Revisa el código |

## Publicar en Vercel

Importar el repositorio en Vercel: detecta `vercel.json` (Vite, salida `dist/`, rutas de la SPA y caché de audios).
No hace falta configurar nada más.

## Arquitectura

- **Vite + React + TypeScript**, enrutado con **wouter** (~2 KB). Cada sentimiento y cada parte se cargan bajo demanda.
- **Rough.js** (el motor de dibujo de Excalidraw) para bordes y rellenos de crayón dibujados a mano.
- **Howler.js** para música de fondo con fundidos, efectos en un solo sprite y "ducking" cuando habla el narrador.
- **Web Speech API** para la voz del narrador (voz en español del dispositivo), con soporte para mp3 grabados o generados.
- **Lottie** (lottie_light) para animaciones; la pantalla de carga usa una animación Lottie propia.
- Personajes, escenarios y música **originales**, hechos en código (SVG y síntesis), sin recursos externos.
- Animaciones solo con `transform`/`opacity`: 60 fps medidos con la CPU 4× más lenta en un celular emulado.

```
src/
├── core/          audio (motor, narrador, hooks), precarga, progreso (estrellas), router
├── components/    personajes, escenario (cielo + patio), UI de crayón, pantalla de carga, bienvenida
├── templates/     cuento, canción y actividad (reutilizables)
├── feelings/      un directorio por sentimiento + registro + _taller (ejemplos en /taller)
├── pages/         inicio, página de sentimiento, cuento/canción/juego, 404
└── styles/        colores, tipografías y animaciones compartidas
tools/
├── audio/         generador de música y efectos
└── voz/           generador opcional de narración (Piper, entorno Python dentro del proyecto)
```

Cómo construir cada sentimiento: **[ROADMAP.md](./ROADMAP.md)**.

## Créditos de librerías y fuentes

React, wouter, Howler.js, Rough.js, lottie-web, Fredoka y Patrick Hand (Fontsource, licencia OFL).
