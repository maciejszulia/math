"""Strong force: pulling a quark from an antiquark stretches a string whose pull does not fade; it breaks into two pairs.

A simplified model (the Cornell potential). String tension kappa ~ 1 GeV/fm ~ 0.2 GeV^2: Particle Data Group 2026,
review 43 "Monte Carlo Event Generators", section 43.2.1, https://pdg.lbl.gov/2026/reviews/rpp2026-rev-mc-event-gen.pdf
alpha_s(M_Z) = 0.1180 +- 0.0009: Particle Data Group 2026, review 9 "Quantum Chromodynamics",
https://pdg.lbl.gov/2026/reviews/rpp2026-rev-qcd.pdf
The value of alpha_s at 1.5 GeV is run down from M_Z at one loop with five quark flavours, a rough estimate.
"""
import numpy as np

from cards.toe.constants import C, E, GEV, HBAR, M_Z
from engine import BLUE, GRAY, GREEN, INK, LINE, ORANGE, PINK, WHITE, ease, num, span, tint

HBARC = HBAR * C / GEV * 1e15  # GeV fm
SIGMA = 1.0  # GeV / fm, the string tension
ALPHA_MZ, Q = 0.1180, 1.5  # GeV, the scale at which alpha_s is taken for the short-distance term
ALPHA = ALPHA_MZ / (1 + (11 - 2 * 5 / 3) / (4 * np.pi) * ALPHA_MZ * np.log((Q / M_Z) ** 2))
COULOMB = 4 / 3 * ALPHA * HBARC  # GeV fm
GRAVITY = 9.81  # m/s^2, to show a force as a weight
TONS = SIGMA * GEV / 1e-15 / GRAVITY / 1000

R0, R_BREAK, R_END = 0.45, 1.2, 2.2  # fm; where the drawing breaks the string is a choice made for the picture
PULL, BREAK, APART = (0.08, 0.52), (0.52, 0.62), (0.62, 0.82)

TEX = r"V(r)=-\frac{4}{3}\,\frac{\alpha_s\,\hbar c}{r}+\sigma\,r"
COLORS = {r"V(r)": ORANGE, r"\sigma": PINK}
SYMBOLS = [
    (r"V(r)", ORANGE, {"pl": "energia pary kwarków oddalonych o r", "en": "energy of a quark pair a distance r apart"}),
    (r"\alpha_s", INK, {"pl": "jak mocna jest siła silna z bliska", "en": "how strong the strong force is close up"}),
    (r"\hbar c", INK, {"pl": "stała z mechaniki kwantowej i prędkość światła", "en": "a quantum constant and the speed of light"}),
    (r"\sigma", PINK, {"pl": "napięcie struny: siła, która zostaje", "en": "string tension: the pull that stays"}),
]
TEXT = {
    "pl": {
        "title": "Siła silna",
        "claim": "Kwarka nie da się wyrwać samego.",
        "hook": "Ta siła nie słabnie, gdy ciągniesz dalej",
        "see": "Ciągniesz kwark i antykwark. Struna nie słabnie, aż pęka i masz dwie pary. Na dole przyciąganie "
               "elektryczne słabnie z odległością.",
        "uses": ["wyjaśnienie, z czego bierze się masa", "zderzacze cząstek", "energia jądrowa"],
        "more": "Gumka recepturka ciągnie tym mocniej, im ją bardziej rozciągasz, a magnes z daleka prawie nie ciągnie. "
                r"Siła silna jest dziwna: z daleka ciągnie stale tak samo. Wzór $V(r)$ podaje energię kwarków oddalonych "
                r"o $r$. Pierwszy składnik z $\alpha_s$, $\hbar$ i $c$ działa jak przyciąganie elektryczne i liczy się "
                r"z bliska. Drugi, $\sigma r$, to struna: ciągnie z siłą $\sigma$, równą ciężarowi około "
                f"${num(TONS, 0, 'pl', True)}$ ton, i ta siła nie maleje. Im dalej, tym więcej energii w strunie, aż powstaje "
                "nowa para kwarków i antykwarków. Dlatego samego kwarka nikt nie widział. To uproszczony model, a "
                "moment pęknięcia na rysunku to przykład.",
        "task": r"Struna ciągnie z siłą około $1$ GeV na femtometr. Ile energii przybywa, gdy kwarki oddalą się o "
                r"$2$ femtometry?",
        "answer": r"Energia to siła razy droga: $1\cdot2=2$ GeV, czyli mniej więcej tyle, ile ważą dwa protony.",
    },
    "en": {
        "title": "Strong force",
        "claim": "No quark can be pulled out alone.",
        "hook": "This force does not fade as you pull",
        "see": "You pull a quark from an antiquark. The string does not weaken until it breaks into two pairs. Below, "
               "electric attraction fades with distance.",
        "uses": ["explaining where mass comes from", "particle colliders", "nuclear energy"],
        "more": "A rubber band pulls harder the more you stretch it, and a magnet far away hardly pulls at all. The "
                r"strong force is odd: far away it pulls the same all the time. $V(r)$ is the energy of two quarks a "
                r"distance $r$ apart. The first term with $\alpha_s$, $\hbar$ and $c$ acts like electric attraction "
                r"and matters close up. The second, $\sigma r$, is a string: its pull $\sigma$ is about "
                f"${num(TONS, 0, 'en', True)}$ tonnes and does not fade. The farther, the more energy in the string, "
                "until a new quark and antiquark appear. That is why no one has seen a quark alone. This is a "
                "simplified model, and the moment of breaking in the picture is an example.",
        "task": r"The string pulls with about $1$ GeV per femtometre. How much energy is added when the quarks move "
                r"$2$ femtometres apart?",
        "answer": r"Energy is force times distance: $1\cdot2=2$ GeV, about what two protons weigh.",
    },
}
KID = {
    "pl": ("Czy da się wyrwać jeden kwark?",
           "Kwarki to maleńkie klocki w środku protonu. Trzyma je bardzo mocna siła. Ciągniesz, a ona wcale nie "
           "słabnie. Struna pęka i masz dwie pary.",
           "Przerwij pasek papieru na pół. Każda część znowu ma dwa końce."),
    "en": ("Can you pull one quark out?",
           "Quarks are tiny blocks inside a proton. A very strong force holds them. You pull and it does not "
           "weaken. The string breaks and you get two pairs.",
           "Tear a strip of paper in two. Each piece has two ends again."),
}
PERIODIC = False
STILL = 0.45

