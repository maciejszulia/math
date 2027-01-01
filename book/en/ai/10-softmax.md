# 10. Softmax

## Who gets the biggest piece of cake?

![Softmax: The numbers z stand still: they tell how close each word is to “dog” in a real speech model. Only the temperature T changes, and the chances follow. The strip at the bottom is always 100%.](../../../media/ai/10-softmax.en.webp)

The orange strip at the bottom is a cake. Six words share it. More points means a bigger piece. Cold: the winner takes almost everything. Hot: everybody gets almost the same.

**See it for real:** Start typing a message on a phone. The keyboard suggests the words with the best chance.

## It turns any numbers into chances

The numbers z stand still: they tell how close each word is to “dog” in a real speech model. Only the temperature T changes, and the chances follow. The strip at the bottom is always 100%.

## Formula

```math
p_i=\frac{e^{z_i/T}}{{\sum}_{j}\,e^{z_j/T}}
```

| Symbol | Meaning |
|---|---|
| $`z_i`$ | number that goes in, here a similarity |
| $`T`$ | temperature |
| $`\sum`$ | sum over all the words |
| $`p_i`$ | chance of the word |
| $`e`$ | a fixed number, about 2.718 |

## Explanation

Judges give points and you want to know what chance to give each player. Softmax does it in two steps. First it computes $`e^{z_i/T}`$: $`z_i`$ are the points, $`e\approx2.718`$ is a fixed number, and the result is always above zero and grows with the points. Then it divides each result by the sum of all of them, written $`\sum_j`$. That is why the chances $`p_i`$ add up to $`1`$, or 100%. $`T`$ is the temperature: a small one magnifies the differences and the favourite takes almost everything, a large one wipes them out. In the picture $`z_i`$ are real word similarities from a speech model, but sharing out chances among these words is only an example: the model is not choosing the next word here. The similarities were computed for English words (dog, cat, horse and so on); the labels in the Polish version are translations.

## Used for

- choosing the next word in a chat
- telling what a photo shows
- attention in language models

## Exercise

Two words have $`z_1=1`$ and $`z_2=0`$, and $`T=1`$. Find both chances. Take $`e\approx2.7`$ and remember that $`e^0=1`$.

<details>
<summary>Show the answer</summary>

The tops are $`e^{1}\approx2.7`$ and $`e^{0}=1`$. Their sum is $`3.7`$. So $`p_1\approx\frac{2.7}{3.7}\approx0.73`$ and $`p_2\approx\frac{1}{3.7}\approx0.27`$. Together $`0.73+0.27=1`$.

</details>

Previous card: [Attention](09-attention.md) | [Contents](README.md) | Next card: [Bayes' rule](11-bayes.md)
