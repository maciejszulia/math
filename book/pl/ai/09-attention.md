# 9. Uwaga (attention)

## Na które słowo patrzy komputer?

![Uwaga (attention): Słowo u góry pyta wszystkie sześć, także siebie. Im szersze pasmo, tym więcej treści płynie. Cały wiersz daje 100 %, a procenty są zaokrąglone. To uproszczenie: bez uczonych macierzy.](../../../media/ai/09-attention.pl.webp)

Słowo u góry pyta: kto do mnie pasuje? Gruba wstążka: patrzę na to słowo mocno. Cienka: prawie nie patrzę. Matka patrzy na siebie i na ojca. Tak komputer zbiera podpowiedzi.

**Zobacz to naprawdę:** Przeczytaj: kot wypił mleko, bo było smaczne. Co było smaczne? Żeby odpowiedzieć, trzeba spojrzeć na inne słowo.

## Każde słowo pyta: kto do mnie pasuje?

Słowo u góry pyta wszystkie sześć, także siebie. Im szersze pasmo, tym więcej treści płynie. Cały wiersz daje 100 %, a procenty są zaokrąglone. To uproszczenie: bez uczonych macierzy.

## Wzór

```math
\mathrm{softmax}\!\left(\frac{QK^{T}}{\sqrt{d}}\right)V
```

| Symbol | Znaczenie |
|---|---|
| $`Q`$ | słowo, które pyta |
| $`K`$ | słowa, które odpowiadają |
| $`V`$ | treść, którą pytający zbiera |
| $`d`$ | ile liczb ma wektor (1024) |

## Wyjaśnienie

Na zebraniu pytasz wszystkich o radę, ale najwięcej bierzesz od osoby, która zna się na Twojej sprawie. Uwaga działa tak samo. Pytające słowo $`Q`$ liczy iloczyn skalarny z każdym słowem $`K`$, czyli mierzy, jak bardzo do siebie pasują. Dzielenie przez $`\sqrt{d}`$ trzyma te wyniki w rozsądnych granicach. Softmax zamienia je na wagi, które razem dają $`100\,\%`$. Na końcu słowo zbiera treści $`V`$: od każdego tyle, ile wynosi waga. Rysunek upraszcza rzecz: wektory są prawdziwe, ale każde słowo pyta własnym wektorem, a w modelu $`Q`$, $`K`$ i $`V`$ powstają przez trzy uczone macierze. Skalę wybraliśmy sami: każdy wektor ma tu długość $`12`$, a $`\sqrt{1024}=32`$. Przy długości $`1`$ wszystkie wagi wyszłyby prawie równe. Wektory policzono dla słów angielskich (mother, dog, six), a polskie podpisy to tłumaczenia.

## Do czego

- modele językowe i czaty
- tłumaczenie tekstów
- opisywanie obrazów

## Zadanie

Słowo pyta dwa słowa. Po funkcji wykładniczej wyniki to $`3`$ i $`1`$, a treści to $`V_1=10`$ i $`V_2=2`$. Policz wagi i to, co słowo zbierze.

<details>
<summary>Pokaż odpowiedź</summary>

Suma wyników to $`3+1=4`$, więc wagi to $`\frac{3}{4}`$ i $`\frac{1}{4}`$. Słowo zbiera $`\frac{3}{4}\cdot10+\frac{1}{4}\cdot2=7{,}5+0{,}5=8`$.

</details>

Poprzednia karta: [Sieć neuronowa](08-neural-network.md) | [Spis treści](README.md) | Następna karta: [Softmax](10-softmax.md)
