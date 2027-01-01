# 7. Spadek gradientu

## Jak zejść w dolinę bez latarki?

![Spadek gradientu: Wysokość to błąd. Trzy kulki ruszają z jednego miejsca. Mały krok zostaje w drodze, dobry trafia na dno, a za duży skacze od ściany do ściany.](../../../media/ai/07-gradient-descent.pl.webp)

Jest ciemno, a latarka nie działa. Stopy czują, gdzie jest w dół. Małe kroki: idziesz bardzo długo. Za duże: skaczesz z boku na bok. Komputer tak szuka miejsca, gdzie ma najmniej błędów.

**Zobacz to naprawdę:** Zamknij oczy i znajdź palcem dno miski. Idź zawsze tam, gdzie czujesz w dół.

## Tak uczy się AI: schodzi po zboczu błędu

Wysokość to błąd. Trzy kulki ruszają z jednego miejsca. Mały krok zostaje w drodze, dobry trafia na dno, a za duży skacze od ściany do ściany.

## Wzór

```math
w\leftarrow w-\eta\,\nabla L(w)
```

| Symbol | Znaczenie |
|---|---|
| $`w`$ | wagi, czyli miejsce kulki |
| $`\eta`$ | wielkość kroku |
| $`\nabla L`$ | gradient: kierunek najszybszego wzrostu błędu |

## Wyjaśnienie

Stoisz w górach we mgle i chcesz zejść na dno doliny. Nie widzisz dna, ale czujesz pod stopami, gdzie jest stromo. Robisz więc krok w dół i sprawdzasz znowu. AI robi to samo. Litera $`w`$ to jej wagi, czyli liczby, które może zmieniać, a $`L(w)`$ to błąd przy tych wagach. Gradient $`\nabla L(w)`$ pokazuje, w którą stronę błąd rośnie najszybciej, dlatego przed nim stoi minus. Liczba $`\eta`$ (czytaj: eta) ustala wielkość kroku, a strzałka $`\leftarrow`$ znaczy: wstaw nową wartość w miejsce starej. Rysunek ma dwie wagi i gładką dolinę na przykładzie; duże modele językowe mają miliardy wag i dużo bardziej pofałdowany krajobraz.

## Do czego

- uczenie sieci neuronowych
- dopasowanie krzywej do pomiarów
- ustawianie ramion robota

## Zadanie

Błąd to $`L(w)=w^2`$, a jego gradient to $`2w`$. Zacznij od $`w=4`$ i zrób trzy kroki z $`\eta=0{,}25`$. Potem sprawdź, co się dzieje przy $`\eta=1`$.

<details>
<summary>Pokaż odpowiedź</summary>

Przy $`\eta=0{,}25`$: $`4-0{,}25\cdot8=2`$, potem $`2-0{,}25\cdot4=1`$, potem $`1-0{,}25\cdot2=0{,}5`$. Kulka zbliża się do dna w $`w=0`$. Przy $`\eta=1`$: $`4-1\cdot8=-4`$, potem $`-4-1\cdot(-8)=4`$. Kulka skacze między $`4`$ i $`-4`$ i nigdy nie trafia na dno.

</details>

Poprzednia karta: [Reguła łańcuchowa](06-chain-rule.md) | [Spis treści](README.md) | Następna karta: [Sieć neuronowa](08-neural-network.md)
