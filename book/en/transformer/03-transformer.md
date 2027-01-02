# 3. Transformer

## How does a computer guess the next word?

![Transformer: The strip is 16 numbers of the last word. It rides through six identical blocks and changes colours. On the right the chances of the next word change.](../../../media/transformer/03-transformer.en.webp)

Words enter at the bottom of a tower of six blocks. In every block the computer looks at the words and counts. At the top it says which word comes next. After “the cat chases” it mostly picks “mouse”.

**See it for real:** Finish the sentence: “the cat chases…”. Which word came to your mind?

## One block, stacked six times

The strip is 16 numbers of the last word. It rides through six identical blocks and changes colours. On the right the chances of the next word change.

## Formula

```math
x\leftarrow\mathrm{LayerNorm}(x+\mathrm{Sublayer}(x))
```

| Symbol | Meaning |
|---|---|
| $`x`$ | the numbers of one word |
| $`\mathrm{Sublayer}`$ | attention or a small network |
| $`+`$ | the new is added to the old |
| $`\mathrm{LayerNorm}`$ | evens out the scale |

## Explanation

In a tower of identical blocks each one improves what it got from the block below. At the start every word gets numbers $`x`$ and a mark of its place. Every block has two sublayers $`\mathrm{Sublayer}`$: attention, where a word looks at the words before it (so it is in models that write text), and a small neural network. After each one the result is added to the old $`x`$, and $`\mathrm{LayerNorm}`$ evens out the scale of the numbers. The arrow $`\leftarrow`$ means: put the new in place of the old. The transformer paper has $`6`$ blocks and $`512`$ numbers per word. Our model has $`16`$ numbers per word, knows $`17`$ words and learned from the sentences of a small grammar, so it is an example and not a chat. The bars on the way show what the model would say if it stopped there; on the way it can be wrong.

## Used for

- chats and assistants
- translating texts
- suggesting code

## Exercise

A word has two numbers, $`x=(1,\,3)`$, and a sublayer gives $`(2,\,-2)`$. Add them. Then subtract their mean from both and divide by their typical distance from the mean. What comes out?

<details>
<summary>Show the answer</summary>

The sum is $`(1+2,\;3-2)=(3,\,1)`$. The mean is $`2`$, so after subtracting we have $`(1,\,-1)`$. Both numbers are $`1`$ away from the mean, so we divide by $`1`$ and $`(1,\,-1)`$ stays.

</details>

Previous card: [Positional encoding](02-positional-encoding.md) | [Contents](README.md)
