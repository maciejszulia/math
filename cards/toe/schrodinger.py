"""Schrodinger equation: an electron as a wave hits a thin wall, part of it comes back and part gets through.

The wave is solved with the split-step Fourier method. Units: nanometres, femtoseconds, electronvolts.
A real flash memory cell is written this way (Fowler-Nordheim tunnelling):
https://arxiv.org/pdf/2001.07424
"""
import functools
from types import SimpleNamespace

import numpy as np

from cards.toe.constants import C, E, HBAR, M_E_MEV
from engine import BLUE, GRAY, INK, ORANGE, WHITE, num, span, tint

TEX = r"i\hbar\,\frac{\partial\psi}{\partial t}=\hat{H}\,\psi"
COLORS = {r"\psi": BLUE, r"\hat{H}": ORANGE}
SYMBOLS = [
    (r"\psi", BLUE, {"pl": "fala cząstki", "en": "the wave of the particle"}),
    (r"\hat{H}", ORANGE, {"pl": "energia: ruch i ściana", "en": "energy: motion and wall"}),
    (r"\hbar", INK, {"pl": "bardzo mała stała Plancka", "en": "Planck's constant, very small"}),
    ("i", INK, {"pl": "liczba urojona", "en": "the imaginary unit"}),
]
TEXT = {
    "pl": {
        "title": "Równanie Schrödingera",
        "claim": "Mała cząstka czasem przechodzi przez ścianę.",
        "hook": "Elektron przechodzi przez ścianę. Jak?",
        "see": "Zwykła piłka zawsze się odbija. Fala elektronu dzieli się: część wraca, a część przechodzi. "
               "Procenty mówią, jak często znajdziemy go po danej stronie.",
        "uses": ["pamięć flash w pendrivie", "skaningowy mikroskop tunelowy", "projektowanie układów scalonych"],
        "more": "Piłka rzucona w mur zawsze wraca, a elektron przez bardzo cienką przeszkodę czasem przechodzi. Na "
                r"przykładzie elektron ma energię $1$ eV, a ściana wymaga $1{,}3$ eV i ma $0{,}35$ nm grubości. "
                r"$\psi$ to fala cząstki: jej kwadrat mówi, gdzie można ją znaleźć. $\hat{H}$ to energia, czyli ruch i "
                r"ściana razem, $\hbar$ to bardzo mała stała Plancka, a $i$ to liczba urojona. Równanie mówi, jak "
                "fala zmienia się z chwili na chwilę, a komputer liczy to tutaj krok po kroku. Elektron nie dzieli "
                "się na pół: przy pomiarze jest cały po jednej albo po drugiej stronie, a procenty mówią, jak "
                "często. Rysunek pokazuje tylko jeden kierunek, a czas płynie na nim setki bilionów razy wolniej.",
        "task": r"Przez ścianę przechodzi $35$ ze $100$ elektronów. Daleko za nią stoi druga taka sama. Pomiń "
                r"odbicia między ścianami. Ile elektronów przejdzie przez obie?",
        "answer": r"Przez pierwszą przejdzie $35$. Z tych $35$ przez drugą przejdzie $35$ na $100$, czyli "
                  r"$35\cdot0{,}35=12{,}25$. Przez obie przejdzie około $12$ elektronów.",
    },
    "en": {
        "title": "Schrödinger equation",
        "claim": "A tiny particle sometimes goes through walls.",
        "hook": "An electron gets through a wall. How?",
        "see": "An ordinary ball always bounces back. The wave of the electron splits: part returns and part gets "
               "through. The percentages say how often we find it on each side.",
        "uses": ["flash memory in a USB stick", "the scanning tunnelling microscope", "designing microchips"],
        "more": "A ball thrown at a wall always comes back, but an electron sometimes gets through a very thin "
                r"barrier. In this example the electron has an energy of $1$ eV, the wall asks for $1.3$ eV and is "
                r"$0.35$ nm thick. $\psi$ is the wave of the particle: its square says where it can be found. "
                r"$\hat{H}$ is the energy, motion and wall together, $\hbar$ is Planck's very small constant and $i$ "
                "is the imaginary unit. The equation says how the wave changes from moment to moment, and here a "
                "computer works it out step by step. The electron does not split in two: a measurement finds all of "
                "it on one side or the other, and the percentages say how often. The picture shows only one "
                "direction, and time runs hundreds of trillions of times slower.",
        "task": r"$35$ of $100$ electrons get through a wall. A second identical wall stands far behind it. Ignore "
                r"the bounces between the walls. How many electrons get through both?",
        "answer": r"$35$ pass the first wall. Of these $35$, the second wall lets through $35$ out of $100$, that is "
                  r"$35\cdot0.35=12.25$. About $12$ electrons get through both.",
    },
}
KID = {
    "pl": ("Czy coś może przejść przez ścianę?",
           "Piłka rzucona w ścianę odbija się i wraca. Elektron to maleńka cząstka prądu. Zachowuje się czasem jak "
           "fala, a nie jak piłka. Część tej fali przechodzi przez bardzo cienką ścianę. Dlatego elektron czasem "
           "znajduje się po drugiej stronie.",
           "Pendrive zapisuje zdjęcia, bo elektrony przechodzą przez cienką warstwę."),
    "en": ("Can something go through a wall?",
           "A ball thrown at a wall bounces back. The electron is a tiny particle of electric current. Sometimes it "
           "behaves like a wave, not like a ball. Part of that wave goes through a very thin wall. So the electron "
           "is sometimes found on the other side.",
           "A USB stick saves photos because electrons pass through a thin layer."),
}
PERIODIC = False
STILL = 0.93