SCALE = 150.0  # canvas units per fm
MESON = 0.3  # fm, size of each pair after the break
TOP, LOW = 196.0, 68.0


def potential(r):
    return -COULOMB / r + SIGMA * r


def force(r):
    """Pull between the quarks, GeV / fm."""
    return COULOMB / r ** 2 + SIGMA


def distance(t):
    """Distance between the two ends that are pulled, fm."""
    return R0 + (R_BREAK - R0) * float(span(t, *PULL)) + (R_END - R_BREAK) * float(span(t, *APART))


def string(p, x0, x1, y, strength=1.0):
    """The tube of field between two quarks: its width stays the same however long it is."""
    if x1 - x0 < 2:
        return
    xs = np.linspace(x0, x1, 40)
    for k, w in ((-1.6, 2), (-0.55, 2.4), (0.55, 2.4), (1.6, 2)):
        p.line(xs, y + k * 6.5 * np.clip(np.sin(np.pi * (xs - x0) / (x1 - x0)), 0, 1) ** 0.35, PINK, w, strength, z=3)


def ball(p, x, y, label, colour=GREEN, a=1):
    p.dot(x, y, 14, colour, a=a, z=6, w=2)
    p.text(x, y, label, 19, WHITE, halo=0, bold=True, a=a, z=7)


def pull(p, x, y, side, length, a=1):
    """Arrow on the quark at x that points toward its partner; side is +1 for the left quark."""
    p.arrow(x, y, x + side * length, y, PINK, 5, 11, a=a, z=5.5)


