# 11. Twierdzenie Bayesa

## Wykrywacz pika. Czy to potwór?

![Wykrywacz pika. Czy to potwór? W magazynie stoi 1000 skrzynek, a w 20 siedzi potwór. Wykrywacz czasem się myli. Pika przy 67 skrzynkach, a potwór jest tylko w 18. Większość piknięć to pomyłka.](../../../media/ai/11-bayes.kid.pl.webp)

W magazynie stoi 1000 skrzynek, a w 20 siedzi potwór. Wykrywacz czasem się myli. Pika przy 67 skrzynkach, a potwór jest tylko w 18. Większość piknięć to pomyłka.

**Zobacz to naprawdę:** Czujnik dymu piszczy, gdy przypalisz tosta. Zwykle to nie pożar, ale zawsze zawołaj dorosłego.

## Dodatni wynik testu to jeszcze nie choroba

![Twierdzenie Bayesa: Każda kropka to jedna osoba. Test zaznacza wyniki dodatnie, a te osoby wychodzą z tłumu. Zdrowych jest wśród nich więcej niż chorych. To przykład: choruje 2 % osób, test wykrywa 90 % chorych i myli się u 5 % zdrowych.](../../../media/ai/11-bayes.pl.webp)

Każda kropka to jedna osoba. Test zaznacza wyniki dodatnie, a te osoby wychodzą z tłumu. Zdrowych jest wśród nich więcej niż chorych. To przykład: choruje 2 % osób, test wykrywa 90 % chorych i myli się u 5 % zdrowych.

## Wzór

```math
P(A|B)=\frac{P(B|A)\,P(A)}{P(B)}
```

| Symbol | Znaczenie |
|---|---|
| $`A`$ | osoba jest chora |
| $`B`$ | wynik testu jest dodatni |
| $`P(A)`$ | szansa choroby przed testem |
| $`P(A\vert B)`$ | szansa choroby, gdy wynik jest dodatni |

## Wyjaśnienie

Czujnik dymu piszczy częściej od tostera niż od pożaru, bo tosty robisz co dzień, a pożar jest rzadki. Z testem na rzadką chorobę jest tak samo. Na przykładzie choruje 2 % osób, test wykrywa 90 % chorych i myli się u 5 % zdrowych. $`A`$ znaczy „osoba jest chora”, a $`B`$ znaczy „wynik jest dodatni”. $`P`$ to szansa, a kreska w $`P(A|B)`$ znaczy „gdy już wiemy, że”. Licznik $`P(B|A)\,P(A)`$ to chorzy z wynikiem dodatnim: 18 osób z tysiąca. Mianownik $`P(B)`$ to wszystkie wyniki dodatnie: 18 chorych i 49 zdrowych, razem 67 osób. To uproszczony przykład, a nie opis prawdziwego testu: o zdrowiu rozmawia się z lekarzem, a wynik dodatni zwykle prowadzi do drugiego badania.

## Do czego

- ocena wyniku testu
- filtr spamu w poczcie
- poprawianie prognozy po nowej informacji

## Zadanie

Inna choroba dotyka 10 % osób. Test wykrywa 90 % chorych i myli się u 10 % zdrowych. Wynik jest dodatni. Jaka jest szansa choroby? Policz na 100 osobach.

<details>
<summary>Pokaż odpowiedź</summary>

Na 100 osób choruje $`10`$, a zdrowych jest $`90`$. Test wykrywa $`0{,}9\cdot10=9`$ chorych i myli się u $`0{,}1\cdot90=9`$ zdrowych. Wyników dodatnich jest $`9+9=18`$, więc $`P(A|B)=\frac{9}{18}=\frac{1}{2}`$. To tyle, co rzut monetą.

</details>

Poprzednia karta: [Softmax](10-softmax.md) | [Spis treści](README.md) | Następna karta: [Entropia](12-entropy.md)
