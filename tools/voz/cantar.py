"""Hace que la voz de mujer CANTE la canción de un sentimiento.

Pasos (todo dentro del proyecto):
  1. `npm run audio` deja, por canción, la melodía (tools/voz/canciones/<id>.json) y la pista
     instrumental (tools/voz/canciones/<id>.wav).
  2. Por cada verso de src/feelings/<id>/letra.json, Piper dice la letra y, con las duraciones
     de cada sílaba, se reparte la letra sobre las notas: cada sílaba se alarga hasta su nota y
     se le pone el tono de esa nota (vocoder WORLD, mantiene el timbre de la voz).
  3. Se mezcla con el instrumental y se escribe public/audio/<id>/cancion.mp3.
  4. Se guarda en letra.json el instante de cada palabra, para que la letra se ilumine justo
     cuando suena.

Uso:  npm run cantar -- alegria          (o varios: alegria tristeza)
"""

from __future__ import annotations

import json
import os
import math
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np
import pyworld as pw

from voz_lib import RAIZ, Silaba, Voz

PERIODO = 5.0  # ms por cuadro de WORLD
OCT_OBJETIVO = 330.0  # tono central al que se lleva la melodía (Hz)

NOTAS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(nota: str) -> float:
    base = NOTAS[nota[0]]
    resto = nota[1:]
    if resto.startswith("#"):
        base += 1
        resto = resto[1:]
    elif resto.startswith("b"):
        base -= 1
        resto = resto[1:]
    midi = 12 * (int(resto) + 1) + base
    return 440.0 * 2 ** ((midi - 69) / 12)


def ffmpeg() -> str:
    ruta = RAIZ / "node_modules/ffmpeg-static/ffmpeg"
    if not ruta.exists():
        sys.exit("Falta ffmpeg-static: ejecuta `npm install` primero.")
    return str(ruta)


