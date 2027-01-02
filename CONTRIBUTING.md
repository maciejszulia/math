# How to help

[Po polsku](CONTRIBUTING.pl.md)

You need Python 3.14 and Node 22. In [GitHub Codespaces](https://github.com/features/codespaces) the site starts by itself.

```sh
pip install -r requirements.txt
python tools/build_site.py out/site && python -m http.server 8000 --directory out/site
```

## Texts for a child

- A sentence has at most 12 words. Each text exists in Polish and in English.
- A text does not assume that the child has a family or a home. Write "an adult you trust".
- Issues, commits and files hold no name, photo or data of a child.
- A fact, a number or a formula has a source.

## A new question (entry)

1. Copy [site/entries/swing.json](site/entries/swing.json) to `site/entries/<name>.json`. The name has small English letters, digits and hyphens.
2. Fill in `land`, `msc`, `level` (1 to 3), `game`, `next` (at least two entries), `tex`, `source`, and in both languages: `ask`, `find` (at least six words), `story` (4 to 8 sentences), `real`, `adults`.
3. Draw the small picture with `python tools/look.py --thumbs <name>`. It needs Chromium.
4. Run `node tests/test_games.mjs <name>`.

The voice is optional: [tools/make_voice.py](tools/make_voice.py) records it. Without a recording the browser reads.

## A new game

1. A game is one file, `site/games/<name>.js`. Start from [site/games/swing.js](site/games/swing.js).
2. It exports `words` in both languages (with `goal` and `win`), `check()` that computes the result a second way, and `start(kit)`.
3. Look at the film with `python tools/look.py <entry>` and run `node tests/test_games.mjs <entry>`.

## A new quantum of knowledge

Add it to [site/knobs/quanta.json](site/knobs/quanta.json): `id`, `field`, `source` (https), `next` (two other ids) and in both languages `fact`, `how`, `ask`. [tests/test_quanta.mjs](tests/test_quanta.mjs) fixes the number of quanta in all and in each field, so change these numbers too. Run `node tests/test_quanta.mjs`.

## A new challenge

1. Add a function to [site/knobs/challenges.js](site/knobs/challenges.js) and its name to `MAKERS`. The program computes the answer; nobody types it by hand.
2. Run `node tools/challenge_harness.mjs --seed 1`.

## Before a pull request

```sh
python engine.py check ai
python pages.py --check
python tests/test_readme.py
for test in tests/test_*.mjs; do node "$test" || break; done
```
