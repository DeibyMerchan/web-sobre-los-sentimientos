"""Biblioteca de voz del proyecto: Piper (voz de mujer en español) con duraciones por fonema.

Piper no entrega cuánto dura cada sonido, pero el modelo sí lo calcula por dentro (`w_ceil`).
Aquí se expone ese dato como una salida más del modelo (en memoria, el archivo no se modifica).
Con eso se sabe en qué instante suena cada sílaba, y de ahí sale tanto la narración
como la voz cantada (ver cantar.py).
"""

from __future__ import annotations

import re
import warnings
from dataclasses import dataclass
from pathlib import Path

import numpy as np

warnings.filterwarnings("ignore")

RAIZ = Path(__file__).resolve().parents[2]
MODELOS = RAIZ / "tools/voz/modelos"
MODELO_POR_DEFECTO = "es_MX-claude-high.onnx"
HOP = 256  # muestras por cuadro de duración del modelo

VOCALES = set("aeiouɛɔ")
DESLIZANTES = set("jwɪʊ")
SORDAS = set("ptkfsxθʃhc") | {"tʃ", "t͡ʃ"}  # consonantes sin voz (sin tono al cantar)
# grupos de consonantes que empiezan sílaba juntos (pl, tr, gr…)
ONSET_VALIDOS = {a + b for a in "pbkɡfβɣ" for b in "lɾ"} | {"tɾ", "dɾ", "ðɾ"}


@dataclass
class Fonema:
    simbolo: str
    palabra: int
    a: int = 0  # muestra de inicio en el audio
    b: int = 0  # muestra de fin
    acento: bool = False

    @property
    def vocal(self) -> bool:
        return self.simbolo[0] in VOCALES

    @property
    def deslizante(self) -> bool:
        return self.simbolo in DESLIZANTES

    @property
    def sonoro(self) -> bool:
        return self.simbolo[0] not in SORDAS and not all(c in SORDAS for c in self.simbolo)


@dataclass
class Silaba:
    palabra: int
    ataque: list[Fonema]
    nucleo: list[Fonema]
    coda: list[Fonema]
    acento: bool = False
    fin_de_palabra: bool = False


