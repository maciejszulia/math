# 10. Softmax

## Kto dostanie najwięcej tortu?

![Softmax: Liczby z stoją w miejscu: mówią, jak blisko słowa „pies” leży każde słowo w prawdziwym modelu mowy. Zmienia się tylko temperatura T, a z nią szanse. Pasek na dole ma zawsze 100 %.](../../../media/ai/10-softmax.pl.webp)

Pomarańczowy pasek na dole to tort. Dzieli się nim sześć słów. Kto ma więcej punktów, dostaje większy kawałek. Zimno: zwycięzca bierze prawie wszystko. Gorąco: każdy dostaje prawie tyle samo.

**Zobacz to naprawdę:** Zacznij pisać wiadomość na telefonie. Klawiatura podpowiada słowa, które mają największą szansę.

## Zamienia liczby na szanse

Liczby z stoją w miejscu: mówią, jak blisko słowa „pies” leży każde słowo w prawdziwym modelu mowy. Zmienia się tylko temperatura T, a z nią szanse. Pasek na dole ma zawsze 100 %.

## Wzór

```math
p_i=\frac{e^{z_i/T}}{{\sum}_{j}\,e^{z_j/T}}
```

| Symbol | Znaczenie |
|---|---|
| $`z_i`$ | liczba na wejściu, tu podobieństwo słowa |
| $`T`$ | temperatura |
| $`\sum`$ | suma po wszystkich słowach |
| $`p_i`$ | szansa słowa |
| $`e`$ | stała liczba, ok. 2,718 |

## Wyjaśnienie

Sędziowie dają punkty, a Ty chcesz wiedzieć, jaką szansę dać każdemu zawodnikowi. Softmax robi to w dwóch krokach. Najpierw liczy $`e^{z_i/T}`$: $`z_i`$ to punkty, $`e\approx2{,}718`$ to stała liczba, a wynik jest zawsze większy od zera i rośnie razem z punktami. Potem dzieli każdy wynik przez sumę wszystkich, którą oznacza $`\sum_j`$. Dlatego szanse $`p_i`$ dają razem $`1`$, czyli 100 %. $`T`$ to temperatura: mała powiększa różnice i prawie całą szansę dostaje faworyt, a duża je ściera. Na rysunku $`z_i`$ to prawdziwe podobieństwa słów z modelu mowy, ale sam podział szans jest na przykładzie: ten model nie wybiera tu następnego słowa w zdaniu. Podobieństwa policzono dla słów angielskich (dog, cat, horse i dalej), a polskie podpisy to tłumaczenia.

## Do czego

- wybór następnego słowa w czacie
- rozpoznawanie, co jest na zdjęciu
- uwaga w modelach językowych

## Zadanie

Dwa słowa mają $`z_1=1`$ i $`z_2=0`$, a $`T=1`$. Policz obie szanse. Przyjmij $`e\approx2{,}7`$ i pamiętaj, że $`e^0=1`$.

<details>
<summary>Pokaż odpowiedź</summary>

Liczniki to $`e^{1}\approx2{,}7`$ i $`e^{0}=1`$. Ich suma to $`3{,}7`$. Zatem $`p_1\approx\frac{2{,}7}{3{,}7}\approx0{,}73`$ i $`p_2\approx\frac{1}{3{,}7}\approx0{,}27`$. Razem $`0{,}73+0{,}27=1`$.

</details>

Poprzednia karta: [Uwaga (attention)](09-attention.md) | [Spis treści](README.md) | Następna karta: [Twierdzenie Bayesa](11-bayes.md)
