# 4. Rozkład SVD

## Po ilu warstwach poznasz smoka?

![Rozkład SVD: Każda warstwa to jedna kolumna razy jeden wiersz. Zapala się słupek, dochodzi warstwa i obraz się wyostrza. Najważniejsze warstwy idą pierwsze.](../../../media/ai/04-svd.pl.webp)

Obraz to stos warstw, jak naklejki jedna na drugiej. Pierwsza warstwa to tylko wielka plama. Każda następna poprawia mniej. Litera k liczy warstwy. Przy ośmiu poznajesz smoka.

**Zobacz to naprawdę:** Zmruż oczy i popatrz na ten obrazek. Zostają wielkie plamy, jak w pierwszych warstwach.

## Obraz to suma prostych warstw

Każda warstwa to jedna kolumna razy jeden wiersz. Zapala się słupek, dochodzi warstwa i obraz się wyostrza. Najważniejsze warstwy idą pierwsze.

## Wzór

```math
A\approx{\sum}_{i=1}^{k}\,\sigma_i\,\mathbf{u}_i\mathbf{v}_i^{T}
```

| Symbol | Znaczenie |
|---|---|
| $`A`$ | obraz zapisany jako tabela liczb |
| $`k`$ | ile warstw dodajemy |
| $`\sigma_i`$ | waga warstwy (słupek) |
| $`\mathbf{u}_i`$ | kolumna warstwy |
| $`\mathbf{v}_i^{T}`$ | wiersz warstwy |

## Wyjaśnienie

Malarz zaczyna od dużych plam, a szczegóły dodaje na końcu. Rozkład SVD robi to samo z tabelą liczb $`A`$. Jedna warstwa to kolumna $`\mathbf{u}_i`$ pomnożona przez wiersz $`\mathbf{v}_i^{T}`$: każda liczba kolumny razy każda liczba wiersza. Waga $`\sigma_i`$ mówi, jak mocna jest warstwa, a wagi są ustawione od największej. Paski przy obrazie pokazują najnowszą warstwę: ciemniej znaczy większa liczba, znak jest pominięty. Znak $`\sum_{i=1}^{k}`$ każe dodać warstwy od pierwszej do $`k`$-tej. Obraz na rysunku ma $`320`$ wierszy i $`640`$ kolumn, czyli $`204\,800`$ liczb. Jedna warstwa potrzebuje tylko $`320+640+1=961`$ liczb, więc dziesięć warstw to około $`5\,\%`$ całości. Obraz jest fraktalem policzonym ze wzoru $`z\to z^2+c`$. Zdjęcia w telefonie zwykle zapisuje inna metoda, ale pomysł jest podobny: zostaw to, co najważniejsze.

## Do czego

- kompresja danych
- usuwanie szumu ze zdjęć
- tańsze douczanie modeli AI

## Zadanie

Obraz ma $`100`$ wierszy i $`100`$ kolumn. Ile liczb potrzebuje pięć warstw SVD i jaka to część pełnego obrazu?

<details>
<summary>Pokaż odpowiedź</summary>

Jedna warstwa to $`100`$ liczb kolumny, $`100`$ liczb wiersza i jedna waga: $`100+100+1=201`$. Pięć warstw to $`5\cdot201=1005`$ liczb. Pełny obraz ma $`100\cdot100=10\,000`$ liczb, więc wystarcza około $`10\,\%`$.

</details>

Poprzednia karta: [Macierz](03-matrix.md) | [Spis treści](README.md) | Następna karta: [Pochodna](05-derivative.md)