class Voz:
    def __init__(self, modelo: str | Path | None = None):
        import onnx
        import onnxruntime as ort
        from onnx import TensorProto, helper
        from piper import PiperVoice

        ruta = Path(modelo) if modelo else MODELOS / MODELO_POR_DEFECTO
        if not ruta.exists():
            raise SystemExit(f"No hay voz en {ruta}. Ejecuta `npm run voz:descargar` primero.")
        self.piper = PiperVoice.load(str(ruta))
        m = onnx.load(str(ruta))
        m.graph.output.append(helper.make_tensor_value_info("w_ceil", TensorProto.FLOAT, None))
        self.sesion = ort.InferenceSession(m.SerializeToString(), providers=["CPUExecutionProvider"])
        c = self.piper.config
        self.sr = c.sample_rate
        self.escalas = (c.noise_scale, c.length_scale, c.noise_w_scale)
        self.mapa = c.phoneme_id_map

    # ---------- texto -> fonemas por palabra ----------
    def palabras(self, texto: str) -> list[list[str]]:
        """Fonemas de cada palabra (se quitan signos de puntuación). Las que quedan vacías se omiten."""
        out = []
        for crudo in texto.split():
            limpia = re.sub(r"[¡!¿?,.;:…\"“”()«»]", "", crudo)
            if not limpia:
                out.append([])
                continue
            fon = [p for s in self.piper.phonemize(limpia) for p in s]
            out.append([p for p in fon if p in self.mapa and p not in ".,;:!?¡¿"])
        return out

    # ---------- síntesis con duraciones ----------
    def sintetizar(self, palabras: list[list[str]], velocidad: float = 1.0, azar: float | None = None):
        """Devuelve (audio float32, lista de Fonema con a/b en muestras)."""
        fon: list[Fonema] = []
        for i, pal in enumerate(palabras):
            if not pal:
                continue
            if fon:
                fon.append(Fonema(" ", i - 1))
            acento_pendiente = False
            for p in pal:
                if p in ("ˈ", "ˌ"):
                    acento_pendiente = acento_pendiente or p == "ˈ"
                    continue
                fon.append(Fonema(p, i, acento=acento_pendiente and (p[0] in VOCALES)))
                if p[0] in VOCALES:
                    acento_pendiente = False
        ids = [1, 0]
        for f in fon:
            ids += list(self.mapa[f.simbolo]) + [0]
        ids.append(2)
        ruido, largo, ruido_w = self.escalas
        if azar is not None:
            ruido = azar
        audio, wc = self.sesion.run(
            None,
            {
                "input": np.array([ids], dtype=np.int64),
                "input_lengths": np.array([len(ids)], dtype=np.int64),
                "scales": np.array([ruido, largo * velocidad, ruido_w], dtype=np.float32),
            },
        )
        audio = audio.reshape(-1).astype(np.float32)
        d = wc.reshape(-1) * HOP
        # asigna a cada fonema su duración + la del hueco que le sigue
        pos = int(d[0] + d[1])  # silencio inicial: se suma al primer fonema
        k = 2
        for j, f in enumerate(fon):
            n = len(self.mapa[f.simbolo])
            dur = int(d[k : k + n].sum() + d[k + n])
            f.a = 0 if j == 0 else pos
            f.b = pos + dur
            pos += dur
            k += n + 1
        fon[-1].b = len(audio)
        return audio, fon

    # ---------- sílabas ----------
    @staticmethod
    def silabas(fon: list[Fonema]) -> list[Silaba]:
        """Separa en sílabas (reglas del español) y une vocales entre palabras (sinalefa)."""
        por_palabra: dict[int, list[Fonema]] = {}
        for f in fon:
            if f.simbolo != " ":
                por_palabra.setdefault(f.palabra, []).append(f)
        silabas: list[Silaba] = []
        for pal, fs in por_palabra.items():
            # grupos de vocal/deslizante contiguos = núcleos (si hay dos vocales fuertes seguidas, hiato)
            grupos: list[list[int]] = []
            for i, f in enumerate(fs):
                if f.vocal or f.deslizante:
                    if grupos and grupos[-1][-1] == i - 1 and not (f.vocal and any(fs[j].vocal and fs[j].simbolo != f.simbolo for j in grupos[-1])):
                        grupos[-1].append(i)
                    else:
                        grupos.append([i])
            if not grupos:  # palabra sin vocal (no debería pasar): una sílaba con todo
                silabas.append(Silaba(pal, [], fs, [], False, True))
                continue
            # un deslizante suelto al principio sin vocal detrás no existe en español; ya queda en su grupo
            cortes = [0]
            for g0, g1 in zip(grupos, grupos[1:]):
                cons = list(range(g0[-1] + 1, g1[0]))
                n = len(cons)
                if n == 0:
                    corte = g1[0]
                elif n == 1:
                    corte = cons[0]
                else:
                    ultimos = fs[cons[-2]].simbolo + fs[cons[-1]].simbolo
                    if n == 2:
                        corte = cons[0] if ultimos in ONSET_VALIDOS else cons[1]
                    elif n == 3:
                        corte = cons[1] if ultimos in ONSET_VALIDOS else cons[2]
                    else:
                        corte = cons[2]
                cortes.append(corte)
            cortes.append(len(fs))
            for k, g in enumerate(grupos):
                ini, fin = cortes[k], cortes[k + 1]
                nuc = [fs[i] for i in g]
                ataque = [fs[i] for i in range(ini, g[0])]
                coda = [fs[i] for i in range(g[-1] + 1, fin)]
                silabas.append(
                    Silaba(pal, ataque, nuc, coda, any(f.acento for f in nuc), k == len(grupos) - 1)
                )
        # sinalefa: palabra que termina en vocal + palabra que empieza con vocal => una sola sílaba
        unidas: list[Silaba] = []
        for s in silabas:
            if unidas:
                a = unidas[-1]
                if a.fin_de_palabra and not a.coda and s.palabra != a.palabra and not s.ataque:
                    a.nucleo = a.nucleo + s.nucleo
                    a.coda = s.coda
                    a.acento = a.acento or s.acento
                    a.fin_de_palabra = s.fin_de_palabra
                    a.palabra = s.palabra
                    continue
            unidas.append(s)
        return unidas
