# 1. Vector

## Where does the word “dog” live?

![Vector: The bars are the numbers of one word. As they change, the blue point of the word travels over the map. Similar words usually lie close together. The map is a shadow of 1024 numbers on two axes, so some information is lost.](../../../media/ai/01-vector.en.webp)

In a game a place is three numbers: right, forward, up. A computer gives numbers to words too. Similar words usually have similar numbers. So the animals stand together on the map.

**See it for real:** Count the steps from your door to your bed, forward and right. Those two numbers are a vector.

## A list of numbers is a place on a map

The bars are the numbers of one word. As they change, the blue point of the word travels over the map. Similar words usually lie close together. The map is a shadow of 1024 numbers on two axes, so some information is lost.

## Formula

```math
\mathbf{v}=(v_1,\,v_2,\,\dots,\,v_{1024})
```

| Symbol | Meaning |
|---|---|
| $`\mathbf{v}`$ | vector: one word, one point on the map |
| $`v_1`$ | first number of the list |
| $`v_{1024}`$ | last number of the list |

## Explanation

A place on a map is two numbers: how far east and how far north. A vector $`\mathbf{v}`$ is the same kind of record, only longer. The number $`v_1`$ is first on the list, $`v_2`$ is second and $`v_{1024}`$ is last. These vectors come from a real speech model, Whisper, which set the numbers itself while learning; in the picture every vector has length $`1`$. A single number usually means nothing, but whole lists of words with similar meaning are usually alike. There are exceptions: here fish lies closer to two than to cat. Nobody can draw a map in $`1024`$ dimensions, so the picture shows its shadow on the two axes along which these $`24`$ words differ most. The two axes carry only about $`25\,\%`$ of the differences between the words; the rest is lost. The vectors belong to English words; the Polish version of this card shows translations.

## Used for

- words in language models
- search by meaning
- position and velocity in physics

## Exercise

In this example three words have only two numbers each: $`\mathbf{a}=(1,2)`$, $`\mathbf{b}=(2,2)`$, $`\mathbf{c}=(5,5)`$. Which word lies closest to $`\mathbf{a}`$?

<details>
<summary>Show the answer</summary>

The distance comes from the Pythagorean theorem. From $`\mathbf{a}`$ to $`\mathbf{b}`$: $`\sqrt{(2-1)^2+(2-2)^2}=1`$. From $`\mathbf{a}`$ to $`\mathbf{c}`$: $`\sqrt{(5-1)^2+(5-2)^2}=\sqrt{25}=5`$. The closest one is $`\mathbf{b}`$.

</details>

[Contents](README.md) | Next card: [Dot product](02-dot-product.md)
