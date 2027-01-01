# 8. Sieć neuronowa

## Jak komputer uczy się na błędach?

![Sieć neuronowa: Tło to odpowiedź sieci dla każdego miejsca. W czasie nauki granica układa się między spiralami. Grubsza linia to silniejsze połączenie.](../../../media/ai/08-neural-network.pl.webp)

Komputer rysuje granicę między kropkami niebieskimi i pomarańczowymi. Na początku mu nie wychodzi. Różowe linie to jego pokrętła. Po każdej próbie trochę je przekręca. Po 400 próbach trafia każdą kropkę.

**Zobacz to naprawdę:** Rzucaj kulką papieru do kosza. Po każdym pudle popraw rzut tylko trochę. Tak samo uczy się komputer.

## Uczy się wyginać granicę między grupami

Tło to odpowiedź sieci dla każdego miejsca. W czasie nauki granica układa się między spiralami. Grubsza linia to silniejsze połączenie.

## Wzór

```math
\mathbf{y}=\sigma(W\mathbf{x}+\mathbf{b})
```

| Symbol | Znaczenie |
|---|---|
| $`\mathbf{x}`$ | to, co wchodzi do warstwy |
| $`W`$ | wagi, czyli siła połączeń |
| $`\mathbf{b}`$ | przesunięcia, po jednym na neuron |
| $`\sigma`$ | funkcja, która wygina |
| $`\mathbf{y}`$ | wynik warstwy |

## Wyjaśnienie

Wyobraź sobie radę, w której każdy słucha wszystkich głosów, ale jednym ufa bardziej niż innym. Neuron robi to samo z liczbami. Bierze wejście $`\mathbf{x}`$, mnoży je przez wagi $`W`$ i dodaje przesunięcie $`\mathbf{b}`$. Potem funkcja $`\sigma`$ wygina wynik; bez niej każda liczba warstw dałaby tylko prostą granicę. Wynik $`\mathbf{y}`$ jest wejściem następnej warstwy. Nauka to zmienianie $`W`$ i $`\mathbf{b}`$ małymi krokami tak, żeby błąd malał. Na rysunku uczy się prawdziwa sieć o dwóch warstwach po osiem neuronów i z jednym neuronem na końcu, na przykładzie dwóch spiral. Trafienia liczymy na tych samych punktach, na których się uczyła; w praktyce sprawdza się sieć na nowych danych.

## Do czego

- rozpoznawanie zdjęć i mowy
- tłumaczenie tekstów
- wykrywanie awarii maszyn

## Zadanie

Policz $`\mathbf{y}`$ dla $`\mathbf{x}=(1,2)`$. Pierwszy neuron ma wagi $`(2,-1)`$ i przesunięcie $`1`$, drugi wagi $`(-1,1)`$ i przesunięcie $`-3`$. Funkcja $`\sigma`$ zostawia liczby dodatnie, a ujemne zamienia na $`0`$.

<details>
<summary>Pokaż odpowiedź</summary>

Pierwszy neuron: $`2\cdot1+(-1)\cdot2+1=1`$, a $`\sigma(1)=1`$. Drugi: $`(-1)\cdot1+1\cdot2-3=-2`$, a $`\sigma(-2)=0`$. Zatem $`\mathbf{y}=(1,0)`$.

</details>

Poprzednia karta: [Spadek gradientu](07-gradient-descent.md) | [Spis treści](README.md) | Następna karta: [Uwaga (attention)](09-attention.md)