E0, V0, WIDTH = 1.0, 1.3, 0.35  # electron energy (eV), wall height (eV), wall thickness (nm)
SIGMA, X0 = 2.0, -8.0  # spread of |psi|^2 and start of the packet, nm
MASS = M_E_MEV * 1e6 * E / C ** 2
SPEEDUP = HBAR / MASS * 1e18 / 1e15  # hbar / m in nm^2 / fs
K0 = np.sqrt(2 * E0 * E * MASS) / HBAR * 1e-9  # 1 / nm
SPEED = SPEEDUP * K0  # nm / fs
T_END = 27.0  # fs
RUN = (0.05, 0.82)
HALF = 12.5  # nm shown on each side
LEFT, RIGHT, MID, LEVEL, SCALE = 8, 392, 200.0, 132.0, 44.0


def fall(x):
    return (x - (-HALF)) / (2 * HALF) * (RIGHT - LEFT) + LEFT


@functools.cache
def wave(frames=241, n=4096, dt=0.01):
    """psi on the shown window at evenly spaced moments, the probability left and right of the wall, and the norm."""
    x = np.linspace(-60, 60, n, endpoint=False)
    dx = x[1] - x[0]
    k = 2 * np.pi * np.fft.fftfreq(n, dx)
    potential = V0 * np.clip((WIDTH / 2 - np.abs(x)) / dx + 0.5, 0, 1)
    kick = np.exp(-0.5j * potential * E / HBAR * dt * 1e-15)
    drift = np.exp(-0.5j * SPEEDUP * k ** 2 * dt)
    psi = np.exp(-((x - X0) / (2 * SIGMA)) ** 2 + 1j * K0 * x)
    psi /= np.sqrt(np.sum(np.abs(psi) ** 2) * dx)
    shown = np.flatnonzero(np.abs(x) <= HALF)
    every = int(round(T_END / dt / (frames - 1)))
    dt_frames, out, sides = T_END / (frames - 1), [], []
    assert abs(every * dt - dt_frames) < dt / 2
    for frame in range(frames):
        density = np.abs(psi) ** 2 * dx
        out.append(psi[shown])
        sides.append((density[x < 0].sum(), density[x >= 0].sum()))
        if frame == frames - 1:
            break
        for _ in range(every):
            psi = kick * np.fft.ifft(drift * np.fft.fft(kick * psi))
    return x[shown], np.array(out), np.array(sides), float(np.sum(np.abs(psi) ** 2) * dx)


def moment(t):
    x, psi, sides, _ = wave()
    u = float(np.clip((t - RUN[0]) / (RUN[1] - RUN[0]), 0, 1))
    n = int(round(u * (len(psi) - 1)))
    return x, psi[n], sides[n], u * T_END


def ball(time):
    """An ordinary ball with too little energy: it moves at the same speed and always comes back."""
    x = X0 + SPEED * time
    face = -WIDTH / 2
    return x if x < face else 2 * face - x


def percent(sides):
    right = int(round(100 * sides[1]))
    return 100 - right, right


