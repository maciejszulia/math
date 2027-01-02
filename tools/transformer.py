#!/usr/bin/env python3
"""Train the tiny transformer of the card cards/transformer/transformer.py and save it to data/transformer.npz.

Six identical blocks, x <- LayerNorm(x + Sublayer(x)), two attention heads, sinusoidal positions and a causal mask,
as in https://arxiv.org/abs/1706.03762, only small. The training set is every sentence of a toy grammar with its
probability, so the run is full batch and deterministic. Numpy only; the gradients are written out by hand.
"""
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[1] / "data" / "transformer.npz"
VOCAB = "<s> mały duży czarny pies kot mysz goni je pije kota ptaka piłkę kość ser rybę mleko wodę".split()
NEXT = {  # (subject, verb): {object: probability}
    ("pies", "goni"): {"kota": 0.7, "piłkę": 0.3},
    ("kot", "goni"): {"mysz": 0.8, "ptaka": 0.2},
    ("pies", "je"): {"kość": 0.9, "ser": 0.1},
    ("kot", "je"): {"rybę": 0.8, "ser": 0.2},
    ("mysz", "je"): {"ser": 1.0},
    ("pies", "pije"): {"wodę": 1.0},
    ("kot", "pije"): {"mleko": 0.8, "wodę": 0.2},
    ("mysz", "pije"): {"wodę": 1.0},
}
D, HEADS, HIDDEN, BLOCKS, LENGTH = 16, 2, 32, 6, 5


def sentences():
    """Token ids, targets and weights: <s> [adjective] subject verb object."""
    inputs, targets, weights = [], [], []
    for adjective in ("", "mały", "duży", "czarny"):
        for (subject, verb), objects in NEXT.items():
            for thing, chance in objects.items():
                words = [w for w in ("<s>", adjective, subject, verb) if w] + [thing]
                ids = [VOCAB.index(w) for w in words]
                pad = LENGTH - (len(ids) - 1)
                inputs.append(ids[:-1] + [0] * pad)
                targets.append(ids[1:] + [0] * pad)
                weights.append([chance] * (len(ids) - 1) + [0] * pad)
    weights = np.array(weights)
    return np.array(inputs), np.array(targets), weights / weights.sum()


def positions():
    angle = np.arange(LENGTH)[:, None] / 10000.0 ** (np.arange(0, D, 2) / D)
    table = np.empty((LENGTH, D))
    table[:, 0::2], table[:, 1::2] = np.sin(angle), np.cos(angle)
    return table


def initial(rng):
    p = {"embed": rng.normal(0, 0.4, (len(VOCAB), D)), "out": rng.normal(0, 0.2, (D, len(VOCAB)))}
    for b in range(BLOCKS):
        for name, shape in (("q", (D, D)), ("k", (D, D)), ("v", (D, D)), ("o", (D, D)), ("up", (D, HIDDEN)),
                            ("down", (HIDDEN, D))):
            p[f"{name}{b}"] = rng.normal(0, 1 / np.sqrt(shape[0]), shape)
        p[f"b_up{b}"], p[f"b_down{b}"] = np.zeros(HIDDEN), np.zeros(D)
        for n in (1, 2):
            p[f"gain{n}{b}"], p[f"bias{n}{b}"] = np.ones(D), np.zeros(D)
    return p


def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def norm(x, gain, bias):
    centred = x - x.mean(-1, keepdims=True)
    size = np.sqrt((centred ** 2).mean(-1, keepdims=True) + 1e-5)
    unit = centred / size

    def back(g, grads, gain_name, bias_name):
        grads[gain_name] = (g * unit).sum((0, 1))
        grads[bias_name] = g.sum((0, 1))
        h = g * gain
        h = h - (h * unit).mean(-1, keepdims=True) * unit
        return (h - h.mean(-1, keepdims=True)) / size

    return unit * gain + bias, back