def leer_wav(ruta: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(ruta), "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        crudo = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() > 1:
            crudo = crudo.reshape(-1, w.getnchannels()).mean(axis=1)
    return crudo, sr


def escribir_wav(ruta: Path, x: np.ndarray, sr: int) -> None:
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


# ---------------------------------------------------------------- reparto de sílabas en notas
def repartir(silabas: list[Silaba], notas: list[dict]) -> list[list[tuple[float, float, float]]]:
    """Para cada sílaba, lista de trozos (hz, inicio, fin). Más sílabas que notas => se comparte
    una nota; más notas que sílabas => una sílaba se alarga cantando varias notas."""
    S, N = len(silabas), len(notas)
    if N == 0:
        return [[] for _ in silabas]
    if S <= N:
        cuenta = [1] * S
        peso = [(3.0 if s.acento else 1.0) + (1.0 if s.fin_de_palabra else 0) for s in silabas]
        peso[-1] += 3.0
        for _ in range(N - S):
            i = max(range(S), key=lambda k: peso[k] / cuenta[k])
            cuenta[i] += 1
        out, k = [], 0
        for c in cuenta:
            out.append([(n["hz"], n["a"], n["b"]) for n in notas[k : k + c]])
            k += c
        return out
    # más sílabas que notas: cada nota recibe 1 o más sílabas (consecutivas)
    cuenta = [1] * N
    for _ in range(S - N):
        i = max(range(N), key=lambda k: (notas[k]["b"] - notas[k]["a"]) / cuenta[k])
        cuenta[i] += 1
    out = []
    k = 0
    for n, c in zip(notas, cuenta):
        d = (n["b"] - n["a"]) / c
        for j in range(c):
            out.append([(n["hz"], n["a"] + j * d, n["a"] + (j + 1) * d)])
        k += c
    return out


# ---------------------------------------------------------------- verso cantado
def cantar_verso(voz: Voz, texto: str, notas: list[dict], t_verso: float):
    """Devuelve (origen_en_s, audio_float, palabras_inicio_abs[], fin_abs)."""
    pal = voz.palabras(texto)
    audio, fon = voz.sintetizar(pal, velocidad=1.08)
    sil = voz.silabas(fon)
    reparto = repartir(sil, notas)

    x = audio.astype(np.float64)
    f0, t = pw.harvest(x, voz.sr, f0_floor=70, f0_ceil=600, frame_period=PERIODO)
    f0 = pw.stonemask(x, f0, t, voz.sr)
    sp = pw.cheaptrick(x, f0, t, voz.sr)
    ap = pw.d4c(x, f0, t, voz.sr)
    nf = len(f0)
    m_sec = voz.sr * PERIODO / 1000  # muestras por cuadro

    def cuadro(m: float) -> float:
        return min(max(m / m_sec, 0), nf - 1)

    # cuadro de silencio (el más callado) para los huecos
    energia = sp.sum(axis=1)
    sil_idx = int(np.argmin(energia))

    # tiempos de cada sílaba (en segundos absolutos de la canción)
    n_sil = len(sil)
    ini = [r[0][1] for r in reparto]
    fin = [r[-1][2] for r in reparto]

    def dur(fs):  # duración natural en s
        return sum(f.b - f.a for f in fs) / voz.sr if fs else 0.0

    on_len = [min(dur(s.ataque), 0.13) for s in sil]
    co_len = [min(dur(s.coda), 0.13) for s in sil]

    t_ini = min(ini) - 0.3
    t_fin = max(fin) + 0.5
    origen = max(0.0, t_ini)
    total = int((t_fin - origen) / (PERIODO / 1000)) + 4
    mapa = np.full(total, -1.0)  # cuadro fuente por cuadro de salida (-1 = silencio)
    f0_out = np.zeros(total)
    tono_nucleo = np.zeros(total)  # 0 = fuera de núcleo

    def a_cuadro_salida(seg: float) -> int:
        return int(round((seg - origen) / (PERIODO / 1000)))

    def poner_tramo(fs, desde: float, hasta: float, tono: float):
        """Estira/comprime los fonemas fs (consecutivos) en el intervalo [desde, hasta] s."""
        if not fs or hasta <= desde:
            return
        a0, b0 = a_cuadro_salida(desde), a_cuadro_salida(hasta)
        n = max(1, b0 - a0)
        s0, s1 = cuadro(fs[0].a), cuadro(fs[-1].b)
        for i in range(n):
            o = a0 + i
            if 0 <= o < total:
                mapa[o] = s0 + (s1 - s0) * (i + 0.5) / n
        # tono: solo en fonemas con voz, repartido por su parte del tramo
        tot = max(1, fs[-1].b - fs[0].a)
        for f in fs:
            if not f.sonoro:
                continue
            fa = a0 + int(n * (f.a - fs[0].a) / tot)
            fb = a0 + int(n * (f.b - fs[0].a) / tot)
            for o in range(max(0, fa), min(total, max(fb, fa + 1))):
                f0_out[o] = tono

    def poner_nucleo(fs, desde: float, hasta: float):
        """Mantiene la vocal: el principio y el final suenan naturales y el centro se sostiene."""
        a0, b0 = a_cuadro_salida(desde), a_cuadro_salida(hasta)
        n = max(2, b0 - a0)
        s0, s1 = cuadro(fs[0].a), cuadro(fs[-1].b)
        ns = max(1.0, s1 - s0)
        if n <= ns * 1.35:
            fuente = s0 + (s1 - s0) * (np.arange(n) + 0.5) / n
        else:
            cab = int(ns * 0.32)
            cola = int(ns * 0.28)
            cab, cola = min(cab, n // 3), min(cola, n // 3)
            c0, c1 = s0 + ns * 0.38, s0 + ns * 0.62
            medio = n - cab - cola
            ph = np.arange(medio) * (PERIODO / 1000) / 0.9
            tri = np.abs(((ph + 0.5) % 2) - 1)  # onda triangular suave
            fuente = np.concatenate(
                [
                    s0 + np.arange(cab) * (ns * 0.32 / max(cab, 1)),
                    c0 + (c1 - c0) * tri,
                    s1 - ns * 0.28 + np.arange(cola) * (ns * 0.28 / max(cola, 1)),
                ]
            )
        for i in range(n):
            o = a0 + i
            if 0 <= o < total:
                mapa[o] = fuente[min(i, len(fuente) - 1)]

    # --- colocar cada sílaba
    inicio_palabra: dict[int, float] = {}
    for i, s in enumerate(sil):
        ts, te = ini[i], fin[i]
        sig_on = on_len[i + 1] if i + 1 < n_sil else 0.0
        hueco = (ini[i + 1] - te) if i + 1 < n_sil else 99.0
        if i + 1 < n_sil:
            necesita = max(0.0, co_len[i] + sig_on - hueco)
            nb = te - 0.02 - necesita
        else:
            nb = te - 0.05 - co_len[i]
        nb = max(nb, ts + 0.07)
        poner_nucleo(s.nucleo, ts, nb)
        # tono del núcleo (con melisma: un trozo por nota)
        trozos = reparto[i]
        for k, (h, a, b) in enumerate(trozos):
            ia = a_cuadro_salida(a if k else ts)
            ib = a_cuadro_salida(b if k + 1 < len(trozos) else nb)
            for o in range(max(0, ia), min(total, ib)):
                tono_nucleo[o] = h
                if mapa[o] >= 0:
                    f0_out[o] = h
        # ataque y coda (consonantes con voz toman el tono de la vocal vecina)
        if s.ataque:
            poner_tramo(s.ataque, ts - on_len[i], ts, trozos[0][0])
        if s.coda:
            poner_tramo(s.coda, nb, nb + co_len[i], trozos[-1][0])
        p = s.palabra if False else s.nucleo[0].palabra
        inicio_palabra.setdefault(p, ts - on_len[i])

    # --- construir parámetros WORLD
    idx = np.where(mapa >= 0, mapa, sil_idx)
    lo = np.floor(idx).astype(int)
    hi = np.minimum(lo + 1, nf - 1)
    fr = (idx - lo)[:, None]
    ls = np.log(sp + 1e-12)
    sp_o = np.exp(ls[lo] * (1 - fr) + ls[hi] * fr)
    ap_o = ap[lo] * (1 - fr) + ap[hi] * fr
    silencio = mapa < 0
    sp_o[silencio] *= 1e-4
    ap_o[silencio] = 1.0

    # vibrato suave en notas largas + glissando corto entre notas
    f = f0_out.copy()
    voz_on = f > 0
    # glissando: suavizado del logaritmo del tono dentro de tramos con voz
    lf = np.where(voz_on, np.log2(np.maximum(f, 1.0)), 0.0)
    k = 5
    ker = np.ones(k) / k
    suave = lf.copy()
    i = 0
    while i < total:
        if voz_on[i]:
            j = i
            while j < total and voz_on[j]:
                j += 1
            seg = lf[i:j]
            if len(seg) > k:
                pad = np.pad(seg, k // 2, mode="edge")
                suave[i:j] = np.convolve(pad, ker, mode="valid")
            i = j
        else:
            i += 1
    # vibrato: sobre tramos de nota larga
    t_local = np.arange(total) * PERIODO / 1000
    cambio = np.r_[True, np.abs(np.diff(tono_nucleo)) > 1e-6]
    inicio_nota = np.maximum.accumulate(np.where(cambio, np.arange(total), 0))
    desde = (np.arange(total) - inicio_nota) * PERIODO / 1000
    prof = np.clip((desde - 0.28) / 0.25, 0, 1) * (tono_nucleo > 0)
    vib = prof * (0.35 / 12) * np.sin(2 * math.pi * 5.6 * t_local)
    f_final = np.where(voz_on, 2 ** (suave + vib), 0.0)

    # los cuadros sin voz de la fuente pero con tono nuestro: se mantiene (aperiodicidad alta ya viene de d4c)
    y = pw.synthesize(f_final, np.ascontiguousarray(sp_o), np.ascontiguousarray(ap_o), voz.sr, PERIODO)
    palabras_t = [inicio_palabra.get(i) for i in range(len(pal))]
    return origen, y.astype(np.float32), palabras_t, max(fin)


# ---------------------------------------------------------------- canción completa
def cantar(sentimiento: str, modelo: str | None):
    carpeta = RAIZ / "tools/voz/canciones"
    meta = json.loads((carpeta / f"{sentimiento}.json").read_text("utf-8"))
    base, sr_base = leer_wav(carpeta / f"{sentimiento}.wav")
    ruta_letra = RAIZ / f"src/feelings/{sentimiento}/letra.json"
    letra = json.loads(ruta_letra.read_text("utf-8"))
    voz = Voz(modelo)

    notas = [{"n": n, "a": a, "b": b} for n, a, b in meta["notas"]]
    # lleva la melodía a un registro cómodo para una voz de mujer (cantada en octavas)
    todas = [hz(n["n"]) for n in notas]
    centro = float(np.median(todas))
    octava = round(math.log2(OCT_OBJETIVO / centro))
    for n in notas:
        n["hz"] = hz(n["n"]) * 2.0**octava
    print(f"  melodía: {len(notas)} notas, octava {octava:+d} (centro {centro * 2.0**octava:.0f} Hz)")

    pista = np.zeros(int((len(base) / sr_base + 1) * voz.sr), dtype=np.float32)
    for i, v in enumerate(letra):
        ini = v["t"] - 0.05
        fin = letra[i + 1]["t"] - 0.05 if i + 1 < len(letra) else 1e9
        del_verso = [n for n in notas if ini <= n["a"] < fin]
        if not del_verso:
            print("  ⚠ sin notas para:", v["texto"])
            continue
        origen, y, tp, fin_v = cantar_verso(voz, v["texto"], del_verso, v["t"])
        a = int(origen * voz.sr)
        b = min(len(pista), a + len(y))
        pista[a:b] += y[: b - a]
        # tiempos de palabra relativos al inicio del verso (la letra los usa para iluminarse)
        rel, ultimo = [], 0.0
        for x in tp:
            ultimo = max(ultimo, (x if x is not None else v["t"] + ultimo) - v["t"]) if x is not None else ultimo
            rel.append(round(max(0.0, ultimo), 2))
        v["p"] = rel
        v["f"] = round(fin_v - v["t"], 2)
        print(f"  ✔ {v['texto']}")
    ruta_letra.write_text(json.dumps(letra, ensure_ascii=False, indent=2) + "\n", "utf-8")

    # normaliza la voz y mezcla con el instrumental
    pico = float(np.max(np.abs(pista))) or 1.0
    pista *= 0.9 / pico
    with tempfile.TemporaryDirectory() as tmp:
        voz_wav = Path(tmp) / "voz.wav"
        escribir_wav(voz_wav, pista, voz.sr)
        if os.environ.get('VOZ_DEBUG'):
            escribir_wav(Path(os.environ['VOZ_DEBUG']) / f'{sentimiento}-voz.wav', pista, voz.sr)
        salida = RAIZ / f"public/audio/{sentimiento}/cancion.mp3"
        filtro = (
            "[1:a]highpass=f=120,acompressor=threshold=0.08:ratio=3.5:attack=5:release=80:makeup=2,"
            "aecho=0.7:0.5:55|110:0.2|0.1,volume=1.8[v];"
            "[0:a]volume=0.34[m];"  # la voz va ~8 dB por encima de la música
            "[m][v]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9"
        )
        subprocess.run(
            [ffmpeg(), "-y", "-loglevel", "error", "-i", str(carpeta / f"{sentimiento}.wav"), "-i", str(voz_wav),
             "-filter_complex", filtro, "-ac", "1", "-b:a", "80k", str(salida)],
            check=True,
        )
    print("✔", salida.relative_to(RAIZ))


if __name__ == "__main__":
    import argparse

    p = argparse.ArgumentParser()
    p.add_argument("sentimientos", nargs="+")
    p.add_argument("--modelo")
    a = p.parse_args()
    for s in a.sentimientos:
        print("♪", s)
        cantar(s, a.modelo)
