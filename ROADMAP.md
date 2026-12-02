# Hoja de ruta — El Patio de los Sentimientos

La **base** ya está lista (este PR): proyecto, estilo visual, personajes, audio, plantillas y navegación.
Ahora cada sentimiento se construye en **su propio hilo**, uno por sentimiento, sin pisarse entre sí.

| Orden sugerido | Sentimiento | Personaje | Clima del fondo | Carpeta |
| --- | --- | --- | --- | --- |
| 1 | Alegría | **Sol** (un sol) | `soleado` | `src/feelings/alegria/` |
| 2 | Tristeza | **Gotita** (una gota de lluvia) | `lluvia` | `src/feelings/tristeza/` |
| 3 | Miedo | **Tembli** (monstruito peludo y tímido) | `noche` | `src/feelings/miedo/` |
| 4 | Enojo | **Chispa** (bolita roja con mechón de fuego) | `atardecer` | `src/feelings/enojo/` |
| 5 | Calma | **Tortu** (una tortuga) | `brisa` | `src/feelings/calma/` |

Los cinco hilos pueden ir **en paralelo**: no comparten archivos.

---

## 1. Reglas para no tener conflictos

Un hilo de sentimiento **solo crea o edita**:

```
src/feelings/<id>/**                 ← todo su código y textos
public/audio/<id>/**                 ← sus mp3 (música, voz, efectos propios)
public/lottie/<id>/**                ← animaciones Lottie propias (opcional)
tools/audio/sentimientos/<id>.mjs    ← su generador de música (opcional)
```

**No tocar** (si hace falta un cambio aquí, pedirlo en el hilo de la base):
`src/core/**`, `src/templates/**`, `src/components/**`, `src/pages/**`, `src/feelings/registry.ts`,
`src/feelings/types.ts`, `src/styles/**`, `tools/audio/generate.mjs`, `package.json`.

> ¿Hace falta una librería nueva? Instalarla **en el proyecto** (`npm install <paquete>`, nunca `-g`)
> y avisarlo en el PR, porque `package.json` y `package-lock.json` sí son compartidos.

Rama sugerida por hilo: `sentimiento/<id>`. Un PR por sentimiento.

## 2. Estructura de una carpeta de sentimiento

Copiar el ejemplo de `src/feelings/_taller/` (se ve en `/taller`, oculto del inicio):

```
src/feelings/<id>/
├── index.ts          ← conecta las 3 partes (carga diferida)
├── narracion.json    ← TODOS los textos que se narran: { "e1-a": "Había una vez…" }
├── cuento.tsx        ← export default Story
├── cancion.tsx       ← export default Song
├── actividad.tsx     ← export default Activity
└── escenas/…         ← (opcional) dibujos SVG grandes separados por archivo
```

`index.ts`:

```ts
import type { SentimientoContenido } from '../types'

const contenido: SentimientoContenido = {
  cuento: () => import('./cuento'),
  cancion: () => import('./cancion'),
  actividad: () => import('./actividad'),
  musica: '/audio/<id>/musica.mp3', // opcional: música de fondo propia
  saludo: '…',                       // opcional: cambia el saludo del personaje
}
export default contenido
```

En cuanto una parte existe, el botón deja de decir "¡Muy pronto!" y el niño puede entrar.

## 3. Las plantillas

### Cuento — `Story` (`src/templates/story/types.ts`)
- `Portada`, `escenas[]`, `final`, `musica?`, `precargar?`.
- Cada escena: `narracion` (líneas que se leen en orden con subtítulos resaltados), `Escena` (un componente),
  `esperaInteraccion` + `pista` si el niño debe tocar algo antes de seguir, `sfxEntrada`.
- La `Escena` recibe `{ linea, narrando, completar, completada, decir, sfx }`:
  - `linea` permite cambiar el dibujo mientras avanza la narración (p. ej. la cara de Sol se pone triste en la línea 2).
  - `completar()` habilita el botón "siguiente"; `decir(texto)` narra algo extra al tocar.
- Dibujar con `<svg viewBox="0 0 400 600">` (proporción 2:3, se adapta a cualquier pantalla).
- Para cosas que se tocan: `<Tocable x y efecto="salto|giro|brillo|temblor" invitar onToque>`.
- Piezas de escenario listas para usar dentro del SVG (`src/components/scenery/Elementos.tsx`):
  `Nube, SolDibujo, Luna, Arcoiris, Arbol, Columpio, Tobogan, Cerca, Flor, Pelota, Crayon, Garabato, Pasto`.
- Personajes (`src/components/characters/Personajes.tsx`): `<Sol x y size expresion="feliz|triste|asustado|enojado|tranquilo|sorprendido" />`.
  Cualquier personaje puede poner cualquier cara.
- Recomendado: **6 a 9 escenas**, 1 a 3 líneas cortas por escena (máx. ~20 palabras por línea), al menos
  **2 o 3 escenas interactivas**.

