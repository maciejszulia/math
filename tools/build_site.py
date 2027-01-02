"""Build the web site of Kaganek: one page for each question, the map of mathematics and the posters.

    python tools/build_site.py OUT [--header FILE] [--url https://example.org/]

site/ holds the program of the site (kit.js, page.js, games) and the texts (entries). OUT gets the finished pages in
Polish and, below en/, in English. FILE is a piece of HTML that stands above every page, for a site that shows
Kaganek under its own name. The address goes into the links for search engines.
"""
import argparse
import html
import json
import math
import re
import shutil
import sys
from pathlib import Path

import matplotlib

matplotlib.use("svg")
import matplotlib.pyplot as plt  # noqa: E402
from PIL import Image  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine import ROOT, WORDS, kid, plate_cards, plates, slug  # noqa: E402

EXTRA = (("play/", "Wydrukuj i baw się"), ("ages/", "Jak uczyć w jakim wieku"), ("school/", "Dla szkół"))  # pages in Polish only
READY = [p for p in plates() if len([*(ROOT / f"media/{p}").glob("[0-9]*.webp")]) >= 2 * len(plate_cards(p))]  # the plates whose pictures are drawn
SITE = ROOT / "site"
BOOKS = json.loads((SITE / "books.json").read_text("utf-8"))  # entry or plate/card: [[who, title, year, address]]; a plus stands for more authors
MSC = json.loads((SITE / "msc.json").read_text("utf-8"))  # code: [English name, Polish name]
REPO = "https://github.com/maciejszulia/math"
WALLETS = "https://maciejszulia.github.io/wallets/"
PHYSICS = "https://allensteincomputing.eu/physics/"  # the physics atlas lives in its own repository, in Polish only
AUTHOR = "https://github.com/maciejszulia"
CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; media-src 'self'; "
       "manifest-src 'self'; form-action 'self'; base-uri 'none'")
