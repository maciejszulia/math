"""The 36 real word vectors shared by the cards vector, dot_product, attention and softmax."""
from pathlib import Path

import numpy as np

_DATA = np.load(Path(__file__).resolve().parents[2] / "data" / "word_vectors.npz")
VECTORS = _DATA["vectors"].astype(float)  # (36, 1024)
EN, PL, GROUP = (list(map(str, _DATA[key])) for key in ("en", "pl", "group"))


def vector(word):
    """The 1024 numbers of an English word."""
    return VECTORS[EN.index(word)]


def name(word, lang):
    """The word as shown to the reader."""
    return word if lang == "en" else PL[EN.index(word)]


def cosine(a, b):
    a, b = vector(a), vector(b)
    return float(a @ b / np.linalg.norm(a) / np.linalg.norm(b))
