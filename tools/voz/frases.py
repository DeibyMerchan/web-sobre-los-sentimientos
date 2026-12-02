"""Voz de mujer para TODAS las frases sueltas de la web (menú, saludos, juegos, avisos).

Busca en `src/` las frases habladas (textos entre comillas que parecen frases), suma las de
`tools/voz/frases-extra.json` y las de cada `narracion.json`, genera un mp3 por frase en
public/audio/voz/ y escribe el índice src/core/audio/voces.json (frase -> mp3).
El narrador usa ese índice, así que ninguna frase cae a la voz del celular.

Uso:  npm run voz:frases
"""

import hashlib
import json
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
MODELO = RAIZ / "tools/voz/modelos/es_MX-claude-high.onnx"


def norm(t: str) -> str:
    return re.sub(r"\s+", " ", t).strip()


def encontrar() -> set[str]:
    out: set[str] = set()
    lit = re.compile(r"'((?:[^'\\\n]|\\.)+)'|\"((?:[^\"\\\n]|\\.)+)\"|`((?:[^`\\\n$]|\\.)+)`")
    for ruta in (RAIZ / "src").rglob("*.ts*"):
        for linea in ruta.read_text("utf-8").splitlines():
            if "aria-label" in linea or linea.lstrip().startswith(("import", "//", "*")):
                continue
            for m in lit.finditer(linea):
                t = norm((m.group(1) or m.group(2) or m.group(3)).replace("\\'", "'"))
                if (
                    len(t) >= 14
                    and " " in t
                    and re.match(r"^[¡¿A-ZÁÉÍÓÚÑ]", t)
                    and re.search(r"[.!?…]$", t)
                    and not re.search(r"[{}<>=/]|\\n", t)
                ):
                    out.add(t)
    return out


def main() -> None:
    from piper import PiperVoice, SynthesisConfig

    if not MODELO.exists():
        sys.exit("No hay voz: ejecuta `npm run voz:descargar` primero.")
    frases = encontrar()
    frases |= set(map(norm, json.loads((RAIZ / "tools/voz/frases-extra.json").read_text("utf-8"))["frases"]))
    # frases que ya tienen mp3 de narración: se reutiliza ese archivo
    ya: dict[str, str] = {}
    for p in (RAIZ / "src/feelings").glob("*/narracion.json"):
        if p.parent.name.startswith("_"):
            continue
        for k, t in json.loads(p.read_text("utf-8")).items():
            ya[norm(t)] = f"/audio/{p.parent.name}/voz/{k}.mp3"
    ff = str(RAIZ / "node_modules/ffmpeg-static/ffmpeg")
    voz = PiperVoice.load(str(MODELO))
    cfg = SynthesisConfig(length_scale=1.06)
    destino = RAIZ / "public/audio/voz"
    destino.mkdir(parents=True, exist_ok=True)
    indice: dict[str, str] = {}
    for t in sorted(frases | set(ya)):
        if t in ya:
            indice[t] = ya[t]
            continue
        nombre = hashlib.sha1(t.encode()).hexdigest()[:10] + ".mp3"
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            with wave.open(tmp.name, "wb") as w:
                voz.synthesize_wav(t, w, syn_config=cfg)
            subprocess.run(
                [ff, "-y", "-loglevel", "error", "-i", tmp.name, "-af", "highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=7,apad=pad_dur=0.25", "-ac", "1", "-b:a", "48k", str(destino / nombre)],
                check=True,
            )
        indice[t] = f"/audio/voz/{nombre}"
        print("✔", t)
    (RAIZ / "src/core/audio/voces.json").write_text(json.dumps(indice, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"{len(indice)} frases con voz")


if __name__ == "__main__":
    main()
