# Voz de mujer: narración y canciones cantadas

Toda la web usa **una sola voz de mujer cálida** (Piper, español de México, `es_MX-claude-high`), generada
de antemano en mp3: suena igual en todos los celulares y no depende de las voces del dispositivo.
(Si falta algún mp3, el narrador cae a la voz del dispositivo, prefiriendo una femenina.)

## Preparar (una vez)
```bash
npm install
npm run voz:descargar     # baja la voz a tools/voz/modelos/ (≈65 MB, ignorada por git)
```
La primera vez crea un entorno de Python **dentro del proyecto** (`tools/voz/.venv`, ignorado por git).

## Narración (cuentos y actividades)
```bash
npm run voz -- todos                  # todos los sentimientos
npm run voz -- alegria --solo e1-a    # solo algunas líneas
npm run voz -- alegria --velocidad 1.15
```
Lee `src/feelings/<id>/narracion.json` y crea `public/audio/<id>/voz/<id-línea>.mp3`.

## Frases sueltas (menú, saludos, juegos)
```bash
npm run voz:frases
```
Genera la voz de todas las frases de la web que no están en `narracion.json` (`public/audio/voz/`) y el índice `src/core/audio/voces.json`. Para frases nuevas o con partes variables, agrégalas a `tools/voz/frases-extra.json` y vuelve a ejecutarlo.

## Canciones cantadas
```bash
npm run audio                                   # música + melodía (tools/voz/canciones/<id>.json y .wav)
npm run cantar -- alegria tristeza calma miedo enojo
```
Por cada verso de `src/feelings/<id>/letra.json`, Piper dice la letra y se reparte sobre las notas de la melodía
(cada sílaba se alarga hasta su nota y toma su tono; vocoder WORLD, conserva el timbre de la voz). Se mezcla con el
instrumental y reemplaza `public/audio/<id>/cancion.mp3`. También escribe en `letra.json` el instante de cada palabra
(`p`) para que la letra se ilumine justo cuando suena. **Si vuelves a ejecutar `npm run audio`, repite `npm run cantar`.**

No es una voz de estudio: es voz hablada puesta a cantar sobre la melodía. Para una voz cantada real haría falta un
motor de canto (de pago) o una grabación.
