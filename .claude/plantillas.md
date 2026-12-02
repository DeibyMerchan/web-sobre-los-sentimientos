# Plantillas (`src/templates/`, tipos en `types.ts` de cada una)

## Cuento — `Story`
`Portada`, `escenas[]`, `final`, `musica?`, `precargar?`. Cada escena: `narracion` (líneas con subtítulo resaltado), `Escena`, `esperaInteraccion` + `pista`, `sfxEntrada`.
`Escena` recibe `{ linea, narrando, completar, completada, decir, sfx }`. Dibujar en `<svg viewBox="0 0 400 600">` (2:3). Elementos táctiles: `<Tocable x y efecto="salto|giro|brillo|temblor" invitar onToque>`.
Piezas listas (`components/scenery/Elementos.tsx`): Nube, SolDibujo, Luna, Arcoiris, Arbol, Columpio, Tobogan, Cerca, Flor, Pelota, Crayon, Garabato, Pasto. Personajes en `components/characters/Personajes.tsx` con `expresion="feliz|triste|asustado|enojado|tranquilo|sorprendido"`.
Máx. ~20 palabras por línea, 1–3 líneas por escena.

## Canción — `Song`
`audio`, `bpm`, `letra: [{ t, texto }]` (karaoke), `Bailarin?`, `youtube?: { id, titulo }` (solo se carga si el niño lo toca). La música de fondo se pausa sola.

## Actividad — `Activity`
`instruccion` (se narra al entrar), `Juego`, `felicitacion`. `Juego` recibe `{ terminar, decir, sfx, ronda }`; `terminar()` da confeti y estrella. Plantillas: `Elegir` (rondas de respuesta correcta) y `Emparejar` (arrastrar). También se pueden hacer juegos propios (semáforo, respirar, encender luces, etc.).
