# Kaganek: matematyka, którą widać

[English version](README.md)

Kaganek tworzy ruchome obrazy matematyki dla osoby, która zaczyna od zera. Program liczy każdy obraz z wzoru. Symbol ma ten sam kolor we wzorze, na rysunku i w objaśnieniu.

Kaganek oznacza lampkę oliwną. Zwrot „nieść kaganek oświaty” oznacza uczenie ludzi.

## Dla dzieci: dwanaście pytań

[![Plakat, na którym jest dwanaście pytań: Jak myśli komputer?](media/ai/kids.pl.png)](media/ai/kids.pl.png)

Autor pisze dla siedmiolatka, który lubi gry komputerowe. Każde pytanie ma rysunek, zdania po co najwyżej 12 słów i doświadczenie, które dziecko zrobi w domu. Na pytanie „Skąd potwór wie, że cię widzi?” odpowiada iloczyn skalarny. Iloczyn skalarny liczy też [kod gry](https://github.com/ValveSoftware/halflife/blob/master/dlls/combat.cpp).

Pliki do pobrania: [plakat 3840 × 2160](media/ai/kids.pl.png), [ruchomy plakat](media/ai/kids.pl.mp4).

## Dla każdego: matematyka, na której stoi AI

[![Plakat, na którym jest dwanaście kart: Matematyka, na której stoi AI](media/ai/poster.pl.png)](media/ai/poster.pl.png)

Pliki do pobrania: [plakat 3840 × 2160](media/ai/poster.pl.png), [ruchomy plakat](media/ai/poster.pl.mp4), [ruchome kafle na telefon, 1080 × 1350](media/ai/feed.pl.mp4).

## Karty

Kliknij obraz. Strona karty zaczyna się od pytania dla dziecka. Dalej strona podaje rysunek, symbole, wyjaśnienie, zastosowania, zadanie i odpowiedź.

<!-- cards:ai -->
| | | |
|---|---|---|
| [<img src="media/ai/01-vector.pl.webp" alt="Wektor" width="280">](book/pl/ai/01-vector.md)<br>**1. Wektor**<br>Lista liczb to miejsce na mapie.<br>*Gdzie mieszka słowo „pies”?* | [<img src="media/ai/02-dot-product.pl.webp" alt="Iloczyn skalarny" width="280">](book/pl/ai/02-dot-product.md)<br>**2. Iloczyn skalarny**<br>Łączy długości i zgodność dwóch strzałek.<br>*Skąd potwór wie, że cię widzi?* | [<img src="media/ai/03-matrix.pl.webp" alt="Macierz" width="280">](book/pl/ai/03-matrix.md)<br>**3. Macierz**<br>Dwie strzałki ruszają całą płaszczyzną.<br>*Co obraca świat, gdy ruszasz myszką?* |
| [<img src="media/ai/04-svd.pl.webp" alt="Rozkład SVD" width="280">](book/pl/ai/04-svd.md)<br>**4. Rozkład SVD**<br>Obraz to suma prostych warstw.<br>*Po ilu warstwach poznasz smoka?* | [<img src="media/ai/05-derivative.pl.webp" alt="Pochodna" width="280">](book/pl/ai/05-derivative.md)<br>**5. Pochodna**<br>Mówi, jak stromo jest w jednym punkcie.<br>*Jak stromo jest pod twoimi stopami?* | [<img src="media/ai/06-chain-rule.pl.webp" alt="Reguła łańcuchowa" width="280">](book/pl/ai/06-chain-rule.md)<br>**6. Reguła łańcuchowa**<br>Przełożenia w łańcuchu się mnożą.<br>*Ile razy obróci się czwarte koło?* |
| [<img src="media/ai/07-gradient-descent.pl.webp" alt="Spadek gradientu" width="280">](book/pl/ai/07-gradient-descent.md)<br>**7. Spadek gradientu**<br>Tak uczy się AI: schodzi po zboczu błędu.<br>*Jak zejść w dolinę bez latarki?* | [<img src="media/ai/08-neural-network.pl.webp" alt="Sieć neuronowa" width="280">](book/pl/ai/08-neural-network.md)<br>**8. Sieć neuronowa**<br>Uczy się wyginać granicę między grupami.<br>*Jak komputer uczy się na błędach?* | [<img src="media/ai/09-attention.pl.webp" alt="Uwaga (attention)" width="280">](book/pl/ai/09-attention.md)<br>**9. Uwaga (attention)**<br>Każde słowo pyta: kto do mnie pasuje?<br>*Na które słowo patrzy komputer?* |
| [<img src="media/ai/10-softmax.pl.webp" alt="Softmax" width="280">](book/pl/ai/10-softmax.md)<br>**10. Softmax**<br>Zamienia liczby na szanse.<br>*Kto dostanie najwięcej tortu?* | [<img src="media/ai/11-bayes.pl.webp" alt="Twierdzenie Bayesa" width="280">](book/pl/ai/11-bayes.md)<br>**11. Twierdzenie Bayesa**<br>Dodatni wynik testu to jeszcze nie choroba.<br>*Wykrywacz pika. Czy to potwór?* | [<img src="media/ai/12-entropy.pl.webp" alt="Entropia" width="280">](book/pl/ai/12-entropy.md)<br>**12. Entropia**<br>Liczy pytania „tak albo nie”.<br>*Po ilu pytaniach znajdziesz potwora?* |
<!-- /cards:ai -->

## Szybki start

Zainstaluj język Python w wersji 3.14 oraz program ffmpeg. Potem uruchom komendy:

```sh
git clone https://github.com/maciejszulia/math.git
cd math
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python engine.py check ai
python engine.py still ai --layout poster --lang pl --out out/plakat.png
python engine.py still ai --layout kids --lang pl --out out/dzieci.png
python engine.py film ai/bayes --layout reel --lang pl --out out/bayes.mp4
```

Dopisz `--kid` do komendy `film`, a program utworzy film dla dziecka.

## Jak to działa

1. Jedna karta zajmuje jeden plik, na przykład [cards/ai/dot_product.py](cards/ai/dot_product.py). Plik zawiera wzór, symbole z kolorami, teksty po polsku i po angielsku oraz funkcję, która rysuje obraz w chwili *t*. Teksty dla dzieci zawiera plik [cards/kids.py](cards/kids.py). Teksty strony WWW zawiera plik [cards/theory.py](cards/theory.py).
2. Program [engine.py](engine.py) tworzy z karty panel każdego plakatu, kafel na telefon, film pionowy i pętlę, która trwa 16 s.
3. Program [pages.py](pages.py) tworzy z karty stronę [książki](book/pl/ai/README.md).
4. Komenda `python engine.py check ai` liczy wynik każdej karty drugą metodą. Komenda zgłasza też błąd, gdy podpis wychodzi poza rysunek, gdy dwa podpisy zachodzą na siebie albo gdy tekst nie mieści się w układzie. Zdanie dla dziecka, które ma więcej niż 12 słów, to także błąd.

Aby dodać kartę, wykonaj każdy krok w tej kolejności:

1. Skopiuj plik `cards/ai/dot_product.py`.
2. Wpisz nazwę karty do słownika `PLATES` w pliku `engine.py`.
3. Wpisz pytanie dla dziecka do pliku `cards/kids.py`, a tekst strony WWW do pliku `cards/theory.py`.
4. Obejrzyj wynik komendy `python engine.py sheet ai/<nazwa> out/sheet.png`.

## Źródła

- Wektory słów pochodzą z modelu mowy Whisper medium firmy OpenAI ([kod i wagi na licencji MIT](https://github.com/openai/whisper)). Skrypt [tools/extract_word_vectors.py](tools/extract_word_vectors.py) kopiuje 36 słów, 1024 liczby na słowo, z [konwersji faster-whisper](https://huggingface.co/Systran/faster-whisper-medium) (MIT). Słowa są angielskie, a polskie podpisy to tłumaczenia.
- Zdania o grach opierają się na [kodzie gry Half-Life, który opublikowała firma Valve](https://github.com/ValveSoftware/halflife). Repozytorium nie zawiera żadnego pliku z gry. Firma Valve nie bierze udziału w projekcie.
- Czcionka Noto Sans ma licencję [SIL Open Font License](fonts/OFL.txt).
- Forma wzoruje się na stronach, które autor lubi: [Mathemetica](https://www.facebook.com/reel/1220344833897798), [Techy Anku](https://www.facebook.com/share/v/1KdaPrtMjx/), [matheorems](https://matheorems.com/) oraz [Odd Theorems](https://www.facebook.com/oddtheorems/reels/). Każdy rysunek i każdy tekst w tym repozytorium powstał od zera.

## Licencja i autor

Licencja [MIT](LICENSE) obejmuje kod, obrazy i teksty. Nauczyciel MOŻE wydrukować plakat, pokazać filmy na lekcji i przetłumaczyć teksty.

Maciej Szulia, [github.com/maciejszulia](https://github.com/maciejszulia)
