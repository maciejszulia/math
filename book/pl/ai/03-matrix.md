# 3. Macierz

## Co obraca świat, gdy ruszasz myszką?

![Macierz: Zmieniają się tylko dwie strzałki. Siatka i litera F idą za nimi. Wyznacznik bez znaku mówi, ile razy zmienia się zielone pole, a minus oznacza odbicie. Gdy litera spłaszcza się do kreski, wyznacznik to 0.](../../../media/ai/03-matrix.pl.webp)

Ruszasz myszką i cały widok się obraca. Robi to mała tabelka z liczbami. Jedna tabelka obraca, inna rozciąga, a inna przechyla. Patrz na zieloną literę F: tak działa tabelka.

**Zobacz to naprawdę:** Powiększ zdjęcie w telefonie dwoma palcami. Telefon liczy to właśnie taką tabelką.

## Dwie strzałki ruszają całą płaszczyzną

Zmieniają się tylko dwie strzałki. Siatka i litera F idą za nimi. Wyznacznik bez znaku mówi, ile razy zmienia się zielone pole, a minus oznacza odbicie. Gdy litera spłaszcza się do kreski, wyznacznik to 0.

## Wzór

```math
A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2
```

| Symbol | Znaczenie |
|---|---|
| $`A`$ | macierz: tabelka liczb |
| $`\mathbf{a}_1`$ | pierwsza kolumna: nowa strzałka pozioma |
| $`\mathbf{a}_2`$ | druga kolumna: nowa strzałka pionowa |
| $`\mathbf{x}`$ | dowolny punkt, tu: punkt litery F |

## Wyjaśnienie

Pomyśl o kratce narysowanej na gumie. Gdy ciągniesz gumę, rysunek zmienia się razem z kratką. Macierz $`A`$ to przepis na taki ruch. Pierwsza kolumna $`\mathbf{a}_1`$ mówi, gdzie trafia strzałka pozioma $`(1,0)`$. Druga kolumna $`\mathbf{a}_2`$ mówi, gdzie trafia strzałka pionowa $`(0,1)`$. Punkt $`\mathbf{x}=(x_1,x_2)`$ leży $`x_1`$ kroków wzdłuż pierwszej strzałki i $`x_2`$ kroków wzdłuż drugiej. Po ruchu liczba kroków zostaje taka sama, zmieniają się tylko strzałki, więc $`A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2`$. Wyznacznik bez znaku mówi, ile razy zmienia się pole figury. Gdy wynosi $`0`$, płaszczyzna spłaszcza się do kreski albo do punktu, a gdy jest ujemny, litera jest odbita jak w lustrze. Sieci neuronowe robią to samo, ale w tysiącach wymiarów.

## Do czego

- obrót i skala w grafice
- warstwy sieci neuronowych
- sterowanie ramieniem robota

## Zadanie

Macierz $`A`$ ma kolumny $`\mathbf{a}_1=(2,0)`$ i $`\mathbf{a}_2=(1,1)`$. Dokąd trafia punkt $`\mathbf{x}=(3,2)`$?

<details>
<summary>Pokaż odpowiedź</summary>

Idź trzy kroki wzdłuż pierwszej strzałki: $`3\cdot(2,0)=(6,0)`$. Idź dwa kroki wzdłuż drugiej: $`2\cdot(1,1)=(2,2)`$. Dodaj: $`A\,\mathbf{x}=(6,0)+(2,2)=(8,2)`$.

</details>

Poprzednia karta: [Iloczyn skalarny](02-dot-product.md) | [Spis treści](README.md) | Następna karta: [Rozkład SVD](04-svd.md)
