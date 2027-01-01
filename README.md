# Kaganek: mathematics you can see

[Po polsku](README.pl.md)

Kaganek makes moving pictures of mathematics for people who start from zero. Every picture is computed from its formula. A symbol keeps one colour: in the formula, in the picture and in the legend.

A *kaganek* is a small oil lamp. In Polish, to carry the *kaganek* means to bring learning to people.

## For children: twelve questions

[![Poster with twelve questions: How does a computer think?](media/ai/kids.en.png)](media/ai/kids.en.png)

The first reader in mind is seven years old and has played a few computer games. Each question has a picture, sentences of at most twelve words, and something to see for real at home. "How does the monster know it sees you?" is the dot product: the [code of the game](https://github.com/ValveSoftware/halflife/blob/master/dlls/combat.cpp) computes one before the monster sees you.

Files to take: [poster, 3840 × 2160](media/ai/kids.en.png), [moving poster](media/ai/kids.en.mp4). In Polish: [poster](media/ai/kids.pl.png), [moving poster](media/ai/kids.pl.mp4).

## For everybody: the mathematics AI stands on

[![Poster with twelve cards: The mathematics AI stands on](media/ai/poster.en.png)](media/ai/poster.en.png)

Files to take: [poster, 3840 × 2160](media/ai/poster.en.png), [moving poster](media/ai/poster.en.mp4), [moving tiles for a phone, 1080 × 1350](media/ai/feed.en.mp4). In Polish: [poster](media/ai/poster.pl.png), [moving poster](media/ai/poster.pl.mp4), [tiles](media/ai/feed.pl.mp4).

## The cards

Click a picture to open its page. A page goes from easy to hard: the question for a child, the picture, the symbols, the explanation, the uses, an exercise and the answer.

<!-- cards:ai -->
| | | |
|---|---|---|
| [<img src="media/ai/01-vector.en.webp" alt="Vector" width="280">](book/en/ai/01-vector.md)<br>**1. Vector**<br>A list of numbers is a place on a map.<br>*Where does the word “dog” live?* | [<img src="media/ai/02-dot-product.en.webp" alt="Dot product" width="280">](book/en/ai/02-dot-product.md)<br>**2. Dot product**<br>It joins the lengths and agreement of two arrows.<br>*How does the monster know it sees you?* | [<img src="media/ai/03-matrix.en.webp" alt="Matrix" width="280">](book/en/ai/03-matrix.md)<br>**3. Matrix**<br>Two arrows move the whole plane.<br>*What turns the world with your mouse?* |
| [<img src="media/ai/04-svd.en.webp" alt="SVD" width="280">](book/en/ai/04-svd.md)<br>**4. SVD**<br>A picture is a sum of simple layers.<br>*How many layers show the dragon?* | [<img src="media/ai/05-derivative.en.webp" alt="Derivative" width="280">](book/en/ai/05-derivative.md)<br>**5. Derivative**<br>It tells how steep a curve is at one point.<br>*How steep is it under your feet?* | [<img src="media/ai/06-chain-rule.en.webp" alt="Chain rule" width="280">](book/en/ai/06-chain-rule.md)<br>**6. Chain rule**<br>Gear ratios along a chain multiply.<br>*How many times does the fourth wheel turn?* |
| [<img src="media/ai/07-gradient-descent.en.webp" alt="Gradient descent" width="280">](book/en/ai/07-gradient-descent.md)<br>**7. Gradient descent**<br>AI learns by walking down a slope of error.<br>*How do you get down without a flashlight?* | [<img src="media/ai/08-neural-network.en.webp" alt="Neural network" width="280">](book/en/ai/08-neural-network.md)<br>**8. Neural network**<br>It learns to bend a border between groups.<br>*How does a computer learn from mistakes?* | [<img src="media/ai/09-attention.en.webp" alt="Attention" width="280">](book/en/ai/09-attention.md)<br>**9. Attention**<br>Every word asks: who fits me?<br>*Which word is the computer looking at?* |
| [<img src="media/ai/10-softmax.en.webp" alt="Softmax" width="280">](book/en/ai/10-softmax.md)<br>**10. Softmax**<br>It turns any numbers into chances.<br>*Who gets the biggest piece of cake?* | [<img src="media/ai/11-bayes.en.webp" alt="Bayes' rule" width="280">](book/en/ai/11-bayes.md)<br>**11. Bayes' rule**<br>A positive test is not yet an illness.<br>*The detector beeps. Is it a monster?* | [<img src="media/ai/12-entropy.en.webp" alt="Entropy" width="280">](book/en/ai/12-entropy.md)<br>**12. Entropy**<br>It counts yes-or-no questions.<br>*How many questions find the monster?* |
<!-- /cards:ai -->

## Quick start

You need Python 3.14 and ffmpeg.

```sh
git clone https://github.com/maciejszulia/math.git
cd math
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python engine.py check ai
python engine.py still ai --layout poster --lang en --out out/poster.png
python engine.py still ai --layout kids --lang en --out out/kids.png
python engine.py film ai/bayes --layout reel --lang en --out out/bayes.mp4
```

Add `--kid` to the last command to get the film for a child.

## How it works

1. One card is one file, for example [cards/ai/dot_product.py](cards/ai/dot_product.py). It holds the formula, the symbols with their colours, the texts in Polish and English, and a function that draws the picture at moment *t*. The texts for children are in [cards/kids.py](cards/kids.py). The texts of the web page are in [cards/theory.py](cards/theory.py).
2. [engine.py](engine.py) turns the same card into a panel of each poster, a tile for a phone, a vertical film and a small loop.
3. [pages.py](pages.py) turns the same card into a page of the [book](book/en/ai/README.md).
4. `python engine.py check ai` computes the numbers of each card a second time with a different method. It also fails when a label leaves its picture, when two labels overlap, when a text does not fit its place, or when a sentence for a child is too long. It does this in both languages.

To add a card, copy `cards/ai/dot_product.py`, add its name to `PLATES` in `engine.py` and its question to `cards/kids.py` and its statement to `cards/theory.py`, and look at the result with `python engine.py sheet ai/<name> out/sheet.png`.

## Sources

- The word vectors come from the speech model Whisper medium by OpenAI ([code and weights under MIT](https://github.com/openai/whisper)). [tools/extract_word_vectors.py](tools/extract_word_vectors.py) copies 36 words, 1024 numbers each, from the [faster-whisper conversion](https://huggingface.co/Systran/faster-whisper-medium) (MIT). The words are English. The Polish captions are translations.
- The sentences about games follow the [code of Half-Life that Valve published](https://github.com/ValveSoftware/halflife). This repository has no file from the game and no connection with Valve.
- The font is Noto Sans, under the [SIL Open Font License](fonts/OFL.txt).
- The form follows pages the author likes: [Mathemetica](https://www.facebook.com/reel/1220344833897798), [Techy Anku](https://www.facebook.com/share/v/1KdaPrtMjx/), [matheorems](https://matheorems.com/) and [Odd Theorems](https://www.facebook.com/oddtheorems/reels/). Every picture and text here is made from scratch.

## Licence and author

[MIT](LICENSE). It covers the code, the pictures and the texts: print them, show them in class, translate them.

Maciej Szulia, [github.com/maciejszulia](https://github.com/maciejszulia)
