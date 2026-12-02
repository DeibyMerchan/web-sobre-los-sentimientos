"""Genera los mp3 de narración de un sentimiento con Piper (voz neuronal offline).

Todo queda dentro del proyecto: el entorno virtual en tools/voz/.venv y las voces en
tools/voz/modelos/ (ambos ignorados por git). Ver tools/voz/README.md.

Uso:
  npm run voz -- alegria                    # usa la voz por defecto (mujer, es_MX)
  npm run voz -- todos                      # todos los sentimientos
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
    p.add_argument("sentimiento", help="id del sentimiento o `todos`")
    p.add_argument("--modelo", help="ruta a un .onnx de Piper (con su .onnx.json al lado)")
    p.add_argument("--solo", nargs="*", help="ids de líneas a generar")
    p.add_argument("--velocidad", type=float, default=1.06, help="<1 más rápido, >1 más lento")
    a = p.parse_args()

    modelo = Path(a.modelo) if a.modelo else MODELOS / "es_MX-claude-high.onnx"
    if not modelo.exists():
        sys.exit("No hay voz: ejecuta `npm run voz:descargar` (baja la voz de mujer a tools/voz/modelos/).")

    ids = sorted(p.parent.name for p in (RAIZ / "src/feelings").glob("*/narracion.json") if not p.parent.name.startswith("_"))
    for ident in ids if a.sentimiento == "todos" else [a.sentimiento]:
        narrar(ident, modelo, a)


def narrar(ident: str, modelo: Path, a) -> None:
    from piper import PiperVoice, SynthesisConfig

    textos = json.loads((RAIZ / f"src/feelings/{ident}/narracion.json").read_text("utf-8"))
    salida = RAIZ / f"public/audio/{ident}/voz"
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
                [ffmpeg(), "-y", "-loglevel", "error", "-i", tmp.name, "-af", "highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=7,apad=pad_dur=0.25", "-ac", "1", "-b:a", "48k", str(destino)],
                check=True,
            )
        print("✔", destino.relative_to(RAIZ))


if __name__ == "__main__":
    main()
