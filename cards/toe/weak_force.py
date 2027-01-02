"""Weak force: a hundred free neutrons; each turns into a proton, an electron and an antineutrino at a random moment.

The mean lifetime of a free neutron comes from constants.py (Particle Data Group). That the weak force takes part in
the way the Sun shines: https://home.cern/science/physics/w-boson-sunshine-and-stardust/
"""
import numpy as np

from cards.toe.constants import M_E_MEV, M_N_MEV, M_P_MEV, NEUTRON_LIFETIME
from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, WHITE, num, span, tint

HALF = NEUTRON_LIFETIME * np.log(2)  # s
RELEASED = M_N_MEV - M_P_MEV - M_E_MEV  # MeV given to the electron, the antineutrino and the recoil
COUNT = 100
HALVES = 4  # how many half-lives the picture shows
RUN = (0.07, 0.82)  # when the clock runs

TEX = r"N(t)=N_0\,2^{-t/T_{1/2}}"
COLORS = {r"N(t)": GREEN, r"T_{1/2}": PINK}
SYMBOLS = [
    (r"N(t)", GREEN, {"pl": "ile neutronów zostało po czasie t", "en": "how many neutrons are left after the time t"}),
    (r"N_0", INK, {"pl": "ile było na początku", "en": "how many there were at the start"}),
    (r"t", INK, {"pl": "czas, który minął", "en": "the time that has passed"}),
    (r"T_{1/2}", PINK, {"pl": "czas, po którym zostaje średnio połowa", "en": "the time after which half is left, on average"}),
]
MINUTES = HALF / 60
TEXT = {
    "pl": {
        "title": "Siła słaba",
        "claim": "Nikt nie wie który. Wiadomo, ile.",
        "hook": "Który neutron zmieni się następny?",
        "see": "Sto neutronów czeka. Co chwila któryś zmienia się w proton i wyrzuca elektron i antyneutrino. Krzywa "
               "mówi, ile zostanie.",
        "uses": ["zrozumienie, jak świeci Słońce", "datowanie węglem", "badania PET w szpitalu"],
        "more": "Gdy rzucisz sto monet i odłożysz orły, zostaje około połowy. Z neutronami jest podobnie: każdy "
                "swobodny neutron może w każdej chwili zmienić się w proton, elektron i antyneutrino. Robi to siła "
                r"słaba. We wzorze $N(t)=N_0\,2^{-t/T_{1/2}}$ liczba $N_0$ mówi, ile było na początku, $t$ to czas, a "
                rf"$T_{{1/2}}$ to czas połowicznego zaniku, dla neutronu około ${num(MINUTES, 0, 'pl', True)}$ minut. "
                "Nikt nie wie, który neutron zmieni się następny, ale dla wielu naraz krzywa pasuje bardzo dobrze. "
                "Rysunek losuje chwile na komputerze, więc punkty trochę skaczą wokół krzywej. Neutron w jądrze atomu "
                "może być trwały; tu neutrony są swobodne.",
        "task": r"Było $80$ swobodnych neutronów. Ile zostanie średnio po dwóch czasach połowicznego zaniku?",
        "answer": r"Po pierwszym zostaje połowa: $80\cdot\frac{1}{2}=40$. Po drugim połowa z tego: "
                  r"$40\cdot\frac{1}{2}=20$.",
    },
    "en": {
        "title": "Weak force",
        "claim": "No one knows which. We know how many.",
        "hook": "Which neutron will change next?",
        "see": "A hundred neutrons wait. Again and again one turns into a proton and throws out an electron and an "
               "antineutrino. The curve tells how many are left.",
        "uses": ["understanding how the Sun shines", "carbon dating", "PET scans in hospitals"],
        "more": "Toss a hundred coins and put the heads away: about half is left. Neutrons behave in a similar way: "
                "each free neutron can at any moment turn into a proton, an electron and an antineutrino. The weak "
                r"force does it. In $N(t)=N_0\,2^{-t/T_{1/2}}$ the number $N_0$ tells how many there were at the start, "
                rf"$t$ is the time and $T_{{1/2}}$ is the half-life, about ${num(MINUTES, 0, 'en', True)}$ minutes for "
                "the neutron. No one knows which neutron changes next, but for many of them the curve fits very well. "
                "The picture draws the moments at random, so the points jump a little around the curve. A neutron "
                "inside an atomic nucleus can be stable; these neutrons are free.",
        "task": r"There were $80$ free neutrons. How many are left on average after two half-lives?",
        "answer": r"After the first half remains: $80\cdot\frac{1}{2}=40$. After the second half of that: "
                  r"$40\cdot\frac{1}{2}=20$.",
    },
}
KID = {
    "pl": ("Który klocek zmieni się następny?",
           "Neutron to maleńki klocek materii. Sam, bez atomu, długo nie wytrzymuje. W losowej chwili zmienia się "
           "w proton. Nikt nie wie, który będzie następny.",
           "Rzuć garścią monet. Odłóż orły i rzuć resztą jeszcze raz."),
    "en": ("Which block will change next?",
           "A neutron is a tiny block of matter. Alone, outside an atom, it does not last long. At a random "
           "moment it turns into a proton. No one knows which one is next.",
           "Toss a handful of coins. Put the heads away and toss the rest again."),
}
PERIODIC = False
STILL = 0.55

