# 5. Pochodna

## Jak stromo jest pod twoimi stopami?

![Pochodna: Dwa punkty zsuwają się, aż prosta ledwie dotyka krzywej. Potem ta prosta jedzie, a jej stromość rysuje dolny wykres. Na szczycie wynosi zero.](../../../media/ai/05-derivative.pl.webp)

Zielona liczba mówi, jak stromo jest tutaj. Pod górę: więcej niż zero. Na szczycie: zero, bo jest płasko. W dół: mniej niż zero. Są gry, w których ze zbyt stromej górki się zsuwasz.

**Zobacz to naprawdę:** W aucie popatrz na prędkościomierz. Mówi, jak szybko przybywa kilometrów. To pochodna.

## Mówi, jak stromo jest w jednym punkcie

Dwa punkty zsuwają się, aż prosta ledwie dotyka krzywej. Potem ta prosta jedzie, a jej stromość rysuje dolny wykres. Na szczycie wynosi zero.

## Wzór

```math
f'(x)=\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}
```

| Symbol | Znaczenie |
|---|---|
| $`f`$ | krzywa, po której jedziemy |
| $`h`$ | odstęp dwóch punktów |
| $`\lim`$ | wartość, do której zmierzamy |
| $`f'(x)`$ | pochodna: stromość w punkcie x |

## Wyjaśnienie

Na znaku drogowym nachylenie $`8\,\%`$ znaczy: na każde $`100`$ metrów w poziomie droga wznosi się o $`8`$ metrów. Stromość to więc wzrost podzielony przez odstęp. Na krzywej bierzemy dwa punkty: $`x`$ i $`x+h`$. Wzrost to $`f(x+h)-f(x)`$, a odstęp to $`h`$. Taki ułamek mówi o średniej stromości między punktami. Znak $`\lim_{h\to 0}`$ każe zmniejszać $`h`$ coraz bardziej i zapisać liczbę, do której ułamek się zbliża. Ta liczba to pochodna $`f'(x)`$. Jest dodatnia pod górę, ujemna w dół, a na gładkim szczycie i na gładkim dnie równa się zero. Krzywa na rysunku to przykład: wykres sinusa.

## Do czego

- prędkość jako zmiana drogi w czasie
- szukanie największego zysku
- uczenie sieci neuronowych

## Zadanie

Niech $`f(x)=x^2`$ i $`x=3`$. Policz $`\frac{f(3+h)-f(3)}{h}`$ dla $`h=1`$ i dla $`h=0{,}1`$. Do jakiej liczby zmierza wynik?

<details>
<summary>Pokaż odpowiedź</summary>

Dla $`h=1`$: $`\frac{16-9}{1}=7`$. Dla $`h=0{,}1`$: $`\frac{9{,}61-9}{0{,}1}=6{,}1`$. Ogólnie $`\frac{(3+h)^2-9}{h}=\frac{6h+h^2}{h}=6+h`$, więc wynik zmierza do $`6`$. Zatem $`f'(3)=6`$.

</details>

Poprzednia karta: [Rozkład SVD](04-svd.md) | [Spis treści](README.md) | Następna karta: [Reguła łańcuchowa](06-chain-rule.md)
