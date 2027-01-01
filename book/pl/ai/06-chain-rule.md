# 6. Reguła łańcuchowa

## Ile razy obróci się czwarte koło?

![Reguła łańcuchowa: Wał w robi jeden obrót. Łańcuchy niosą ruch dalej: u robi dwa obroty, y sześć, a L trzy.](../../../media/ai/06-chain-rule.pl.webp)

Kręcisz pierwszym kołem raz. Drugie kręci się dwa razy szybciej. Trzecie jeszcze trzy razy szybciej. Czwarte o połowę wolniej. Dwa razy trzy to sześć, a połowa to trzy.

**Zobacz to naprawdę:** Postaw rower do góry kołami i obróć korbę raz. Ile razy obróciło się tylne koło? Uważaj na palce.

## Przełożenia w łańcuchu się mnożą

Wał w robi jeden obrót. Łańcuchy niosą ruch dalej: u robi dwa obroty, y sześć, a L trzy.

## Wzór

```math
\frac{dL}{dw}=\frac{dL}{dy}\cdot\frac{dy}{du}\cdot\frac{du}{dw}
```

| Symbol | Znaczenie |
|---|---|
| $`\frac{du}{dw}`$ | ile razy szybciej zmienia się u niż w |
| $`\frac{dy}{du}`$ | ile razy szybciej zmienia się y niż u |
| $`\frac{dL}{dy}`$ | ile razy szybciej zmienia się L niż y |
| $`\frac{dL}{dw}`$ | wynik: ile razy szybciej zmienia się L niż w |

## Wyjaśnienie

W rowerze duża zębatka kręci małą, więc koło obraca się zwykle szybciej niż pedały. Zębatki o 16 i 8 zębach dają przełożenie $`2`$. Gdy połączysz kilka łańcuchów, ich przełożenia się mnożą. Pochodna to właśnie przełożenie: $`\frac{du}{dw}`$ mówi, ile razy szybciej zmienia się $`u`$ niż $`w`$. Tak samo $`\frac{dy}{du}`$ łączy $`y`$ z $`u`$, a $`\frac{dL}{dy}`$ łączy $`L`$ z $`y`$. Iloczyn tych trzech liczb daje $`\frac{dL}{dw}`$, czyli wpływ pierwszego wału na ostatni. Sieć neuronowa liczy tak wpływ każdej wagi $`w`$ na błąd $`L`$: idzie od błędu wstecz, warstwa po warstwie, mnoży, a wpływy różnych dróg dodaje. Nazywa się to propagacją wsteczną. Na rysunku przełożenia są stałe; w sieci zmieniają się razem z danymi i mogą być ujemne.

## Do czego

- uczenie sieci neuronowych
- przerzutki i skrzynie biegów
- przeliczanie jednostek

## Zadanie

Niech $`u=2w`$ i $`y=u^2`$. Pochodna $`u^2`$ to $`2u`$. Policz $`\frac{dy}{dw}`$ dla $`w=3`$.

<details>
<summary>Pokaż odpowiedź</summary>

Najpierw $`u=2\cdot3=6`$. Potem dwa przełożenia: $`\frac{du}{dw}=2`$ i $`\frac{dy}{du}=2\cdot6=12`$. Mnożymy: $`\frac{dy}{dw}=12\cdot2=24`$.

</details>

Poprzednia karta: [Pochodna](05-derivative.md) | [Spis treści](README.md) | Następna karta: [Spadek gradientu](07-gradient-descent.md)