def draw(p, t, lang):
    pl = lang == "pl"
    r = distance(t)
    half = r * SCALE / 2
    broken = float(span(t, BREAK[0], BREAK[0] + 0.05))
    size = 22 * float(force(R_BREAK if r > R_BREAK else r) / SIGMA)  # arrow length ~ force
    left, right = 200 - half, 200 + half

    # strong force
    p.text(12, TOP + 48, "siła silna" if pl else "strong force", 20, PINK, ha="left", bold=True)
    if broken < 1:
        string(p, left, right, TOP, 1 - broken)
        a = 1 - broken
        pull(p, left, TOP + 26, 1, size, a)
        pull(p, right, TOP + 26, -1, size, a)
    new = MESON * SCALE
    if broken > 0:
        inner_left = left + 200 - left if t < BREAK[1] else min(left + new, 200)
        split = float(span(t, BREAK[0], BREAK[1]))
        il = 200 + (left + new - 200) * split
        ir = 200 + (right - new - 200) * split
        string(p, left, il, TOP, broken)
        string(p, ir, right, TOP, broken)
        ball(p, il, TOP, "q\u0304", a=broken)
        ball(p, ir, TOP, "q", a=broken)
        flash = 1 - float(span(t, BREAK[0] + 0.02, BREAK[1]))
        if flash > 0:
            p.dot(200, TOP, 10 + 30 * (1 - flash), ORANGE, a=0.7 * flash * broken, z=5, edge="none", w=0)
    ball(p, left, TOP, "q")
    ball(p, right, TOP, "q\u0304")
    energy = potential(min(r, R_BREAK))
    p.text(388, TOP + 48, f"{'energia' if pl else 'energy'} {num(energy, 2, lang)} GeV", 19, ORANGE, ha="right",
           a=1 - broken, bold=True)
    p.text(200, TOP - 36, f"{'ciągnie ok.' if pl else 'pulls about'} {num(force(min(r, R_BREAK)) * TONS / SIGMA, 0, lang)} {'ton' if pl else 'tonnes'}", 20,
           PINK, a=float(span(t, 0.2, 0.25)) * (1 - broken))

    # electric attraction, for comparison: the same start, then 1 / r^2
    p.line([8, 392], [(TOP + LOW) / 2 - 2] * 2, LINE, 1.5, z=1)
    p.text(12, LOW + 38, "przyciąganie elektryczne" if pl else "electric attraction", 20, BLUE, ha="left", bold=True)
    fading = float(force(R0) / SIGMA * 22 * (R0 / r) ** 2)
    pull(p, left, LOW - 24, 1, fading)
    pull(p, right, LOW - 24, -1, fading)
    ball(p, left, LOW, "+")
    ball(p, right, LOW, "\u2212")
    p.text(200, LOW - 50, "coraz słabiej" if pl else "weaker and weaker", 19, GRAY,
           a=float(span(t, 0.3, 0.36)))

    p.rect(0, 270, 400, 30, WHITE, 1, z=8)
    caption = ("ciągniemy dwa kwarki" if pl else "we pull two quarks") if t < 0.3 else \
        ("siła nie słabnie" if pl else "the pull does not fade") if t < BREAK[0] else \
        ("struna pęka!" if pl else "the string snaps!") if t < APART[0] + 0.06 else \
        ("dwie pary, nigdy sam" if pl else "two pairs, never alone")
    p.text(200, 282, caption, 21, INK, bold=True)


def live(t, lang):
    r = min(distance(t), R_BREAK)
    return [({"pl": "siła silna, tony", "en": "strong pull, tonnes"}[lang], num(force(r) * TONS / SIGMA, 0, lang), PINK),
            ({"pl": "energia w strunie, GeV", "en": "energy in the string, GeV"}[lang], num(potential(r), 2, lang), ORANGE)]


def check():
    for r in np.linspace(R0, 2.0, 30):  # second method 1: the force as the slope of the energy
        h = 1e-5
        assert np.isclose((potential(r + h) - potential(r - h)) / (2 * h), force(r), rtol=1e-6)
    # second method 2: tonnes by way of natural units, kappa in GeV^2 divided by hbar c
    kappa = 0.2  # GeV^2, the same line of the review
    other = kappa / HBARC * E * 1e9 / 1e-15 / GRAVITY / 1000
    assert np.isclose(other, TONS, rtol=0.03), (other, TONS)
    assert 16 < TONS < 17 and 0.27 < ALPHA < 0.31
    assert force(R_BREAK) < 1.2 * SIGMA < 2 * force(R0)  # far apart only the string is left
    assert np.isclose(SIGMA * 2, 2.0) and np.isclose(2 * 0.938272, 1.877, atol=0.01)  # the exercise
