# 1. Wiele głów uwagi

## Kto goni, kogo i kiedy?

![Kto goni, kogo i kiedy? Tutaj słowo „goni” pyta o trzy rzeczy. Kto goni? Kogo goni i kiedy? Każde pytanie ma swoją głowę. Głowy czytają całe zdanie jednocześnie.](../../../media/transformer/01-multi-head.kid.pl.webp)

Tutaj słowo „goni” pyta o trzy rzeczy. Kto goni? Kogo goni i kiedy? Każde pytanie ma swoją głowę. Głowy czytają całe zdanie jednocześnie.

**Zobacz to naprawdę:** Obejrzyj z kimś jeden obrazek. Ty szukaj zwierząt, a ktoś inny kolorów.

## Kilka głów czyta zdanie naraz

![Wiele głów uwagi: Słowo pyta trzy razy, a każda głowa ma swój kolor. Im grubszy łuk, tym więcej uwagi. Wyniki głów sklejają się w pasek. To przykład: wagi ustawia reguła.](../../../media/transformer/01-multi-head.pl.webp)

Słowo pyta trzy razy, a każda głowa ma swój kolor. Im grubszy łuk, tym więcej uwagi. Wyniki głów sklejają się w pasek. To przykład: wagi ustawia reguła.

## Wzór

```math
\mathrm{MultiHead}(Q,K,V)=\mathrm{Concat}(\mathrm{head}_1,\ldots,\mathrm{head}_h)\,W^O
```

| Symbol | Znaczenie |
|---|---|
| $`Q`$ | pytanie słowa |
| $`K,\,V`$ | etykiety i treść słów |
| $`h`$ | liczba głów: tu 3, w pracy 8 |
| $`W^O`$ | tabelka, która miesza wyniki |

## Wyjaśnienie

Czytasz zdanie „mały pies goni czarnego kota dzisiaj” i od razu wiesz, kto goni, kogo i kiedy. Transformer ma na to kilka głów uwagi. Każda głowa ma własne tabelki, którymi robi z liczb słowa pytanie $`Q`$, etykietę $`K`$ i treść $`V`$, i liczy własne wagi. $`h`$ to liczba głów, $`\mathrm{Concat}`$ skleja ich wyniki jeden za drugim, a $`W^O`$ miesza sklejony pasek w jeden wynik. W pracy o transformerze głów jest $`8`$, a każda daje $`64`$ liczby, razem $`512`$. Na rysunku wagi są przykładem ustawionym regułą: prawdziwy model uczy się ich sam i jego głowy zwykle nie mają tak czystych zadań.

## Do czego

- modele językowe i czaty
- tłumaczenie tekstów
- opisywanie obrazów

## Zadanie

Głów jest $`8`$, a każda daje $`64`$ liczby. Ile liczb ma sklejony pasek? Ile liczb ma tabelka $`W^O`$, która z paska robi znów tyle samo liczb?

<details>
<summary>Pokaż odpowiedź</summary>

Pasek ma $`8\cdot64=512`$ liczb. Tabelka $`W^O`$ ma $`512`$ wierszy i $`512`$ kolumn, czyli $`512\cdot512=262\,144`$ liczby.

</details>

[Spis treści](README.md) | Następna karta: [Kodowanie pozycji](02-positional-encoding.md)
