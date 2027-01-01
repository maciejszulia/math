# 1. Wektor

## Gdzie mieszka słowo „pies”?

![Wektor: Słupki to liczby jednego słowa. Gdy się zmieniają, niebieski punkt tego słowa wędruje po mapie. Podobne słowa leżą zwykle blisko siebie. Mapa to cień 1024 liczb na dwóch osiach, więc część informacji ginie.](../../../media/ai/01-vector.pl.webp)

W grze miejsce to trzy liczby: w prawo, w przód, w górę. Komputer daje liczby także słowom. Podobne słowa mają zwykle podobne liczby. Dlatego zwierzęta stoją na mapie razem.

**Zobacz to naprawdę:** Policz kroki od drzwi do łóżka: w przód i w prawo. Te dwie liczby to wektor.

## Lista liczb to miejsce na mapie

Słupki to liczby jednego słowa. Gdy się zmieniają, niebieski punkt tego słowa wędruje po mapie. Podobne słowa leżą zwykle blisko siebie. Mapa to cień 1024 liczb na dwóch osiach, więc część informacji ginie.

## Wzór

```math
\mathbf{v}=(v_1,\,v_2,\,\dots,\,v_{1024})
```

| Symbol | Znaczenie |
|---|---|
| $`\mathbf{v}`$ | wektor: jedno słowo, jeden punkt na mapie |
| $`v_1`$ | pierwsza liczba z listy |
| $`v_{1024}`$ | ostatnia liczba z listy |

## Wyjaśnienie

Miejsce na mapie to dwie liczby: ile na wschód i ile na północ. Wektor $`\mathbf{v}`$ to taki sam zapis, tylko dłuższy. Liczba $`v_1`$ jest pierwsza na liście, $`v_2`$ druga, a $`v_{1024}`$ ostatnia. Te wektory pochodzą z prawdziwego modelu mowy Whisper, który sam ustawił liczby w czasie nauki; na rysunku każdy wektor ma długość $`1`$. Pojedyncza liczba zwykle nic nie znaczy, ale całe listy słów o podobnym znaczeniu są zwykle do siebie podobne. Są wyjątki: ryba leży tu bliżej liczby dwa niż kota. Mapy w $`1024`$ wymiarach nie da się narysować, więc rysunek pokazuje jej cień na dwóch osiach, wzdłuż których te $`24`$ słowa różnią się najbardziej. Dwie osie niosą tylko około $`25\,\%`$ różnic między słowami, reszta ginie. Wektory policzono dla słów angielskich (dog, cat, two), a polskie podpisy to tłumaczenia.

## Do czego

- słowa w modelach językowych
- wyszukiwanie po znaczeniu
- położenie i prędkość w fizyce

## Zadanie

Trzy słowa mają na przykładzie tylko po dwie liczby: $`\mathbf{a}=(1,2)`$, $`\mathbf{b}=(2,2)`$, $`\mathbf{c}=(5,5)`$. Które słowo leży najbliżej $`\mathbf{a}`$?

<details>
<summary>Pokaż odpowiedź</summary>

Odległość liczysz z twierdzenia Pitagorasa. Od $`\mathbf{a}`$ do $`\mathbf{b}`$: $`\sqrt{(2-1)^2+(2-2)^2}=1`$. Od $`\mathbf{a}`$ do $`\mathbf{c}`$: $`\sqrt{(5-1)^2+(5-2)^2}=\sqrt{25}=5`$. Najbliżej leży $`\mathbf{b}`$.

</details>

[Spis treści](README.md) | Następna karta: [Iloczyn skalarny](02-dot-product.md)