LANDS = {  # the land, its colour on the map, and its name
    "numbers": ("#2f6fd6", "Liczby", "Numbers"),
    "puzzles": ("#a63a8c", "Zagadki i logika", "Puzzles and logic"),
    "rules": ("#b8621b", "Reguły", "Rules"),
    "shapes": ("#1f8a62", "Kształty i przestrzeń", "Shapes and space"),
    "change": ("#8a7a1d", "Ruch i zmiana", "Motion and change"),
    "chance": ("#6a55c9", "Przypadek i dane", "Chance and data"),
    "machines": ("#3f7f95", "Maszyny", "Machines"),
    "world": ("#a8483f", "Świat", "The world"),
}
TEXT = {
    "pl": dict(
        knobs="Pokrętła Wszechświata", knobs_lead="Zbuduj własny wszechświat: kręć stałymi natury, wpisz własny wzór, twórz szyfry i rób misje. Bez reklam, bez konta.",
        knobs_ask="Zbuduj własny wszechświat", oil="Dolej oliwy do kaganka", source_wallets="Lista adresów autora",
        oil_say="Strona jest darmowa i taka zostanie. Dorosły, który chce pomóc autorowi, może wysłać kryptowalutę. Wpłata jest dobrowolna i niczego na stronie nie zmienia. "
                "Przed wysłaniem porównaj adres z listą autora. Wysłanej kryptowaluty nikt nie cofnie.",
        slogan="Jak działa świat? Zobacz, posłuchaj, zagraj.", home="Strona główna", map="Mapa matematyki", skip="Przejdź do treści",
        adults="Dla rodziców i nauczycieli", physics="Atlas fizyki", library="Biblioteka", library_lead="Skąd to wiemy? Tu są książki, prace i strony, z których korzystamy.", read="Poczytaj więcej", sources="Liczba źródeł", others="i inni", posters="Plakaty", book="Książka i kod na GitHubie", voice="Głos", other="English",
        search="Szukaj", placeholder="jak działa myszka", ask="Zapytaj Kaganka: jak to działa?", listen="Przeczytaj na głos",
        how=("Dotknij obrazka", "Zobacz i posłuchaj", "Zagraj i zapal lampkę"), film="Pokaż i opowiedz", repeat="Kaganek, powtórz",
        real="Zobacz to naprawdę", next="Co dalej?", formula="Dla dorosłych: wzór i źródła", field="Dział matematyki", source="Źródło",
        code="Kod gry", card="Karta ze wzorem", missing="Dla dorosłych: napisz na GitHubie, jakiego hasła brakuje",
        foot=f'Autor: <a href="{AUTHOR}">Maciej Szulia</a>. <a href="{REPO}">Kod, plakaty i książka na GitHubie</a>. Wsparcie projektu: <a href="{WALLETS}">adresy autora</a>. '
             f'<a href="{REPO}/blob/main/LICENSE">Licencja MIT</a>: każdy może kopiować, drukować i zmieniać te materiały.',
        foot2="To jest prywatna strona edukacyjna. Nie prowadzi jej żaden urząd. Strona nie ma reklam ani ciasteczek. "
              "Lampki z mapy pamięta tylko Twoja przeglądarka. Zdania czyta głos komputera.",
        lead="Darmowa strona dla dzieci: wpisz „jak działa myszka”, zobacz film z głosem i zagraj w krótką grę. "
             "W środku każdej gry jest prawdziwa matematyka.",
        js=dict(hello="Cześć! Jestem Kaganek. Dotknij obrazka, a opowiem ci, jak to działa.", turn="Teraz ty!",
                lamp="Brawo! Twoja lampka świeci na mapie!", count="Lampki: {n} z {of}", found="Mam! Dotknij obrazka.",
                unknown="Tego jeszcze nie wiem. Zobacz coś innego!")),
    "en": dict(
        knobs="Universe Knobs", knobs_lead="Build your own universe: turn the constants of nature, type your own law, make ciphers and play missions. No advertisements, no account.",
        knobs_ask="Build your own universe", oil="Add oil to the lamp", source_wallets="List of the author's addresses",
        oil_say="The site is free and stays free. An adult who wants to help the author can send a cryptocurrency. A gift is voluntary and changes nothing on the site. "
                "Compare the address with the list of the author before you send. Nobody can take back a cryptocurrency that was sent.",
        slogan="How does the world work? Watch, listen, play.", home="Home", map="Map of mathematics", skip="Go to the content",
        adults="For parents and teachers", physics="Physics atlas (in Polish)", library="Library", library_lead="How do we know? Here are the books, papers and pages that we use.", read="Read more", sources="Number of sources", others="and others", posters="Posters", book="Book and code on GitHub", voice="Voice", other="Polski",
        search="Search", placeholder="how does a mouse work", ask="Ask Kaganek: how does it work?", listen="Read aloud",
        how=("Touch a picture", "Watch and listen", "Play and light a lamp"), film="Show and tell", repeat="Kaganek, say it again",
        real="See it for real", next="What next?", formula="For adults: the formula and the sources", field="Field of mathematics", source="Source",
        code="Code of the game", card="Card with the formula", missing="For adults: tell us on GitHub which question is missing",
        foot=f'Author: <a href="{AUTHOR}">Maciej Szulia</a>. <a href="{REPO}">Code, posters and book on GitHub</a>. Support the project: <a href="{WALLETS}">addresses of the author</a>. '
             f'<a href="{REPO}/blob/main/LICENSE">MIT licence</a>: everybody may copy, print and change these materials.',
        foot2="This is a private educational site. No government office runs it. The site has no advertisements and no cookies. "
              "Only your browser remembers the lamps on the map. A computer voice reads the sentences.",
        lead="A free site for children: type “how does a mouse work”, watch a film with a voice and play a short game. "
             "Real mathematics is inside every game.",
        js=dict(hello="Hi! I am Kaganek. Touch a picture and I will tell you how it works.", turn="Your turn!",
                lamp="Well done! Your lamp shines on the map!", count="Lamps: {n} of {of}", found="Here it is! Touch the picture.",
                unknown="I do not know that yet. Look at something else!")),
}
TERMS = {  # the best formula that people have, piece by piece: equation 7 of S. Carroll, https://arxiv.org/abs/2101.07884
    "paths": (r"\int_{k<\Lambda}[Dg][DA][D\psi][D\Phi]\,\exp\,i\!\int\! d^4x\,\sqrt{-g}\,[", "#14213d"), "gravity": (r"\frac{1}{16\pi G}R", "#1f5fd0"),
    "light": (r"-\frac{1}{4}F_{\mu\nu}F^{\mu\nu}", "#b85a00"), "matter": (r"+\,i\bar{\psi}\gamma^\mu D_\mu\psi", "#00805a"),
    "higgs": (r"+\,|D_\mu\Phi|^2-V(\Phi)", "#b5179e"), "mass": (r"+\,(\bar{\psi}^i_L Y_{ij}\Phi\psi^j_R+\mathrm{h.c.})", "#7a4fc0"),
    "rest": (r"+\,\sum_a\mathcal{O}^{(a)}(\Lambda)\,]", "#5f6b7a"), "missing": (r"+\;?", "#d4213d"),
}
COINS = {  # the public addresses of the author, https://maciejszulia.github.io/wallets/
    "Bitcoin": "bc1qnu3497lpxk8sd8k6hatrwdm2xvpfjy4a8js4av",
    "Ethereum, USDT, USDC": "0xDb4c0c8f4dB32E0d2e38D26175E4f67c91cfD1AA",
    "Monero": "493H2Xxdv19KEGHGnQbzoUZQhEeN7hjsG1RzcwchP1BJd9DBEFeirNwEv1XdPyVDWcisQbrAWaGmwR5xWXtE2TvgCJNYT1K",
    "Bitcoin Cash": "qrsq4tt70qgepeej5yuut49uk04ljqptqsa8da9w4c",
}
PLATE_NAMES = {"ai": ("Matematyka, na której stoi AI", "The mathematics AI stands on"),
               "toe": ("Teoria wszystkiego", "The theory of everything"), "transformer": ("Transformer", "The transformer")}
esc = html.escape


def entries():
    found = {p.stem: json.loads(p.read_text("utf-8")) for p in (SITE / "entries").glob("*.json")}
    return dict(sorted(found.items(), key=lambda e: (list(LANDS).index(e[1]["land"]), e[1]["level"], e[0])))


def formula(tex, target, color="#1b2430"):
    with plt.rc_context({"mathtext.fontset": "stix", "svg.hashsalt": "kaganek"}):
        figure = plt.figure(figsize=(0.01, 0.01))
        figure.text(0, 0, f"${tex}$", fontsize=21, color=color)
        figure.savefig(target, format="svg", bbox_inches="tight", pad_inches=0.08, transparent=True, metadata={"Date": None})
        plt.close(figure)


