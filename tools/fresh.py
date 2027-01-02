"""Ask arXiv for the newest papers on physics and keep those with a word that a card of the game explains.

    python tools/fresh.py OUT.json      once a day, from .github/workflows/pages.yml
    python tools/fresh.py --check       the self-check, without the network

No model reads the papers: a list of words picks them, so nothing gets made up. Titles on arXiv are free to use (CC0).
"""
import json
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ASK = ("https://export.arxiv.org/api/query?search_query=cat:physics.*+OR+cat:astro-ph.*+OR+cat:gr-qc+OR+cat:quant-ph"
       "&sortBy=submittedDate&sortOrder=descending&max_results=300")
LIVE = "https://maciejszulia.github.io/math/knobs/fresh.json"
NOTES = Path(__file__).resolve().parents[1] / "site" / "knobs" / "notes"
# card: English word = Polish word; the first card that fits wins, so the rare words stand first
CARDS = """
cone/bend: black hole = czarna dziura, black holes = czarne dziury
data/exoplanets: exoplanet = planeta przy innej gwieździe, exoplanets = planety przy innych gwiazdach
news/comet: comet = kometa, comets = komety
news/guest: supernova = supernowa, czyli wybuch gwiazdy; supernovae = supernowe, czyli wybuchy gwiazd
news/rover: lunar = księżycowy
sky/moon: moon = Księżyc
sky/orbit: orbit = orbita, orbits = orbity, satellite = satelita, satellites = satelity
sky/tide: tidal = pływowy, tides = pływy
sky/thunder: lightning = błyskawica
light/rainbow: rainbow = tęcza, rainbows = tęcze
motion/rocket: rocket = rakieta, rockets = rakiety
motion/pendulum: pendulum = wahadło, pendulums = wahadła
light/tunnel: tunneling = tunelowanie, tunnelling = tunelowanie
motion/resonance: resonance = rezonans, resonances = rezonanse
life/earth: climate = klimat, earth = Ziemia
light/water: water = woda, wave = fala, waves = fale
light/siren: sound = dźwięk, acoustic = dźwiękowy, ultrasound = ultradźwięki
light/magnet: magnet = magnes, magnets = magnesy, magnetic = magnetyczny
light/two: interference = nakładanie się fal
light/packet: photon = foton, czyli kawałek światła; photons = fotony, czyli kawałki światła
formulas/light: light = światło
light/neon: spectrum = widmo, spectra = widma
data/elements: isotope = izotop, isotopes = izotopy, nuclei = jądra atomów
data/stars: star = gwiazda, stars = gwiazdy, stellar = gwiezdny
data/planets: planet = planeta, planets = planety, planetary = planetarny
data/universeyear: universe = Wszechświat, cosmology = nauka o Wszechświecie
cone/flash: spacetime = czasoprzestrzeń, spacetimes = czasoprzestrzenie
motion/fall: gravity = grawitacja, gravitational = grawitacyjny
systems/cold: epidemic = epidemia, epidemics = epidemie
systems/boiler: feedback = sprzężenie zwrotne
life/brain: brain = mózg
motion/gas: temperature = temperatura, temperatures = temperatury, thermal = cieplny, heat = ciepło
motion/press: pressure = ciśnienie
light/circuit: superconductor = nadprzewodnik, superconductors = nadprzewodniki, superconducting = nadprzewodzący
four/grow: dimension = wymiar, dimensions = wymiary
formulas/energy: energy = energia
light/packet: quantum = kwantowy
"""
WORDS = [(card, dict(re.split(" = ", pair) for pair in re.split(r"; |, (?=[a-z ]+ = )", words)))
         for card, words in (row.split(": ") for row in CARDS.strip().splitlines())]
OTHER = re.compile(r"rare[ -]earth|light[ -](?:quark|meson|scalar|dark|nucle|particle|boson|axion|element|weight)|sound (?!wave)", re.I)  # the same words with another meaning
SKIP = re.compile(r"[$\\{}^_]|weapon|warhead|bomb|suicid|kill|death", re.I)  # no raw formulas, nothing frightening
ATOM = "{http://www.w3.org/2005/Atom}"


def pick(feed: bytes, most: int = 12) -> list[dict]:
    """One paper for each card, the newest first."""
    papers, used = [], set()
    for entry in ET.fromstring(feed).iter(ATOM + "entry"):
        title = " ".join(entry.findtext(ATOM + "title", "").split())
        name = re.fullmatch(r"https?://arxiv\.org/abs/(\d{4}\.\d{4,5})(v\d+)?", entry.findtext(ATOM + "id", "").strip())
        if not name or not title or len(title) > 130 or SKIP.search(title):
            continue
        for card, words in WORDS:
            found = re.search(rf"\b(?:{'|'.join(words)})\b", OTHER.sub("", title), re.I)
            if found and card not in used:
                used.add(card)
                papers.append({"id": name[1], "title": title, "date": entry.findtext(ATOM + "published", "")[:10],
                               "word": found[0].lower(), "pl": words[found[0].lower()], "card": card})
                break
        if len(papers) == most:
            break
    return papers


def get(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "universe-knobs"}), timeout=90) as answer:
        return answer.read()


def fresh() -> bytes:
    for wait in (0, 40, 80, 160):  # arXiv asks busy programs to come back later
        time.sleep(wait)
        try:
            papers = pick(get(ASK))
            if len(papers) >= 4:
                return json.dumps({"papers": papers}, ensure_ascii=False, indent=1).encode()
            print("too few papers:", len(papers))
        except (OSError, ET.ParseError) as error:
            print("arXiv:", error)
    return get(LIVE)  # the list of yesterday is better than none


def check() -> None:
    for card, words in WORDS:
        room, name = card.split("/")
        assert name in json.loads((NOTES / f"{room}.json").read_text("utf-8")), card
        assert all(re.fullmatch("[a-z ]+", word) and polish for word, polish in words.items()), card
    assert dict(WORDS)["news/guest"]["supernova"] == "supernowa, czyli wybuch gwiazdy"
    entry = "<entry><id>http://arxiv.org/abs/{}v1</id><title>{}</title><published>2027-01-01T10:00:00Z</published></entry>"
    rows = [("2701.00001", "Two black\n  holes meet"), ("2701.00002", "Another black hole"), ("2701.00003", "Mass $10^3$ of a star"),
            ("2701.00004", "Starting with light quarks"), ("2701.00005", "A quiet star &lt;b&gt;"), ("bad/../id", "A comet")]
    feed = f'<feed xmlns="{ATOM[1:-1]}">{"".join(entry.format(*r) for r in rows)}</feed>'.encode()
    assert [(p["id"], p["word"], p["card"]) for p in pick(feed)] == [("2701.00001", "black holes", "cone/bend"), ("2701.00005", "star", "data/stars")]
    print("ok   words of the newest papers:", sum(len(words) for _, words in WORDS))


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        check()
    elif len(sys.argv) == 2:
        Path(sys.argv[1]).write_bytes(fresh())
    else:
        sys.exit(__doc__)