def scene(p, t, lang, child):
    x, psi, sides, time = moment(t)
    pl = lang == "pl"
    top = 250.0
    thick = max(fall(WIDTH / 2) - fall(-WIDTH / 2), 7.0)
    p.rect(MID - thick / 2, 76, thick, 134, ORANGE, z=5)
    p.rect(MID - thick / 2, top - 24, thick, 48, ORANGE, z=5)
    p.text(MID + 11, 281, "ściana" if pl else "wall", 21, ORANGE, ha="left", bold=True)

    p.line([LEFT, RIGHT], [top - 13] * 2, tint(GRAY, 0.5), 1.5, z=1)
    p.dot(fall(ball(time)), top, 12, tint(GRAY, 0.75), z=6, edge=GRAY, w=2)
    p.text(12, 281, "zwykła piłka" if pl else "ordinary ball", 20, GRAY, ha="left")

    dense = np.abs(psi)
    peak = (2 * np.pi * SIGMA ** 2) ** -0.25  # height of the starting envelope
    take = np.arange(0, len(x), 2)
    px = fall(x[take])
    height = SCALE * dense[take] / peak
    p.poly(np.vstack([np.column_stack([px, LEVEL + height]), np.column_stack([px, LEVEL - height])[::-1]]),
           tint(BLUE, 0.22), z=2)
    for sign in (1, -1):
        p.line(px, LEVEL + sign * height, BLUE, 1.6, 0.55, z=3)
    fine = np.arange(0, len(x))
    p.line(fall(x[fine]), LEVEL + SCALE * psi.real / peak, BLUE, 2.8, z=4)
    p.text(12, 206, ("mała cząstka: fala" if pl else "tiny particle: a wave"), 20, BLUE, ha="left", bold=True)

    # how likely is each side: one bar split in two
    back, through = percent(sides)
    split = LEFT + (RIGHT - LEFT) * sides[0] / (sides[0] + sides[1])
    p.rect(LEFT, 38, split - LEFT, 22, tint(BLUE, 0.45), z=2)
    p.rect(split, 38, RIGHT - split, 22, BLUE, z=2)
    p.line([split, split], [34, 64], WHITE, 4, z=3)
    p.line([MID, MID], [30, 68], ORANGE, 2, dash=(3, 3), z=1)
    if child:
        stay = f"wraca: {back} ze 100" if pl else f"back: {back} of 100"
        go = f"przez ścianę: {through}" if pl else f"through: {through}"
    else:
        stay = f"po lewej {back} %" if pl else f"left: {back}%"
        go = f"po prawej {through} %" if pl else f"right: {through}%"
    p.text(12, 18, stay, 21, INK, ha="left", bold=True)
    p.text(388, 18, go, 21, BLUE, ha="right", bold=True)


def draw(p, t, lang):
    scene(p, t, lang, False)


def draw_kid(p, t, lang):
    scene(p, t, lang, True)


def live(t, lang):
    back, through = percent(moment(t)[2])
    sign = " %" if lang == "pl" else "%"
    return [({"pl": "po lewej stronie ściany", "en": "left of the wall"}[lang], f"{back}{sign}", INK),
            ({"pl": "po prawej stronie ściany", "en": "right of the wall"}[lang], f"{through}{sign}", BLUE)]


def transmission(energy):
    """Share of a plane wave that gets through a rectangular barrier, from the textbook formula."""
    kappa = K0 * np.sqrt(np.abs(V0 - energy) / E0)
    wave_part = np.where(energy < V0, np.sinh(kappa * WIDTH), np.sin(kappa * WIDTH))
    return 1 / (1 + (V0 * wave_part) ** 2 / (4 * energy * np.abs(V0 - energy)))


def check():
    x, psi, sides, norm = wave()
    assert abs(norm - 1) < 1e-9 and np.allclose(sides.sum(1), 1)
    # second way: average the plane-wave formula over the momenta inside the packet
    spread = 1 / (2 * SIGMA)
    k = np.linspace(K0 - 8 * spread, K0 + 8 * spread, 40001)
    weight = np.exp(-((k - K0) / spread) ** 2 / 2)
    weight /= weight.sum()
    energy = E0 * (k / K0) ** 2
    assert abs(weight[np.abs(energy - V0) > 1e-9] @ transmission(energy[np.abs(energy - V0) > 1e-9]) - sides[-1, 1]) < 0.004
    assert weight[energy > V0].sum() < 0.005  # almost every momentum is too slow to pass over the wall
    assert percent(sides[-1]) == (65, 35) and percent(sides[0]) == (100, 0)
    assert ball(0) == X0 and max(ball(s) for s in np.linspace(0, T_END, 500)) < 0
    share = sides[-1, 1]
    assert round(100 * share * share) in (12, 13) and "35" in TEXT["pl"]["task"]
    slower = (RUN[1] - RUN[0]) * 16 / (T_END * 1e-15)
    assert 1e14 < slower < 1e15  # "hundreds of trillions of times slower"
