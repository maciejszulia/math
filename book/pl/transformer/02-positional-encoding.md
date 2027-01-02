# 2. Kodowanie pozycji

## Skąd program wie, kto kogo goni?

![Skąd program wie, kto kogo goni? „Pies goni kota” to nie to samo, co „kot goni psa”. Każde miejsce w zdaniu ma swoje ustawienie zegarów. Słowo dostaje zegary z miejsca, na którym stoi. Dzięki temu program może poznać kolejność słów.](../../../media/transformer/02-positional-encoding.kid.pl.webp)

„Pies goni kota” to nie to samo, co „kot goni psa”. Każde miejsce w zdaniu ma swoje ustawienie zegarów. Słowo dostaje zegary z miejsca, na którym stoi. Dzięki temu program może poznać kolejność słów.

**Zobacz to naprawdę:** Ustaw zabawki w rzędzie i zamień dwie miejscami. Zabawki te same, rząd inny.

## Miejsce w zdaniu ustawia zegary

![Kodowanie pozycji: Każde miejsce ustawia trzy wskazówki inaczej. Pies przechodzi z miejsca 1 na 3 i wskazówki się obracają. Szara wskazówka pamięta miejsce 1.](../../../media/transformer/02-positional-encoding.pl.webp)

Każde miejsce ustawia trzy wskazówki inaczej. Pies przechodzi z miejsca 1 na 3 i wskazówki się obracają. Szara wskazówka pamięta miejsce 1.

## Wzór

```math
PE(pos,2i)=\sin\left(\frac{pos}{10000^{2i/d}}\right)
```

| Symbol | Znaczenie |
|---|---|
| $`pos`$ | które to miejsce w zdaniu |
| $`i`$ | numer zegara, od 0 do 255 |
| $`d`$ | ile liczb ma wektor słowa (512) |
| $`\sin`$ | wysokość końca wskazówki |

## Wyjaśnienie

W zdaniu kolejność zmienia sens: „pies goni kota” to coś innego niż „kot goni psa”. Sama uwaga porównuje każde słowo z każdym i kolejności nie widzi. Dlatego do liczb słowa dodaje się liczby jego miejsca. $`pos`$ to numer miejsca, $`d`$ to liczba liczb w wektorze (w pracy o transformerze $`512`$), a $`i`$ to numer zegara. Zegar numer $`i`$ obraca się o $`1/10000^{2i/d}`$ radiana na każde miejsce: $`\sin`$ tego kąta daje jedną liczbę, a cosinus drugą. Przesunięcie o $`k`$ miejsc obraca każdą wskazówkę o stały kąt, więc z dwóch ustawień da się odczytać odległość słów. Rysunek pokazuje trzy zegary z $`256`$; są też modele, które kodowania pozycji uczą się same albo robią to inaczej.

## Do czego

- modele językowe i tłumacze
- rozpoznawanie mowy
- modele czytające obrazy

## Zadanie

Niech $`d=512`$ i $`i=64`$. O ile radianów na jedno miejsce obraca się ten zegar? O ile obróci się od miejsca $`1`$ do miejsca $`6`$?

<details>
<summary>Pokaż odpowiedź</summary>

Wykładnik to $`\frac{2i}{d}=\frac{128}{512}=\frac{1}{4}`$, a $`10000^{1/4}=10`$. Zegar obraca się więc o $`\frac{1}{10}`$ radiana na miejsce. Od miejsca $`1`$ do $`6`$ mija pięć miejsc, czyli $`0{,}5`$ radiana, około $`29^\circ`$.

</details>

Poprzednia karta: [Wiele głów uwagi](01-multi-head.md) | [Spis treści](README.md) | Następna karta: [Transformer](03-transformer.md)
