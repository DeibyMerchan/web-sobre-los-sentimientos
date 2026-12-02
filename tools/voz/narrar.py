"""Genera los mp3 de narración de un sentimiento con Piper (voz neuronal offline).

Todo queda dentro del proyecto: el entorno virtual en tools/voz/.venv y las voces en
tools/voz/modelos/ (ambos ignorados por git). Ver tools/voz/README.md.

Uso:
  npm run voz -- alegria                    # usa la voz por defecto
  npm run voz -- alegria --modelo ruta.onnx # otra voz
  npm run voz -- alegria --solo e1-a e1-b   # solo algunas líneas

Lee   src/feelings/<id>/narracion.json   ({"id-linea": "texto"})
Crea  public/audio/<id>/voz/<id-linea>.mp3
"""

import argparse
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
MODELOS = RAIZ / "tools/voz/modelos"


def ffmpeg() -> str:
    ruta = RAIZ / "node_modules/ffmpeg-static/ffmpeg"
    if not ruta.exists():
        sys.exit("Falta ffmpeg-static: ejecuta `npm install` primero.")
    return str(ruta)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("sentimiento")
    p.add_argument("--modelo", help="ruta a un .onnx de Piper (con su .onnx.json al lado)")
    p.add_argument("--solo", nargs="*", help="ids de líneas a generar")
    p.add_argument("--velocidad", type=float, default=1.0, help="<1 más rápido, >1 más lento")
    a = p.parse_args()

    from piper import PiperVoice, SynthesisConfig  # import tardío: solo si hay venv

    modelo = Path(a.modelo) if a.modelo else next(iter(sorted(MODELOS.glob("*.onnx"))), None)
    if not modelo or not modelo.exists():
        sys.exit(f"No hay voz. Descarga un modelo .onnx (+ .onnx.json) de Piper en {MODELOS}")

    textos = json.loads((RAIZ / f"src/feelings/{a.sentimiento}/narracion.json").read_text("utf-8"))
    salida = RAIZ / f"public/audio/{a.sentimiento}/voz"
    salida.mkdir(parents=True, exist_ok=True)

    voz = PiperVoice.load(str(modelo))
    cfg = SynthesisConfig(length_scale=a.velocidad)
    for clave, texto in textos.items():
        if a.solo and clave not in a.solo:
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            with wave.open(tmp.name, "wb") as w:
                voz.synthesize_wav(texto, w, syn_config=cfg)
            destino = salida / f"{clave}.mp3"
            subprocess.run(
                [ffmpeg(), "-y", "-loglevel", "error", "-i", tmp.name, "-af", "apad=pad_dur=0.25", "-ac", "1", "-b:a", "48k", str(destino)],
                check=True,
            )
        print("✔", destino.relative_to(RAIZ))


if __name__ == "__main__":
    main()