### Canción — `Song` (`src/templates/song/types.ts`)
- `audio` (mp3), `bpm`, `letra: [{ t: segundo, texto }]` (karaoke), `Bailarin?` (si no, baila el personaje).
- La música de fondo se pausa sola mientras suena la canción.
- `youtube?: { id, titulo }` muestra un botón para ver un video **solo si el niño lo toca** (no descarga nada antes).
- Música: crear `tools/audio/sentimientos/<id>.mjs` usando `renderPiece` (mismo sintetizador que la base;
  ver la canción de ejemplo en `tools/audio/generate.mjs`), correr `npm run audio` y subir el mp3.
  `npm run audio` imprime los segundos en que empieza cada verso para llenar `letra`.
- La canción es instrumental + letra en pantalla para cantar juntos. Si se graba una versión cantada, va en el mismo `audio`.

### Actividad — `Activity` (`src/templates/activity/types.ts`)
- `instruccion` (se narra al entrar; si se usa `Elegir`, debe incluir la primera pregunta), `Juego`, `felicitacion`.
- `Juego` recibe `{ terminar, decir, sfx, ronda }`. Al llamar `terminar()` sale el confeti y se gana la estrella.
- Plantillas listas: `Elegir` (tocar la respuesta correcta, por rondas) y `Emparejar` (arrastrar cada pieza a su lugar).
  Se pueden combinar (ver `_taller/actividad.tsx`) o hacer un juego propio.
- Ideas por sentimiento (originales, elegir una):
  - **Alegría:** pintar con colores lo que nos hace felices (tocar y colorear), o atrapar soles que caen.
  - **Tristeza:** consolar a Gotita eligiendo qué la ayuda (abrazo, hablar, dibujar) → la lluvia se vuelve arcoíris.
  - **Miedo:** encender lucecitas en la noche para que Tembli vea que no hay monstruos.
  - **Enojo:** "el semáforo" (rojo: paro · amarillo: respiro · verde: hablo) o soplar para bajar el humo de Chispa.
  - **Calma:** respirar con Tortu (inflar y desinflar un globo siguiendo el ritmo, entra en su caparazón y sale).

## 4. Audio y voz

- `audio.sfx(nombre)` — efectos de la base: `toque, pop, zas, pagina, brillo, bien, ups, estrella, boing, caer, inicio`.
- `audio.play('/audio/<id>/archivo.mp3')` — efectos propios del sentimiento.
- Narración: por defecto usa **la voz en español del celular** (gratis, sin descargas). Para una voz igual en todos
  los dispositivos, generar o grabar mp3 con el mismo id de `narracion.json` y activar `lineas(id, textos, true)`
  — ver `tools/voz/README.md`. Si falta un mp3, se usa la voz del celular.
- Todo lo que el cuento/canción/actividad necesite descargar va en `precargar` para que lo cubra la pantalla de carga.

## 5. Estilo y contenido

- Estilo: escuela, crayones, pintura, dibujos, juguetes, patio y cielo. Contorno marrón oscuro (`--tinta`) y colores planos
  de témpera; el color de cada sentimiento está en `src/styles/global.css`.
- Para tarjetas y botones con borde dibujado a mano: `RoughFrame`, `CrayonButton`, `PaperCard` (Rough.js, el motor de Excalidraw).
- Lottie: `<Lottie src="/lottie/<id>/algo.json" />` o `data={obj}` (se descarga solo cuando se usa).
- **Todo en español**, frases cortas, vocabulario de primaria, con tono cálido. Ningún sentimiento es "malo".
- **Cuentos y canciones 100 % originales.** Los videos de referencia son solo inspiración del tono y la duración;
  no copiar personajes, letras, melodías ni guiones.
- La web es para que **el niño la use**: no debe mencionar docentes, clases, evaluaciones, investigación ni que es
  una herramienta de enseñanza.

Referencias (solo inspiración):
- https://youtu.be/HZhi_VR9Qh4 · https://youtu.be/9Olz8ci1oJo · https://youtu.be/Ha3Ov2xBMR8
- https://youtu.be/2rgo-FvMkVk · https://youtu.be/9OwtSJM84F4 · https://youtu.be/VrBMdQeQ2vE
- https://youtu.be/FcX3Ei_TkD0 · https://youtube.com/watch?v=HjzOfJTqg70 · https://youtu.be/MgGF74K7PHQ

## 6. Rendimiento (celular primero)

- Animar solo `transform` y `opacity`. Nada de `filter: blur`, sombras animadas ni miles de nodos SVG.
- Dibujos grandes: separar cada escena en su archivo para que se descargue por partes.
- Audios en mp3 mono: música 96 kbps, voz 48 kbps. Una canción de 1 minuto ≈ 700 KB.
- Probar en el celular con `npm run dev -- --host` (misma red wifi) antes de abrir el PR.

## 7. Checklist del PR de cada sentimiento

- [ ] `npm run build` y `npm run lint` sin errores.
- [ ] Cuento, canción y actividad funcionan de principio a fin en un celular (vertical).
- [ ] Se gana la estrella al terminar cada parte (se ve en el inicio).
- [ ] Música y efectos suenan; el narrador se oye y los subtítulos se resaltan.
- [ ] Solo se tocaron archivos de la carpeta del sentimiento (sección 1).

## Después de los cinco

- Pantalla de "álbum de estrellas" cuando se completan los 15.
- Revisión general de textos y voz con niños reales (velocidad de lectura, tamaño de letra).
- Opcional: modo sin conexión (PWA) para usar sin internet.
