# 2. Dot product

## How does the monster know it sees you?

![How does the monster know it sees you? Blue arrow: the monster looks there. Orange arrow: you are there. The game checks how well the arrows agree. More than a half and nothing hides you? The monster sees you. The headcrab in Half-Life does it too.](../../../media/ai/02-dot-product.kid.en.webp)

Blue arrow: the monster looks there. Orange arrow: you are there. The game checks how well the arrows agree. More than a half and nothing hides you? The monster sees you. The headcrab in Half-Life does it too.

**See it for real:** Look straight ahead and hold a finger by your ear. Move it forward until you see it. That is the edge of your view.

## It joins the lengths and agreement of two arrows

![Dot product: Arrow b turns and its shadow on the line of a grows and shrinks. On the right, word pairs from a real speech model. Words with similar meaning are usually higher.](../../../media/ai/02-dot-product.en.webp)

Arrow b turns and its shadow on the line of a grows and shrinks. On the right, word pairs from a real speech model. Words with similar meaning are usually higher.

## Formula

```math
\mathbf{a}\cdot\mathbf{b}=|\mathbf{a}|\,|\mathbf{b}|\,\cos\theta
```

| Symbol | Meaning |
|---|---|
| $`\mathbf{a}`$ | first vector |
| $`\mathbf{b}`$ | second vector |
| $`\theta`$ | angle between them |
| $`\cos\theta`$ | agreement of directions, −1 to 1 |

## Explanation

The dot product multiplies two vectors and gives one number. There are two ways to get it. From the numbers: $`\mathbf{a}\cdot\mathbf{b}=a_1b_1+a_2b_2+\dots`$ From the picture: the length of $`\mathbf{a}`$ times the shadow that $`\mathbf{b}`$ casts on the line of $`\mathbf{a}`$, with a minus when the shadow falls opposite to $`\mathbf{a}`$. Both ways agree. Arrows that point the same way have $`\cos\theta=1`$, perpendicular ones $`0`$, opposite ones $`-1`$. A language model keeps every word as a vector, so the same sum tells it which words are close to each other.

## Used for

- finding similar texts and photos
- recommending films and music
- work done by a force

## Exercise

Find $`\mathbf{a}\cdot\mathbf{b}`$ and $`\cos\theta`$ for $`\mathbf{a}=(3,4)`$ and $`\mathbf{b}=(4,3)`$.

<details>
<summary>Show the answer</summary>

$`\mathbf{a}\cdot\mathbf{b}=3\cdot4+4\cdot3=24`$. Both lengths are $`5`$, so $`\cos\theta=\frac{24}{5\cdot5}=0.96`$. The arrows point almost the same way.

</details>

Previous card: [Vector](01-vector.md) | [Contents](README.md) | Next card: [Matrix](03-matrix.md)