def size_of(svg):
    """The width and height attributes of a formula, so that the page does not jump when the picture arrives."""
    width, height = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg.read_text("utf-8")).groups()
    return f'width="{float(width) * 4 / 3:.0f}" height="{float(height) * 4 / 3:.0f}"'


class Site:
    """The pages of one language. path is the address of a page below the start page of the language, for example how/mouse/."""

    def __init__(self, out, lang, header, url):
        self.out, self.lang, self.header, self.url, self.t = out, lang, header, url, TEXT[lang]
        self.i, self.start, self.all, self.addresses = ("pl", "en").index(lang), "" if lang == "pl" else "en/", entries(), []

    def to(self, path):
        """The way from the page that is being written to another file of the site."""
        return "../" * (self.start + self.path).count("/") + path

    def link(self, path):
        return self.to(self.start + path) or "./"

    def say(self, text):
        return (f'<button class="say" data-say="{esc(text)}" aria-label="{self.t["listen"]}: {esc(text)}">'
                f'<img src="{self.to("icons/speaker.svg")}" alt=""></button>')

    def books(self, rows):
        others = " " + self.t["others"]
        return '<ul class="books">' + "".join(f'<li>{esc(who.replace(" +", others))}, <a href="{esc(url)}">{esc(title)}</a>, {year}</li>' for who, title, year, url in rows) + "</ul>"

    def library(self):
        """Every source of the site, below the room, the poster or the entry that uses it."""
        tabs = [dict(re.findall(r'(\w+): "([^"]*)"', part)) for part in re.findall(r"tabs: \{([^}]*)\}", (SITE / "knobs" / "texts.js").read_text("utf-8"))][self.i]
        game = {tab: re.findall(r'\["([^"]+)", "([^"]+)", (\d{4}), "(https?://[^"]+)"\]', rows) for tab, rows in
                re.findall(r"^  (\w+): \[(.*)\],?$", (SITE / "knobs" / "books.js").read_text("utf-8"), re.M)}
        for file in (SITE / "knobs" / "notes").glob("*.json"):
            game[file.stem] = [row for card in json.loads(file.read_text("utf-8")).values() for row in card["books"]]
        rooms = [(f'{self.t["knobs"]}: {tabs[tab]}', f"gra/#{tab}", rows) for tab, rows in game.items()]
        rooms += [(f'{self.t["posters"]}: {PLATE_NAMES[p][self.i]}', f"posters/{p}/", [row for key, rows in BOOKS.items() if key.startswith(p + "/") for row in rows]) for p in READY]
        rooms += [(e[self.lang]["ask"], f"how/{name}/", BOOKS[name]) for name, e in self.all.items()] + [(self.t["map"], "map/", BOOKS["map"])]
        parts, every = [], set()
        for name, path, rows in sorted(rooms, key=lambda room: room[1].split("/")[0] != "gra"):
            own = {row[3]: row for row in rows}  # one line for one address
            every |= own.keys()
            parts.append(f'<section><h2><a href="{self.link(path)}">{esc(name)}</a></h2>{self.books(sorted(own.values(), key=lambda row: str(row[0])))}</section>')
        return f'<h1>{self.t["library"]}</h1>{self.bubble(self.t["library_lead"])}<p>{self.t["sources"]}: {len(every)}.</p>{"".join(parts)}'

    def thumb(self, name):
        return self.to(f"thumbs/{self.lang}/{name}.webp")

    def tiles(self, names):
        return '<ul class="tiles">' + "".join(
            f'<li class="tile" data-entry="{n}"><a href="{self.link(f"how/{n}/")}"><img src="{self.thumb(n)}" width="300" height="260" '
            f'alt="" loading="lazy"><span>{esc(self.all[n][self.lang]["ask"])}</span></a>{self.say(self.all[n][self.lang]["ask"])}</li>'
            for n in names) + "</ul>"

    def search(self, where=""):
        t = self.t
        return (f'<form class="search {where}" role="search" action="{self.link("")}"><input type="search" aria-label="{t["ask"]}" '
                f'placeholder="{t["placeholder"]}"><button aria-label="{t["search"]}"><img src="{self.to("icons/search.svg")}" alt=""></button></form>')

    def bubble(self, text):
        return (f'<div class="bubble"><button class="lamp" aria-label="{self.t["repeat"]}"><img src="{self.to("icons/lamp.svg")}" '
                f'alt="Kaganek"></button><p role="status">{text}</p></div>')

    def write(self, path, title, description, body, polish_only=False):
        """body is a function that returns the content of <main>; it runs when the address of the page is known."""
        self.path, t, lang = path, self.t, self.lang
        other, flip = ("en", "en/") if lang == "pl" else ("pl", "")
        menu = [("", t["home"]), ("gra/", t["knobs"]), *((f"#{k}", v[1 + self.i]) for k, v in LANDS.items()), None, ("map/", t["map"]), (PHYSICS, t["physics"]),
                *((f"posters/{p}/", f'{t["posters"]}: {PLATE_NAMES[p][self.i]}') for p in READY), *(EXTRA if lang == "pl" else ()), ("library/", t["library"]), ("adults/", t["adults"])]
        side = "".join("<hr>" if m is None else f'<a href="{m[0] if m[0] == PHYSICS else self.link(m[0])}"{" hreflang=pl" if m[0] == PHYSICS else ""}{" aria-current=page" if m[0] == path else ""}>{esc(m[1])}</a>' for m in menu)
        full, address = title if path else f"Kaganek: {title}", self.url + self.start + path
        search_engines = (f'<link rel="canonical" href="{address}">\n<link rel="alternate" hreflang="{lang}" href="{address}">\n'
                          + ("" if polish_only else f'<link rel="alternate" hreflang="{other}" href="{self.url + flip + path}">\n')
                          + f'<meta property="og:url" content="{address}">\n') if self.url else ""
        target = self.out / self.start / path / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(f"""<!DOCTYPE html>
<html lang="{lang}" data-kaganek="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{esc(full)}</title>
<meta name="description" content="{esc(description)}">
<meta property="og:title" content="{esc(full)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:type" content="website">
{search_engines}<link rel="icon" href="{self.to('icons/lamp.svg')}" type="image/svg+xml">
<link rel="manifest" href="{self.link('app.webmanifest')}">
<link rel="apple-touch-icon" href="{self.to('icons/app-192.png')}">
<link rel="stylesheet" href="{self.to('style.css')}">
<script type="module" src="{self.to('page.js')}"></script>
</head>
<body>
<a class="skip" href="#main">{t['skip']}</a>
{self.header}<header class="top">
<a class="logo" href="{self.link('')}"><img src="{self.to('icons/lamp.svg')}" alt="">Kaganek</a>
<p>{t['slogan']}</p>
{self.search('push') if path else '<span class="push"></span>'}
<button class="box" id="voice" aria-pressed="true"><img src="{self.to('icons/speaker.svg')}" alt="">{t['voice']}</button>
<a class="box" href="{self.to(flip + ("" if polish_only else path)) or './'}" hreflang="{other}" lang="{other}">{t['other']}</a>
</header>
<div class="frame">
<nav class="side" aria-label="Menu">{side}<hr><a href="{REPO}">{t['book']}</a></nav>
<main id="main">
{body()}
</main>
</div>
<footer><p>{t['foot']} <a href="{self.link('adults/')}#oil">{t['oil']}</a>. <a href="{self.link('library/')}">{t['library']}: {t['library_lead'].split("?")[0]}?</a></p><p>{t['foot2']}</p></footer>
<script type="application/json" id="words">{json.dumps(t['js'], ensure_ascii=False)}</script>
</body>
</html>
""", "utf-8")
        self.addresses.append(address)
        print(target)

    def home(self):
        t = self.t
        how = "".join(f'<li><img src="{self.to(f"icons/{icon}.svg")}" alt="">{text}</li>' for icon, text in zip(("hand", "speaker", "flame"), t["how"]))
        lands = "\n".join(f'<section class="land" id="{k}"><h2>{v[1 + self.i]} {self.say(v[1 + self.i])}</h2>{self.tiles(names)}</section>'
                          for k, v in LANDS.items() if (names := [n for n, e in self.all.items() if e["land"] == k]))
        posters = "".join(f'<li class="tile"><a href="{self.link(f"posters/{p}/")}"><img src="{self.to(f"media/{p}/kids.{self.lang}.small.webp")}" '
                          f'alt="" loading="lazy"><span>{PLATE_NAMES[p][self.i]}</span></a></li>' for p in READY)
        knobs = (f'<a class="banner" href="{self.link("gra/")}"><img src="{self.thumb("universe")}" width="300" height="260" alt=""><span><b>{t["knobs"]}</b>{t["knobs_lead"]}</span></a>'
                 if "universe" in self.all else "")
        return f"""<section class="hero"><div><h1>{t['ask']}</h1>{self.search()}<ol class="how">{how}</ol></div>{self.bubble(t['js']['hello'])}</section>
<section id="found" hidden><h2 role="status"></h2><ul class="tiles"></ul><a class="ask" href="{REPO}/issues">{t['missing']}</a></section>
{knobs}
<p><span class="count"></span> <a href="{self.link('map/')}">{t['map']}</a></p>
{lands}
<section class="land" id="posters"><h2>{t['posters']}</h2><ul class="tiles plates">{posters}</ul></section>"""

    def entry(self, name):
        e, t = self.all[name], self.t
        words, land = e[self.lang], LANDS[e["land"]][1 + self.i]
        fields = "; ".join(f'<a href="{self.link("adults/")}#msc-{c}">{c} {esc(MSC[c][1 - self.i])}</a>' for c in e["msc"])
        card = f' {t["card"]}: <a href="{REPO}/blob/main/book/{self.lang}/{e["card"]}.md">{esc(e["card"])}</a>.' if "card" in e else ""
        return f"""<nav class="crumbs" aria-label="{t['home']}"><a href="{self.link('')}">{t['home']}</a><a href="{self.link('')}#{e['land']}">{land}</a></nav>
<h1>{esc(words['ask'])} {self.say(words['ask'])}</h1>
<div class="entry">
<div class="stage-box" data-id="{name}" data-game="{e['game']}" data-args="{esc(json.dumps(e.get('args', {})))}">
<button class="cover"><img src="{self.thumb(name)}" width="600" height="520" alt=""><span class="tool film"><img src="{self.to('icons/film.svg')}" alt="">{t['film']}</span></button>
</div>
<div>{self.bubble(t['js']['hello'])}<ol class="story">{"".join(f"<li>{esc(s)}</li>" for s in words['story'])}</ol></div>
</div>
<section class="real"><h2>{t['real']} {self.say(words['real'])}</h2><p>{esc(words['real'])}</p></section>
<section class="next"><h2>{t['next']}</h2>{self.tiles(n for n in e['next'] if n in self.all)}</section>
<details class="adults"><summary>{t['formula']}</summary>
<img src="{self.to(f'formulas/{name}.svg')}" {size_of(self.out / f'formulas/{name}.svg')} alt="{esc(e['tex'])}">
<p>{esc(words['adults'])}</p>
<p>{t['field']}: {fields}. {t['source']}: <a href="{esc(e['source'])}">{esc(re.sub("^https://(www.)?", "", e['source']))}</a>. {t['code']}: <a href="{REPO}/blob/main/site/games/{e['game']}.js">{e['game']}.js</a>.{card}</p>
<h3>{t['read']}</h3>{self.books(BOOKS[name])}
</details>"""

    def map(self):
        """Eight islands; the entries of a land stand on its island like the seeds of a sunflower."""
        spots, islands = {}, []
        for k, (land, (colour, *names)) in enumerate(LANDS.items()):
            cx, cy = 215 + 417 * (k % 4), 320 + 560 * (k // 4)
            members = [n for n, e in self.all.items() if e["land"] == land]
            for i, n in enumerate(members):
                r, a = 47 * math.sqrt(i + 0.35), 2.39996 * i + k
                spots[n] = (cx + r * math.cos(a), cy + r * math.sin(a))
            size = 47 * math.sqrt(max(len(members), 5)) + 50
            shore = " ".join(f"{cx + (size + 9 * math.sin(5 * b + k) + 6 * math.sin(8 * b + 2 * k)) * math.cos(b):.0f},"
                             f"{cy + (size + 9 * math.sin(5 * b + k) + 6 * math.sin(8 * b + 2 * k)) * math.sin(b):.0f}"
                             for b in (2 * math.pi * j / 90 for j in range(90)))
            islands.append(f'<polygon points="{shore}" fill="{colour}" stroke="#f1dcb9" stroke-width="9" stroke-linejoin="round"/>'
                           f'<text x="{cx}" y="{cy - size - 24:.0f}" fill="#fff" font-size="32" font-weight="700" text-anchor="middle">{names[self.i]}</text>')
        roads = "".join(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{spots[n][0]:.0f}" y2="{spots[n][1]:.0f}"/>'
                        for name, (x, y) in spots.items() for n in self.all[name]["next"][:1] if n in spots)
        points = "".join(
            f'<a href="{self.link(f"how/{n}/")}" data-entry="{n}"><title>{esc(self.all[n][self.lang]["ask"])}</title>'
            f'<circle cx="{x:.0f}" cy="{y:.0f}" r="36" fill="#0b2447"/>'
            f'<image href="{self.thumb(n)}" x="{x - 42:.0f}" y="{y - 36:.0f}" width="84" height="73" clip-path="circle(35px at 42px 36px)"/>'
            f'<circle class="rim" cx="{x:.0f}" cy="{y:.0f}" r="36" fill="none" stroke-width="5"/>'
            f'<image class="flame" href="{self.to("icons/flame.svg")}" x="{x + 10:.0f}" y="{y - 52:.0f}" width="34" height="34"/></a>'
            for n, (x, y) in spots.items())
        return f"""<h1>{self.t['map']}</h1>
{self.bubble(self.t['js']['hello'])}
<p class="count"></p>
<div class="map"><svg viewBox="0 0 1680 1180" font-family="Fira Sans, Noto Sans, sans-serif"><rect width="1680" height="1180" fill="#0b2447"/>
{"".join(islands)}<g stroke="#ffe7a0" stroke-width="4" stroke-dasharray="1 12" stroke-linecap="round" opacity=".8">{roads}</g>{points}</svg></div>
<section><h2>{self.t['read']}</h2>{self.books(BOOKS['map'])}</section>"""

    def knobs(self):
        t = self.t
        return f"""<h1>{t['knobs']} {self.say(t['knobs'])}</h1>
{self.bubble(t['knobs_ask'] + '!')}
<div id="lab"><noscript>JavaScript</noscript></div>
{self.about_knobs()}"""

    def about_knobs(self):
        core, adams = '<a href="https://arxiv.org/abs/2101.07884">arXiv 2101.07884</a>', '<a href="https://arxiv.org/abs/1902.03928">arXiv 1902.03928</a>'
        code = f'<a href="{REPO}/tree/main/site/knobs">site/knobs</a>'
        if self.lang == "pl":
            return f"""<details class="adults"><summary>Dla dorosłych: co tu jest prawdą, a co zabawą</summary>
<p>Teorii wszystkiego nikt jeszcze nie zna. Strona pokazuje najlepszy wzór, jaki ludzie mają: tak zwaną Core Theory, czyli grawitację Einsteina razem z Modelem Standardowym (S. Carroll, {core}, równanie 7).</p>
<p>Wielkość atomu i kolor wodoru to dokładne skutki zmiany stałych w modelu Bohra. Skok, gwiazdy i planety to oszacowania rzędu wielkości z przeglądu F. C. Adamsa ({adams}). Nikt nie umie zmienić stałych natury, więc żadnego z tych światów nie da się sprawdzić.</p>
<p>Szyfr planety to zabawka. Nikt nie sprawdził siły tego szyfru, więc nie nadaje się do haseł.</p>
<p>Odkrycia i myśli dziecka zostają w przeglądarce. Kod świata zawiera tylko pięć liczb. Kod programu: {code}.</p></details>"""
        return f"""<details class="adults"><summary>For adults: what is true here and what is play</summary>
<p>Nobody knows the theory of everything yet. The page shows the best formula that people have: the so-called Core Theory, the gravity of Einstein together with the Standard Model (S. Carroll, {core}, equation 7).</p>
<p>The size of the atom and the colour of hydrogen follow exactly from the constants in the model of Bohr. The jump, the stars and the planets are estimates of the order of magnitude from the review of F. C. Adams ({adams}). Nobody can change the constants of nature, so nobody can test these worlds.</p>
<p>The planet cipher is a toy. Nobody has tested its strength, so it is not good for passwords.</p>
<p>The discoveries and the thoughts of the child stay in the browser. The code of a world holds five numbers only. Code of the program: {code}.</p></details>"""

    def oil(self):
        rows = "".join(f"<tr><td>{name}</td><td><code>{address}</code></td></tr>" for name, address in COINS.items())
        return f"""<h2 id="oil">{self.t['oil']}</h2><p>{self.t['oil_say']} <a href="{WALLETS}">{self.t['source_wallets']}</a>.</p><table class="coins"><tbody>{rows}</tbody></table>"""

    def adults(self):
        rows = "".join(f'<tr id="msc-{c}"><td>{c}</td><td>{esc(names[1 - self.i])}</td><td>' + "<br>".join(
            f'<a href="{self.link(f"how/{n}/")}">{esc(e[self.lang]["ask"])}</a>' for n, e in self.all.items() if c in e["msc"]) + "</td></tr>"
            for c, names in MSC.items())
        number = len({c for e in self.all.values() for c in e["msc"]})
        source = '<a href="https://msc2020.org/">Mathematics Subject Classification 2020</a>'
        if self.lang == "pl":
            return f"""<h1>Dla rodziców i nauczycieli</h1>
<h2>Jak używać strony</h2>
<ol class="story"><li>Otwórz hasło. Hasło to 1 strona: pytanie, film, gra i doświadczenie.</li>
<li>Dotknij przycisku „Pokaż i opowiedz”. Głos czyta każde zdanie, a strona podświetla czytane zdanie.</li>
<li>Po filmie dziecko gra samo. Wygrana zapala lampkę na mapie.</li>
<li>Wykonaj razem z dzieckiem doświadczenie z zielonej ramki. Dorosły jest przy dziecku przez cały czas.</li></ol>
<h2>Prywatność</h2><p>Strona nie ma reklam, kont ani ciasteczek. Pytanie z wyszukiwarki i lampki z mapy zostają w przeglądarce dziecka.</p>
<h2>Mapa matematyki: {number} z {len(MSC)} działów</h2><p>Klasyfikacja {source} dzieli matematykę na {len(MSC)} działy. Tabela podaje hasła każdego działu.</p>
<table><thead><tr><th>Kod</th><th>Dział</th><th>Hasła</th></tr></thead><tbody>{rows}</tbody></table>
{self.oil()}"""
        return f"""<h1>For parents and teachers</h1>
<h2>How to use the site</h2>
<ol class="story"><li>Open an entry. An entry is 1 page: a question, a film, a game and an experiment.</li>
<li>Touch the button “Show and tell”. The voice reads each sentence, and the page highlights the sentence.</li>
<li>After the film the child plays alone. A win lights a lamp on the map.</li>
<li>Do the experiment from the green frame together with the child. An adult stays with the child the whole time.</li></ol>
<h2>Privacy</h2><p>The site has no advertisements, no accounts and no cookies. The question from the search and the lamps on the map stay in the browser of the child.</p>
<h2>Map of mathematics: {number} of {len(MSC)} fields</h2><p>The {source} divides mathematics into {len(MSC)} fields. The table lists the entries of each field.</p>
<table><thead><tr><th>Code</th><th>Field</th><th>Entries</th></tr></thead><tbody>{rows}</tbody></table>
{self.oil()}"""

    def site_link(self, item, key="text"):
        address = item.get("href") or item.get("url") or item["file"]
        return f'<a href="{address if address.startswith("http") else self.to(address.lstrip("/"))}">{esc(item[key])}</a>'

    def school(self):
        """Lessons and materials for a class. ponytail: Polish only, add school.en.json when the English page comes."""
        s, items = json.loads((SITE / "school.json").read_text("utf-8")), lambda tag, rows: f'<{tag} class="plain">' + "".join(f"<li>{r}</li>" for r in rows) + f"</{tag}>"
        before = items("ul", [f'<b>{esc(b["title"])}.</b> {esc(b["text"])}' + (f' {self.site_link(b["source"])}' if "source" in b else "") for b in s["before"]])
        lessons = ""
        for lesson in s["lessons"]:
            steps = "".join(f'<tr><td>{x["minutes"]} min</td><td>{esc(x["what"])}</td></tr>' for x in lesson["steps"])
            cards = "".join(f'<tr><td>Drużyna {c["team"]}</td><td>{esc(c["task"])}</td><td>{c["cipher"]}</td></tr>' for c in lesson.get("cards", []))
            answers = ", ".join(f'{c["team"]}: klucz {c["key"]}, {c["answer"]}' for c in lesson.get("cards", []))
            lessons += f"""<details class="adults" id="{lesson['id']}"><summary>{esc(lesson['title'])} ({esc(lesson['subject'])}, {esc(lesson['grade'])})</summary>
<p><b>Cel:</b> {esc(lesson['goal'])}</p>{f"<p>{esc(lesson['note'])}</p>" if "note" in lesson else ""}
<h3>Przed lekcją</h3>{items("ul", map(esc, lesson["prep"]))}<h3>Drużyny</h3>{items("ul", [f"<b>{esc(x['name'])}:</b> {esc(x['task'])}" for x in lesson["teams"]])}
{f"<table><thead><tr><th>Karta</th><th>Zadanie</th><th>Szyfr</th></tr></thead><tbody>{cards}</tbody></table><p>Dla nauczyciela: {answers}.</p>" if cards else ""}
<h3>45 minut</h3><table><tbody>{steps}</tbody></table><h3>Pytania na koniec</h3>{items("ol", map(esc, lesson["exit"]))}
<p>{esc(lesson['no_phone'])} <a href="{self.to(lesson['tab'].lstrip('/'))}">Otwórz tę zakładkę gry</a>.</p><p>{self.site_link(lesson['extra'])}</p>
<h3>Podstawa programowa</h3>{items("ul", [f'<a href="{x["url"]}">{esc(x["point"])}</a>: {esc(x["text"])}' for x in lesson["curriculum"]])}</details>"""
        proofs = "".join(f"""<details class="adults"><summary>{esc(e['title'])}</summary><p>{esc(e['idea'])}</p><p><b>W grze:</b> {esc(e['in_game'])}</p><p><b>Ograniczenia:</b> {esc(e['limits'])}</p>"""
                         + items("ul", [f'{self.site_link(x, "cite")} (czytane: {esc(x["read"])})' for x in e["sources"]]) + "</details>" for e in s["evidence"])
        game = s["class_game"]
        return f"""<h1>{esc(s['title'])}</h1><p class="ask">{esc(s['lead'])}</p>
<p class="links">{self.site_link(s['game'])}{"".join(self.site_link(m, "title") for m in s['materials'])}</p>
<h2>{esc(game['title'])}</h2><p>{esc(game['text'])} {self.site_link({"href": game["href"], "text": "Otwórz zakładkę"})}.</p>{items("ol", map(esc, game["steps"]))}
<h2>Cztery lekcje po 45 minut</h2>{lessons}
<h2>Role w drużynie</h2>{items("ul", [f"<b>{esc(r['name'])}</b> {esc(r['job'])}" for r in s["roles"]])}<p>{esc(s['roles_note'])}</p>
<h2>Zanim zaczniesz</h2>{before}
<h2>Na jakich badaniach się opieramy</h2><p>{esc(s['evidence_note'])}</p>{proofs}
<p>Sprawdzone {s['checked']}.</p>"""

    def ages(self):
        """What a child learns at which age, and what the way in which a network learns tells us. Polish only, as the page above."""
        a, items = json.loads((SITE / "ages.json").read_text("utf-8")), lambda rows: '<ul class="plain">' + "".join(f"<li>{esc(r)}</li>" for r in rows) + "</ul>"
        links = lambda urls: " ".join(f'<a href="{u}">[{i}]</a>' for i, u in enumerate([urls] if isinstance(urls, str) else urls, 1))
        stages = "".join(f"""<section id="age-{s['id']}"><h2>{esc(s['pl']['name'])}</h2><p>{esc(s['pl']['learns'])}</p>{items(s['pl']['helps'])}
<p><b>Ekran:</b> {esc(s['pl']['screen'])}</p><p><b>U nas:</b> {esc(s['pl']['here'])}</p><p>Źródła: {links(s['sources'])}</p></section>""" for s in a["stages"])
        rows = "".join(f"<tr><td><b>{esc(x['pl']['name'])}</b></td><td>{esc(x['pl']['ai'])}</td><td>{esc(x['pl']['child'])}</td><td>{esc(x['pl']['limit'])} {links(x['source'])}</td></tr>" for x in a["lessons"])
        c = a["carers"]["pl"]
        places = "".join(f"<h3>{esc(c[k + 'Name'])}</h3>{items(c[k])}" for k in ("club", "school", "home"))
        return f"""<h1>Jak uczyć w jakim wieku</h1><p>{esc(a['note']['pl'])}</p>{stages}
<h2>Czego uczy nas to, jak uczy się AI</h2><table><thead><tr><th>Zasada</th><th>Sieć</th><th>Dziecko</th><th>Gdzie porównanie się kończy</th></tr></thead><tbody>{rows}</tbody></table>
<h2>{esc(c['name'])}</h2>{items(c['gives'])}{places}<p>Źródła: {links(a['carers']['sources'])}</p>
<p><a href="{self.to('play/')}">Wydrukuj i baw się</a>. <a href="{self.to('school/')}">Dla szkół: cztery lekcje</a>.</p>"""

    def posters(self, plate):
        """Every card of a plate as a question for a child, with its moving picture."""
        words = WORDS[self.lang]
        (self.out / "media" / plate).mkdir(parents=True, exist_ok=True)
        posters = [f"media/{plate}/{kind}.{self.lang}.png" for kind in ("kids", "poster")]
        for poster in posters:
            shutil.copyfile(ROOT / poster, self.out / poster)
        with Image.open(ROOT / posters[0]) as big:
            big.convert("RGB").resize((840, 840 * big.height // big.width), Image.LANCZOS).save(self.out / posters[0].replace(".png", ".small.webp"), quality=84)
        names = ("Plakat dla dzieci", "Plakat ze wzorami") if self.lang == "pl" else ("Poster for children", "Poster with formulas")
        cards = []
        for i, card in enumerate(plate_cards(plate)):
            child, name = kid(card), f"media/{plate}/{slug(plate, i)}{'.kid' if hasattr(card, 'draw_kid') else ''}.{self.lang}"
            text = {k: esc(v, quote=False) for k, v in child.TEXT[self.lang].items() if isinstance(v, str)}
            shutil.copyfile(ROOT / f"{name}.webp", self.out / f"{name}.webp")
            with Image.open(ROOT / f"{name}.webp") as loop:  # the still picture is for people who switched motion off
                width, height = loop.size
                loop.seek(int(child.STILL * loop.n_frames) % loop.n_frames)
                loop.convert("RGB").save(self.out / f"{name}.still.webp", quality=80)
            cards.append(f"""<article class="card"><picture><source media="(prefers-reduced-motion: reduce)" srcset="{self.to(name)}.still.webp"><img src="{self.to(name)}.webp" width="{width}" height="{height}" loading="lazy" alt="{esc(card.TEXT[self.lang]["see"])}"></picture>
<h2>{text['hook']} {self.say(child.TEXT[self.lang]['hook'])}</h2><p>{text['kid']} {self.say(child.TEXT[self.lang]['kid'])}</p>
<p class="real"><b>{words['real']}</b> {text['real']}</p>
<p class="more">{words['adults']} <a href="{REPO}/blob/main/book/{self.lang}/{plate}/{slug(plate, i)}.md">{text['title']}</a>. {text['claim']}</p>{self.books(BOOKS[f"{plate}/{card.__name__.split(".")[-1]}"])}</article>""")
        links = "".join(f'<a href="{self.to(p)}">{n}</a>' for p, n in zip(posters, names))
        return f'<h1>{PLATE_NAMES[plate][self.i]}</h1><p class="links">{links}</p><div class="cards">{"".join(cards)}</div>'

    def build(self):
        t = self.t
        self.write("", t["ask"], t["lead"], self.home)
        for name, e in self.all.items():
            words = e[self.lang]
            self.write(f"how/{name}/", words["ask"], " ".join(words["story"][:3]), lambda name=name: self.entry(name))
        self.write("gra/", t["knobs"], t["knobs_lead"], self.knobs)
        self.write("map/", t["map"], t["lead"], self.map)
        self.write("library/", t["library"], t["library_lead"], self.library)
        self.write("adults/", t["adults"], t["lead"], self.adults)
        if self.lang == "pl":
            pages = (lambda: f"<h1>Wydrukuj i baw się</h1>{self.bubble('Kolorowanki, puzzle, memory i karty dla niemowląt.')}<div id=\"play\"></div>", self.ages, self.school)
            leads = ("Kolorowanki, puzzle, memory i karty dla niemowląt do druku. Za darmo, bez reklam.", "Co pomaga dziecku w wieku od 0 do 15 lat, ze źródłami.",
                     "Cztery lekcje po 45 minut, gra dla pięciu drużyn, plakat, ulotka i prezentacja. Za darmo.")
            for (path, title), body, lead in zip(EXTRA, pages, leads):
                self.write(path, title, lead, body, polish_only=True)
        for plate in READY:
            self.write(f"posters/{plate}/", PLATE_NAMES[plate][self.i], t["lead"], lambda plate=plate: self.posters(plate))
        # ponytail: a phone installs the game, but the game still needs the network; a service worker with scope gra/ would add play offline
        (self.out / self.start / "app.webmanifest").write_text(json.dumps(
            {"name": self.t["knobs"], "short_name": "Kaganek", "lang": self.lang, "start_url": "gra/", "scope": "./", "display": "standalone",
             "background_color": "#ffffff", "theme_color": "#0052a5",
             "icons": [{"src": f"{'../' if self.start else ''}icons/app-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": p}
                       for n in (192, 512) for p in ("any", "maskable")]}, ensure_ascii=False), "utf-8")
        (self.out / f"search.{self.lang}.json").write_text(json.dumps(
            [{"id": n, "ask": e[self.lang]["ask"], "find": e[self.lang]["find"], "story": " ".join(e[self.lang]["story"])} for n, e in self.all.items()],
            ensure_ascii=False), "utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("out", type=Path)
    parser.add_argument("--header", type=Path)
    parser.add_argument("--url", default="")
    args = parser.parse_args()
    (args.out / "formulas").mkdir(parents=True, exist_ok=True)
    for name in ("kit.js", "page.js", "search.js", "style.css", "print.js", "print.css"):
        shutil.copyfile(SITE / name, args.out / name)
    for name in ("games", "icons", "knobs", "promo", "thumbs", "voice"):
        shutil.copytree(SITE / name, args.out / name, dirs_exist_ok=True)
    for name, e in entries().items():
        formula(e["tex"], args.out / f"formulas/{name}.svg")
    for name, (tex, color) in TERMS.items():
        formula(tex, args.out / f"formulas/term-{name}.svg", color)
    addresses = []
    for lang in TEXT:
        site = Site(args.out, lang, args.header.read_text("utf-8") if args.header else "", args.url)
        site.build()
        addresses += site.addresses
    if args.url:
        (args.out / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                              + "".join(f"<url><loc>{a}</loc></url>\n" for a in addresses + [PHYSICS] * PHYSICS.startswith(args.url)) + "</urlset>\n", "utf-8")


if __name__ == "__main__":
    main()