DECAY = np.random.default_rng(2027).exponential(NEUTRON_LIFETIME, COUNT)  # s, the moment each neutron changes
AWAY = np.random.default_rng(5).uniform(0, 2 * np.pi, (COUNT, 2))  # where the electron and antineutrino fly
GRID = np.array([(18 + 19.4 * (i % 10), 62 + 19.4 * (9 - i // 10)) for i in range(COUNT)])
PX, PY, PW, PH = 232.0, 66.0, 154.0, 150.0  # the plot


def clock(t):
    """Seconds of the experiment at the moment t of the loop."""
    return HALVES * HALF * float(np.clip((t - RUN[0]) / (RUN[1] - RUN[0]), 0, 1))


def left(seconds):
    return int((DECAY > seconds).sum())


def to_plot(seconds, count):
    return PX + PW * np.asarray(seconds) / (HALVES * HALF), PY + PH * np.asarray(count) / COUNT


def draw(p, t, lang):
    pl = lang == "pl"
    now = clock(t)
    gone = DECAY <= now
    age = (now - DECAY) / (HALVES * HALF) * (RUN[1] - RUN[0])  # loop time since the change
    p.dots(*GRID[~gone].T, 7.4, GREEN, z=4, w=0)
    p.dots(*GRID[gone].T, 7.4, ORANGE, z=4, w=0)
    for x, y in GRID[gone]:
        p.line([x - 3.6, x + 3.6], [y, y], WHITE, 1.9, z=5)
        p.line([x, x], [y - 3.6, y + 3.6], WHITE, 1.9, z=5)
    for i in np.flatnonzero(gone & (age < 0.07)):
        u = age[i] / 0.07
        x, y = GRID[i]
        p.arc(x, y, 8 + 16 * u, 0, 2 * np.pi, PINK, 2.6 * (1 - u) + 0.4, 1 - u, z=7)
        for angle, colour, r in zip(AWAY[i], (BLUE, GRAY), (4.2, 3.2)):
            far = 8 + 62 * u
            ex, ey = x + far * np.cos(angle), y + far * np.sin(angle)
            p.line([x + 0.55 * far * np.cos(angle), ex], [y + 0.55 * far * np.sin(angle), ey], colour, 2.2,
                   0.6 * (1 - u), z=7)
            p.dots([ex], [ey], r, colour, a=1 - u ** 2, z=7.5, w=0.6)

    # the plot: how many neutrons are left
    p.line([PX, PX], [PY, PY + PH + 6], INK, 2, z=2)
    p.line([PX, PX + PW + 4], [PY, PY], INK, 2, z=2)
    for k in range(1, HALVES + 1):
        x, y = to_plot(k * HALF, COUNT / 2 ** k)
        p.line([x, x], [PY, y], PINK, 1.8, z=2, dash=(4, 3))
        p.dots([x], [y], 3.4, PINK, z=3)
        p.text(x - (6 if k == HALVES else 0), PY - 12, num(k * MINUTES, 0, lang), 18, PINK)
    p.text(PX + PW / 2, PY - 42, "minuty" if pl else "minutes", 18, PINK)
    for count in (50, 100):
        x, y = to_plot(0, count)
        p.line([PX - 4, PX], [y, y], INK, 2, z=2)
        p.text(PX - 7, y, str(count), 18, GRAY, ha="right")
    s = np.linspace(0, HALVES * HALF, 100)
    p.line(*to_plot(s, COUNT * 0.5 ** (s / HALF)), tint(GREEN, 0.4), 4.5, z=2.5)
    if now > 0:
        moments = np.concatenate([[0], np.sort(DECAY[gone]), [now]])
        counts = COUNT - np.concatenate([[0], np.arange(1, gone.sum() + 1), [gone.sum()]])
        x, y = to_plot(np.repeat(moments, 2)[1:-1], np.repeat(counts[:-1], 2))
        p.line(x, y, GREEN, 2.4, z=3)
        p.dot(*to_plot(now, left(now)), 5, GREEN, z=6)
    p.text(388, 226, str(left(now)), 44, GREEN, ha="right", bold=True)
    p.text(388, 182, "neutronów" if pl else "neutrons", 18, GREEN, ha="right")

    # legend: what is what
    for x, y, colour, r, label in ((14, 40, GREEN, 7, "neutron"), (14, 14, ORANGE, 7, "proton"),
                                   (122, 40, BLUE, 5, "elektron" if pl else "electron"),
                                   (122, 14, GRAY, 4, "antyneutrino" if pl else "antineutrino")):
        p.dots([x], [y], r, colour, w=0)
        if label == "proton":
            p.line([x - 3.6, x + 3.6], [y, y], WHITE, 1.9, z=5)
            p.line([x, x], [y - 3.6, y + 3.6], WHITE, 1.9, z=5)
        p.text(x + r + 5, y, label, 18, colour, ha="left")

    p.rect(0, 270, 400, 30, WHITE, 1, z=8)
    caption = ("sto swobodnych neutronów" if pl else "a hundred free neutrons") if t < RUN[0] + 0.03 else \
        ("który następny? nie wiadomo" if pl else "which is next? unknown") if t < 0.4 else \
        ("ale ile zostanie, wiadomo" if pl else "but how many stay is known")
    p.text(200, 282, caption, 20, INK, bold=True)


def live(t, lang):
    now = clock(t)
    return [({"pl": "zostało neutronów", "en": "neutrons left"}[lang], str(left(now)), GREEN),
            ({"pl": "minęło minut", "en": "minutes passed"}[lang], num(now / 60, 0, lang), PINK)]


def check():
    rng = np.random.default_rng(1)
    # second method: every neutron flips its own coin in each short step of time, 400 experiments
    step = HALF / 200
    alive = np.full(400, COUNT)
    for k in range(1, 2 * 200 + 1):
        alive -= rng.binomial(alive, -np.expm1(-step / NEUTRON_LIFETIME))
        if k % 200 == 0:
            half_lives = k // 200
            expected = COUNT * 0.5 ** half_lives
            assert abs(alive.mean() - expected) < 4 * np.sqrt(expected * (1 - expected / COUNT) / 400), (k, alive.mean())
    for k in range(1, HALVES + 1):  # the drawn run stays within four standard deviations of the curve
        share = 0.5 ** k
        assert abs(left(k * HALF) - COUNT * share) < 4 * np.sqrt(COUNT * share * (1 - share))
    assert left(0) == COUNT and np.isclose(HALF / 60, 10.15, atol=0.05)
    assert 0.77 < RELEASED < 0.79  # MeV: the neutron is heavy enough to do it
    assert 80 * 0.5 ** 2 == 20  # the exercise
