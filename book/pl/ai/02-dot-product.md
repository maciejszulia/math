# 2. Iloczyn skalarny

## Skąd potwór wie, że cię widzi?

![Skąd potwór wie, że cię widzi? Niebieska strzałka: tam patrzy potwór. Pomarańczowa: tam jesteś ty. Gra sprawdza, jak bardzo strzałki się zgadzają. Więcej niż pół i nic cię nie zasłania? Potwór cię widzi. Headcrab w Half-Life też tak to liczy.](../../../media/ai/02-dot-product.kid.pl.webp)

Niebieska strzałka: tam patrzy potwór. Pomarańczowa: tam jesteś ty. Gra sprawdza, jak bardzo strzałki się zgadzają. Więcej niż pół i nic cię nie zasłania? Potwór cię widzi. Headcrab w Half-Life też tak to liczy.

**Zobacz to naprawdę:** Patrz przed siebie i trzymaj palec obok ucha. Przesuwaj go do przodu, aż go zobaczysz. To brzeg twojego widzenia.

## Łączy długości i zgodność dwóch strzałek

![Iloczyn skalarny: Strzałka b się obraca, a jej cień na prostej a rośnie i maleje. Po prawej stoją pary słów z prawdziwego modelu mowy. Słowa o podobnym znaczeniu są zwykle wyżej.](../../../media/ai/02-dot-product.pl.webp)

Strzałka b się obraca, a jej cień na prostej a rośnie i maleje. Po prawej stoją pary słów z prawdziwego modelu mowy. Słowa o podobnym znaczeniu są zwykle wyżej.

## Wzór

```math
\mathbf{a}\cdot\mathbf{b}=|\mathbf{a}|\,|\mathbf{b}|\,\cos\theta
```

| Symbol | Znaczenie |
|---|---|
| $`\mathbf{a}`$ | pierwszy wektor |
| $`\mathbf{b}`$ | drugi wektor |
| $`\theta`$ | kąt między nimi |
| $`\cos\theta`$ | zgodność kierunków, od −1 do 1 |

## Wyjaśnienie

Iloczyn skalarny mnoży dwa wektory i daje jedną liczbę. Można go policzyć na dwa sposoby. Z liczb: $`\mathbf{a}\cdot\mathbf{b}=a_1b_1+a_2b_2+\dots`$ Z rysunku: długość $`\mathbf{a}`$ razy długość cienia, który $`\mathbf{b}`$ rzuca na prostą $`\mathbf{a}`$, ze znakiem minus, gdy cień pada w przeciwną stronę niż $`\mathbf{a}`$. Oba sposoby dają to samo. Strzałki zgodne mają $`\cos\theta=1`$, prostopadłe $`0`$, a przeciwne $`-1`$. Model językowy trzyma każde słowo jako wektor, więc ten sam rachunek mówi mu, które słowa są sobie bliskie. Liczby przy parach należą do angielskich słów (dog, cat), a polskie podpisy to tłumaczenia.

## Do czego

- szukanie podobnych tekstów i zdjęć
- polecanie filmów i muzyki
- praca siły w fizyce

## Zadanie

Policz $`\mathbf{a}\cdot\mathbf{b}`$ i $`\cos\theta`$ dla $`\mathbf{a}=(3,4)`$ i $`\mathbf{b}=(4,3)`$.

<details>
<summary>Pokaż odpowiedź</summary>

$`\mathbf{a}\cdot\mathbf{b}=3\cdot4+4\cdot3=24`$. Obie długości to $`5`$, więc $`\cos\theta=\frac{24}{5\cdot5}=0{,}96`$. Strzałki patrzą prawie w tę samą stronę.

</details>

Poprzednia karta: [Wektor](01-vector.md) | [Spis treści](README.md) | Następna karta: [Macierz](03-matrix.md)