def split(x):
    return x.reshape(*x.shape[:2], HEADS, D // HEADS).transpose(0, 2, 1, 3)


def join(x):
    return x.transpose(0, 2, 1, 3).reshape(x.shape[0], x.shape[2], D)


def gradients(p, ids, targets, weight, table):
    """Loss and its gradient for the whole training set."""
    x = p["embed"][ids] + table
    tape = []
    mask = np.triu(np.full((LENGTH, LENGTH), -1e9), 1)
    scale = np.sqrt(D // HEADS)
    for b in range(BLOCKS):
        q, k, v = (split(x @ p[f"{n}{b}"]) for n in "qkv")
        a = softmax(q @ k.transpose(0, 1, 3, 2) / scale + mask)
        c = join(a @ v)
        y, back1 = norm(x + c @ p[f"o{b}"], p[f"gain1{b}"], p[f"bias1{b}"])
        h = y @ p[f"up{b}"] + p[f"b_up{b}"]
        r = np.maximum(h, 0)
        z, back2 = norm(y + r @ p[f"down{b}"] + p[f"b_down{b}"], p[f"gain2{b}"], p[f"bias2{b}"])
        tape.append((x, q, k, v, a, c, back1, y, h, r, back2))
        x = z
    probability = softmax(x @ p["out"])
    picked = np.take_along_axis(probability, targets[..., None], 2)[..., 0]
    loss = -(weight * np.log(picked + 1e-12)).sum()

    grads = {}
    d = probability.copy()
    np.put_along_axis(d, targets[..., None], picked[..., None] - 1, 2)
    d *= weight[..., None]
    grads["out"] = x.reshape(-1, D).T @ d.reshape(-1, len(VOCAB))
    g = d @ p["out"].T
    flat = lambda a: a.reshape(-1, a.shape[-1])
    for b in reversed(range(BLOCKS)):
        x, q, k, v, a, c, back1, y, h, r, back2 = tape[b]
        s = back2(g, grads, f"gain2{b}", f"bias2{b}")
        grads[f"down{b}"], grads[f"b_down{b}"] = flat(r).T @ flat(s), s.sum((0, 1))
        dh = s @ p[f"down{b}"].T * (h > 0)
        grads[f"up{b}"], grads[f"b_up{b}"] = flat(y).T @ flat(dh), dh.sum((0, 1))
        dy = s + dh @ p[f"up{b}"].T
        s = back1(dy, grads, f"gain1{b}", f"bias1{b}")
        grads[f"o{b}"] = flat(c).T @ flat(s)
        dc = split(s @ p[f"o{b}"].T)
        dv = a.transpose(0, 1, 3, 2) @ dc
        da = dc @ v.transpose(0, 1, 3, 2)
        ds = a * (da - (da * a).sum(-1, keepdims=True)) / scale
        dq, dk = ds @ k, ds.transpose(0, 1, 3, 2) @ q
        for name, part in (("q", dq), ("k", dk), ("v", dv)):
            grads[f"{name}{b}"] = flat(x).T @ flat(join(part))
        g = s + sum(join(part) @ p[f"{name}{b}"].T for name, part in (("q", dq), ("k", dk), ("v", dv)))
    grads["embed"] = np.zeros_like(p["embed"])
    np.add.at(grads["embed"], ids, g)
    return loss, grads


def train(steps=1500, rate=0.01, seed=1):
    ids, targets, weight = sentences()
    table = positions()
    p = initial(np.random.default_rng(seed))
    m, v = ({n: np.zeros_like(a) for n, a in p.items()} for _ in range(2))
    for step in range(1, steps + 1):  # Adam, with the rate falling to zero
        loss, grads = gradients(p, ids, targets, weight, table)
        now = rate * min(1, step / 100) * (1 - step / steps)
        for n in p:
            m[n] = 0.9 * m[n] + 0.1 * grads[n]
            v[n] = 0.99 * v[n] + 0.01 * grads[n] ** 2
            p[n] = p[n] - now * (m[n] / (1 - 0.9 ** step)) / (np.sqrt(v[n] / (1 - 0.99 ** step)) + 1e-8)
        if step % 250 == 0:
            print(step, float(loss))
    return p


if __name__ == "__main__":
    weights = train()
    OUT.parent.mkdir(exist_ok=True)
    np.savez_compressed(OUT, vocab=np.array(VOCAB), **{n: a.astype(np.float32) for n, a in weights.items()})
    print("saved", OUT, OUT.stat().st_size, "bytes")
