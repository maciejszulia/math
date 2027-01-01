# 12. Entropia

## Po ilu pytaniach znajdziesz potwora?

![Po ilu pytaniach znajdziesz potwora? Potwór stoi na jednym z ośmiu pól. Słyszysz tylko „tak” albo „nie”. Pytaj: czy jest w lewej połowie? Każda odpowiedź odcina połowę pól. Po trzech pytaniach zostaje jedno.](../../../media/ai/12-entropy.kid.pl.webp)

Potwór stoi na jednym z ośmiu pól. Słyszysz tylko „tak” albo „nie”. Pytaj: czy jest w lewej połowie? Każda odpowiedź odcina połowę pól. Po trzech pytaniach zostaje jedno.

**Zobacz to naprawdę:** Niech ktoś pomyśli liczbę od 1 do 8. Pytaj: czy jest większa niż 4? Trzy takie pytania zawsze wystarczą.

## Liczy pytania „tak albo nie”

![Entropia: W jednym z ośmiu pól jest ukryty przedmiot. Słupki to szanse pól. Zielone paski pokazują, które pola zostają po każdym pytaniu. Im równiejsze szanse, tym więcej pytań i tym wyższe H.](../../../media/ai/12-entropy.pl.webp)

W jednym z ośmiu pól jest ukryty przedmiot. Słupki to szanse pól. Zielone paski pokazują, które pola zostają po każdym pytaniu. Im równiejsze szanse, tym więcej pytań i tym wyższe H.

## Wzór

```math
H=-{\sum}_{i}\,p_i\,\log_2 p_i
```

| Symbol | Znaczenie |
|---|---|
| $`H`$ | entropia w bitach: średnia liczba pytań |
| $`p_i`$ | szansa pola |
| $`\log_2`$ | ile razy trzeba dzielić na pół |
| $`\sum`$ | suma po wszystkich polach |

## Wyjaśnienie

Ktoś schował klucz w jednym z ośmiu pudełek, a Ty pytasz tylko „tak albo nie”. Gdy wiesz, gdzie jest klucz, nie potrzebujesz pytań. Gdy każde pudełko ma tę samą szansę, pytasz: „czy jest w lewej połowie?”. Zostają 4 pudełka, potem 2, potem 1, czyli zawsze trzy pytania. W zapisie $`p_i`$ to szansa pola numer $`i`$, a $`-\log_2 p_i`$ to liczba pytań dla tego pola: szansa $`\frac{1}{2}`$ daje 1, $`\frac{1}{4}`$ daje 2, $`\frac{1}{8}`$ daje 3. Znak $`\sum`$ każe dodać te liczby, a każda waży tyle, ile jej szansa. Wynik $`H`$ to średnia liczba pytań, a jej jednostka to bit. Na rysunku szanse są dobrane tak, że pytania dzielą je dokładnie na pół; przy innych szansach najlepszy plan pytań potrzebuje średnio od $`H`$ do $`H+1`$ pytań.

## Do czego

- uczenie modeli językowych
- pakowanie plików, na przykład ZIP
- siła losowych haseł

## Zadanie

Trzy pola mają szanse $`\frac{1}{2}`$, $`\frac{1}{4}`$ i $`\frac{1}{4}`$. Ile pytań trzeba średnio zadać?

<details>
<summary>Pokaż odpowiedź</summary>

Pole z szansą $`\frac{1}{2}`$ wymaga jednego pytania, a pola z szansą $`\frac{1}{4}`$ wymagają dwóch. Średnia to $`H=\frac{1}{2}\cdot1+\frac{1}{4}\cdot2+\frac{1}{4}\cdot2=1{,}5`$. Najpierw pytaj o pole z największą szansą.

</details>

Poprzednia karta: [Twierdzenie Bayesa](11-bayes.md) | [Spis treści](README.md)
