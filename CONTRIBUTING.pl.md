# Jak pomóc

[English version](CONTRIBUTING.md)

Zainstaluj język Python w wersji 3.14 i program Node w wersji 22. W usłudze [GitHub Codespaces](https://github.com/features/codespaces) strona uruchamia się sama.

```sh
pip install -r requirements.txt
python tools/build_site.py out/site && python -m http.server 8000 --directory out/site
```

## Teksty dla dziecka

- Zdanie ma co najwyżej 12 słów. Każdy tekst MUSI istnieć po polsku i po angielsku.
- Tekst nie zakłada, że dziecko ma rodzinę albo dom. Pisz „dorosły, któremu ufasz”.
- Zgłoszenie, commit i plik NIE MOGĄ zawierać imienia, zdjęcia ani danych dziecka.
- Podaj źródło każdego faktu, każdej liczby i każdego wzoru.

## Nowe hasło

1. Skopiuj plik [site/entries/swing.json](site/entries/swing.json) do pliku `site/entries/<nazwa>.json`. Nazwa zawiera litery angielskie (bez wielkich liter), cyfry i łączniki.
2. Wypełnij pola `land`, `msc`, `level` (od 1 do 3 włącznie), `game`, `next` (co najmniej 2 hasła), `tex` i `source`.
3. Wypełnij w obu językach pola `ask`, `find` (co najmniej 6 słów), `story` (od 4 do 8 zdań włącznie), `real` i `adults`.
4. Narysuj miniaturę komendą `python tools/look.py --thumbs <nazwa>`. Komenda wymaga programu Chromium.
5. Uruchom `node tests/test_games.mjs <nazwa>`.

Głos nagrywa skrypt [tools/make_voice.py](tools/make_voice.py). Nagranie jest dobrowolne. Bez nagrania zdania czyta przeglądarka.

## Nowa gra

1. Jedna gra zajmuje jeden plik `site/games/<nazwa>.js`. Zacznij od pliku [site/games/swing.js](site/games/swing.js).
2. Plik eksportuje teksty `words` w obu językach (z polami `goal` i `win`), funkcję `check()` i funkcję `start(kit)`. Funkcja `check()` liczy wynik drugą metodą.
3. Obejrzyj film komendą `python tools/look.py <hasło>`. Potem uruchom `node tests/test_games.mjs <hasło>`.

## Nowy kwant wiedzy

1. Dopisz kwant do pliku [site/knobs/quanta.json](site/knobs/quanta.json). Kwant ma pola `id`, `field`, `source` (https) i `next` (2 inne identyfikatory).
2. Dopisz w obu językach pola `fact`, `how` i `ask`.
3. Zmień liczbę kwantów w pliku [tests/test_quanta.mjs](tests/test_quanta.mjs). Test sprawdza liczbę wszystkich kwantów i liczbę kwantów w każdej dziedzinie.
4. Uruchom `node tests/test_quanta.mjs`.

## Nowe wyzwanie

1. Dopisz funkcję do pliku [site/knobs/challenges.js](site/knobs/challenges.js). Dopisz nazwę funkcji do obiektu `MAKERS`. Odpowiedź liczy program, nie człowiek.
2. Uruchom `node tools/challenge_harness.mjs --seed 1`.

## Przed pull requestem

```sh
python engine.py check ai
python pages.py --check
python tests/test_readme.py
for test in tests/test_*.mjs; do node "$test" || break; done
```
