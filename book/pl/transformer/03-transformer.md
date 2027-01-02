# 3. Transformer

## Jak komputer zgaduje następne słowo?

![Transformer: Pasek to 16 liczb ostatniego słowa. Wjeżdża przez sześć takich samych klocków i zmienia kolory. Po prawej zmieniają się szanse następnego słowa.](../../../media/transformer/03-transformer.pl.webp)

Słowa wchodzą na dół wieży z sześciu klocków. W każdym klocku komputer patrzy na słowa i liczy. Na górze podaje, jakie słowo pasuje dalej. Po słowach „kot goni” ten komputer najczęściej wybiera „mysz”.

**Zobacz to naprawdę:** Dokończ zdanie: „kot goni…”. Jakie słowo przyszło ci do głowy?

## Ten sam klocek, ułożony sześć razy

Pasek to 16 liczb ostatniego słowa. Wjeżdża przez sześć takich samych klocków i zmienia kolory. Po prawej zmieniają się szanse następnego słowa.

## Wzór

```math
x\leftarrow\mathrm{LayerNorm}(x+\mathrm{Sublayer}(x))
```

| Symbol | Znaczenie |
|---|---|
| $`x`$ | liczby jednego słowa |
| $`\mathrm{Sublayer}`$ | uwaga albo mała sieć |
| $`+`$ | nowe dodaje się do starego |
| $`\mathrm{LayerNorm}`$ | wyrównuje skalę liczb |

## Wyjaśnienie

W wieży z takich samych klocków każdy poprawia to, co dostał od niższego. Na początku każde słowo dostaje liczby $`x`$ i znacznik miejsca. W każdym klocku są dwa podkroki $`\mathrm{Sublayer}`$: uwaga, w której słowo zagląda do słów przed sobą (tak jest w modelach, które piszą tekst), oraz mała sieć neuronowa. Po każdym podkroku wynik dodaje się do starego $`x`$, a $`\mathrm{LayerNorm}`$ wyrównuje skalę liczb. Strzałka $`\leftarrow`$ znaczy: wstaw nowe w miejsce starego. W pracy o transformerze klocków jest $`6`$, a każde słowo ma $`512`$ liczb. Nasz model ma $`16`$ liczb na słowo, zna $`17`$ słów i uczył się na zdaniach z małej gramatyki, więc to przykład, a nie czat. Słupki w trakcie drogi pokazują, co model powiedziałby, gdyby skończył w tym miejscu; po drodze bywa, że się myli.

## Do czego

- czaty i asystenci
- tłumaczenie tekstów
- podpowiadanie kodu

## Zadanie

Słowo ma dwie liczby: $`x=(1,\,3)`$, a podkrok daje $`(2,\,-2)`$. Dodaj je. Potem od obu liczb odejmij ich średnią i podziel przez ich typową odległość od średniej. Co wyjdzie?

<details>
<summary>Pokaż odpowiedź</summary>

Suma to $`(1+2,\;3-2)=(3,\,1)`$. Średnia wynosi $`2`$, więc po odjęciu mamy $`(1,\,-1)`$. Obie liczby są o $`1`$ od średniej, więc dzielimy przez $`1`$ i zostaje $`(1,\,-1)`$.

</details>

Poprzednia karta: [Kodowanie pozycji](02-positional-encoding.md) | [Spis treści](README.md)
