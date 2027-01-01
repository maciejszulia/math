#!/usr/bin/env python3
"""Copy a few word vectors out of the Whisper medium model into data/word_vectors.npz.

Usage: extract_word_vectors.py <folder with model.bin and vocabulary.txt>
Model: https://huggingface.co/Systran/faster-whisper-medium (MIT), a CTranslate2 conversion of openai/whisper-medium.
Each word is one token of the model. The mean of all text tokens is subtracted, so the vectors share no common offset.
"""
import struct
import sys
from pathlib import Path

import numpy as np

WORDS = {
    "animals": {"dog": "pies", "cat": "kot", "horse": "koń", "cow": "krowa", "bird": "ptak", "fish": "ryba"},
    "colours": {"red": "czerwony", "green": "zielony", "blue": "niebieski", "yellow": "żółty", "white": "biały",
                "black": "czarny"},
    "numbers": {"two": "dwa", "three": "trzy", "four": "cztery", "five": "pięć", "six": "sześć", "seven": "siedem"},
    "cities": {"Paris": "Paryż", "London": "Londyn", "Rome": "Rzym", "Berlin": "Berlin", "Tokyo": "Tokio",
               "Moscow": "Moskwa"},
    "family": {"mother": "matka", "father": "ojciec", "brother": "brat", "sister": "siostra", "son": "syn",
               "daughter": "córka"},
    "days": {"Monday": "poniedziałek", "Tuesday": "wtorek", "Wednesday": "środa", "Thursday": "czwartek",
             "Friday": "piątek", "Sunday": "niedziela"},
}
TEXT_TOKENS = 50257  # tokens above this index are languages, timestamps and other marks


def read_embedding(model):
    """The token table of a CTranslate2 model file, without loading the other 1.4 GB."""
    with open(model, "rb") as file:
        read = lambda form: struct.unpack(f"<{form}", file.read(struct.calcsize(f"<{form}")))
        name = lambda: file.read(read("H")[0])[:-1].decode()
        read("I"), name(), read("I")
        for _ in range(read("I")[0]):
            variable = name()
            shape = read("I" * read("B")[0])
            kind, size = read("B")[0], read("I")[0]
            if variable == "decoder/embeddings/weight":
                assert kind == 4, "expected 16-bit floats"
                return np.frombuffer(file.read(size), np.float16).reshape(shape).astype(np.float32)
            file.seek(size, 1)
    raise ValueError("the model has no decoder/embeddings/weight")


def main(folder):
    table = read_embedding(Path(folder) / "model.bin")
    index = {token: i for i, token in enumerate((Path(folder) / "vocabulary.txt").read_text("utf-8").split("\n"))}
    mean = table[:TEXT_TOKENS].mean(0)
    rows = [(group, en, pl) for group, words in WORDS.items() for en, pl in words.items()]
    vectors = np.stack([table[index[f"\u0120{en}"]] - mean for _, en, _ in rows])
    out = Path(__file__).resolve().parent.parent / "data" / "word_vectors.npz"
    np.savez_compressed(out, vectors=vectors.astype(np.float16), group=[r[0] for r in rows], en=[r[1] for r in rows],
                        pl=[r[2] for r in rows])
    print(out, vectors.shape, f"{out.stat().st_size / 1024:.0f} kB")


if __name__ == "__main__":
    main(sys.argv[1])
