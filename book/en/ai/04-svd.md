# 4. SVD

## How many layers show the dragon?

![SVD: Every layer is one column times one row. A bar lights up, a layer is added and the picture gets sharper. The most important layers come first.](../../../media/ai/04-svd.en.webp)

The picture is a pile of layers, like stickers. The first layer is just a big blur. Every next one fixes less. The letter k counts the layers. At eight you can tell it is a dragon.

**See it for real:** Squint at this picture. Only the big blurs stay, like in the first layers.

## A picture is a sum of simple layers

Every layer is one column times one row. A bar lights up, a layer is added and the picture gets sharper. The most important layers come first.

## Formula

```math
A\approx{\sum}_{i=1}^{k}\,\sigma_i\,\mathbf{u}_i\mathbf{v}_i^{T}
```

| Symbol | Meaning |
|---|---|
| $`A`$ | the picture as a table of numbers |
| $`k`$ | how many layers we add |
| $`\sigma_i`$ | weight of a layer (bar) |
| $`\mathbf{u}_i`$ | column of a layer |
| $`\mathbf{v}_i^{T}`$ | row of a layer |

## Explanation

A painter starts with large patches and adds the details at the end. SVD does the same with a table of numbers $`A`$. One layer is a column $`\mathbf{u}_i`$ times a row $`\mathbf{v}_i^{T}`$: every number of the column times every number of the row. The weight $`\sigma_i`$ says how strong a layer is, and the weights are sorted from the largest. The strips beside the picture show the newest layer: darker means a larger number, the sign is left out. The sign $`\sum_{i=1}^{k}`$ tells us to add the layers from the first to the $`k`$-th. The picture here has $`320`$ rows and $`640`$ columns, which is $`204\,800`$ numbers. One layer needs only $`320+640+1=961`$ numbers, so ten layers are about $`5\,\%`$ of the whole. The picture is a fractal computed from the rule $`z\to z^2+c`$. Photos on a phone are usually stored with another method, but the idea is similar: keep what matters most.

## Used for

- data compression
- removing noise from photos
- cheaper fine-tuning of AI models

## Exercise

A picture has $`100`$ rows and $`100`$ columns. How many numbers do five SVD layers need, and what share of the full picture is that?

<details>
<summary>Show the answer</summary>

One layer is $`100`$ numbers of the column, $`100`$ of the row and one weight: $`100+100+1=201`$. Five layers are $`5\cdot201=1005`$ numbers. The full picture has $`100\cdot100=10\,000`$ numbers, so about $`10\,\%`$ is enough.

</details>

Previous card: [Matrix](03-matrix.md) | [Contents](README.md) | Next card: [Derivative](05-derivative.md)
