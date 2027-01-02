# 2. Positional encoding

## How does a program know who chases whom?

![How does a program know who chases whom? “Dog chases cat” is not the same as “cat chases dog”. Every place in a sentence sets the clocks its own way. A word gets the clocks of the place where it stands. This lets the program tell the order of words.](../../../media/transformer/02-positional-encoding.kid.en.webp)

“Dog chases cat” is not the same as “cat chases dog”. Every place in a sentence sets the clocks its own way. A word gets the clocks of the place where it stands. This lets the program tell the order of words.

**See it for real:** Line up some toys and swap two of them. Same toys, different row.

## The place in a sentence sets the clocks

![Positional encoding: Every place sets the three hands in its own way. The dog moves from place 1 to place 3 and the hands turn. The grey hand remembers place 1.](../../../media/transformer/02-positional-encoding.en.webp)

Every place sets the three hands in its own way. The dog moves from place 1 to place 3 and the hands turn. The grey hand remembers place 1.

## Formula

```math
PE(pos,2i)=\sin\left(\frac{pos}{10000^{2i/d}}\right)
```

| Symbol | Meaning |
|---|---|
| $`pos`$ | which place in the sentence |
| $`i`$ | number of the clock, 0 to 255 |
| $`d`$ | numbers in a word vector (512) |
| $`\sin`$ | height of the tip of the hand |

## Explanation

In a sentence the order changes the meaning: “dog chases cat” is not “cat chases dog”. Attention alone compares every word with every word and does not see the order. So numbers of the place are added to the numbers of the word. $`pos`$ is the number of the place, $`d`$ is how many numbers a vector has ($`512`$ in the transformer paper), and $`i`$ is the number of the clock. Clock number $`i`$ turns by $`1/10000^{2i/d}`$ radians for every place: the $`\sin`$ of that angle gives one number and the cosine another. Moving by $`k`$ places turns every hand by a fixed angle, so two settings tell how far apart two words are. The picture shows three clocks out of $`256`$; some models learn the position code themselves or do it in another way.

## Used for

- language models and translators
- speech recognition
- models that read images

## Exercise

Let $`d=512`$ and $`i=64`$. By how many radians per place does this clock turn? By how much does it turn from place $`1`$ to place $`6`$?

<details>
<summary>Show the answer</summary>

The exponent is $`\frac{2i}{d}=\frac{128}{512}=\frac{1}{4}`$, and $`10000^{1/4}=10`$. So the clock turns $`\frac{1}{10}`$ radian per place. From place $`1`$ to place $`6`$ there are five places, that is $`0.5`$ radian, about $`29^\circ`$.

</details>

Previous card: [Multi-head attention](01-multi-head.md) | [Contents](README.md) | Next card: [Transformer](03-transformer.md)
