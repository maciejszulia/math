# 9. Attention

## Which word is the computer looking at?

![Attention: The word at the top asks all six, itself included. The wider the band, the more content flows. A whole row gives 100%; the percentages are rounded. This is simplified: no learned matrices.](../../../media/ai/09-attention.en.webp)

The word at the top asks: who fits me? A thick ribbon: I look hard at this word. A thin one: I hardly look. Mother looks at herself and at father. This way the computer collects hints.

**See it for real:** Read this: the cat drank the milk because it was tasty. What was tasty? To answer, you look at another word.

## Every word asks: who fits me?

The word at the top asks all six, itself included. The wider the band, the more content flows. A whole row gives 100%; the percentages are rounded. This is simplified: no learned matrices.

## Formula

```math
\mathrm{softmax}\!\left(\frac{QK^{T}}{\sqrt{d}}\right)V
```

| Symbol | Meaning |
|---|---|
| $`Q`$ | the word that asks |
| $`K`$ | the words that answer |
| $`V`$ | the content the asker collects |
| $`d`$ | numbers in a vector (1024) |

## Explanation

In a meeting you ask everybody for advice, but you take most from the person who knows your problem. Attention works the same way. The asking word $`Q`$ takes the dot product with every word $`K`$, so it measures how well they fit. Dividing by $`\sqrt{d}`$ keeps the results in a reasonable range. Softmax turns them into weights that add up to $`100\,\%`$. At the end the word collects the contents $`V`$: from each word as much as its weight says. The picture is simplified: the vectors are real, but every word asks with its own vector, while in a model $`Q`$, $`K`$ and $`V`$ come from three learned matrices. We chose the scale ourselves: every vector here has length $`12`$, and $`\sqrt{1024}=32`$. With length $`1`$ all the weights would be almost equal. The vectors belong to English words; the Polish version of this card shows translations.

## Used for

- language models and chats
- translating texts
- describing images

## Exercise

A word asks two words. After the exponential function the results are $`3`$ and $`1`$, and the contents are $`V_1=10`$ and $`V_2=2`$. Find the weights and what the word collects.

<details>
<summary>Show the answer</summary>

The results add up to $`3+1=4`$, so the weights are $`\frac{3}{4}`$ and $`\frac{1}{4}`$. The word collects $`\frac{3}{4}\cdot10+\frac{1}{4}\cdot2=7.5+0.5=8`$.

</details>

Previous card: [Neural network](08-neural-network.md) | [Contents](README.md) | Next card: [Softmax](10-softmax.md)
