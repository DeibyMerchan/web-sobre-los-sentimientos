# Voz del narrador (opcional)

La web narra con **la voz en español del propio celular** (Web Speech API), así que funciona sin archivos de audio.
Si se quiere una voz igual en todos los dispositivos, hay dos caminos y ambos usan la misma convención de nombres:

```
public/audio/<sentimiento>/voz/<id-de-línea>.mp3
```

donde los ids son las claves de `src/feelings/<sentimiento>/narracion.json`. En el cuento se activa con
`lineas('<sentimiento>', textos, true)` (ver `src/core/audio/narrator.ts`). Si falta un mp3, se usa la voz del celular.

## A) Grabar la voz a mano
Grabar cada línea (celular o micrófono), exportar a mp3 mono y guardarla con el nombre de su id.

## B) Generarla con Piper (voz neuronal, sin internet al usarla)
1. Descargar una voz de Piper en español (archivo `.onnx` + `.onnx.json`) y ponerla en `tools/voz/modelos/`.
   Catálogo: https://huggingface.co/rhasspy/piper-voices/tree/main/es (p. ej. `es_MX`).
2. Ejecutar:
   ```bash
   npm run voz -- alegria
   npm run voz -- alegria --solo e1-a e1-b   # solo algunas líneas
   npm run voz -- alegria --velocidad 1.1    # más lento
   ```
La primera vez crea un entorno de Python **dentro del proyecto** (`tools/voz/.venv`) e instala `piper-tts` ahí.
Las voces y el entorno están en `.gitignore`; los mp3 generados sí se suben al repositorio.
