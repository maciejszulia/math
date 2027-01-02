# 1. Multi-head attention

## Who chases, whom and when?

![Who chases, whom and when? Here the word “chases” asks about three things. Who chases? Whom, and when? Every question has its own head. The heads read the whole sentence at the same time.](../../../media/transformer/01-multi-head.kid.en.webp)

Here the word “chases” asks about three things. Who chases? Whom, and when? Every question has its own head. The heads read the whole sentence at the same time.

**See it for real:** Look at one picture with someone. You search for animals, they search for colours.

## Several heads read a sentence at once

![Multi-head attention: The word asks three times and every head has its colour. The thicker the arc, the more attention. The answers are glued into a strip. An example: a rule sets the weights.](../../../media/transformer/01-multi-head.en.webp)

The word asks three times and every head has its colour. The thicker the arc, the more attention. The answers are glued into a strip. An example: a rule sets the weights.

## Formula

```math
\mathrm{MultiHead}(Q,K,V)=\mathrm{Concat}(\mathrm{head}_1,\ldots,\mathrm{head}_h)\,W^O
```

| Symbol | Meaning |
|---|---|
| $`Q`$ | what the word asks |
| $`K,\,V`$ | labels and content of the words |
| $`h`$ | number of heads: 3 here, 8 in the paper |
| $`W^O`$ | a table that mixes the results |

## Explanation

You read “the small dog chases the black cat today” and you know at once who chases, whom and when. The transformer has several attention heads for this. Every head has its own tables that turn the numbers of a word into a question $`Q`$, a label $`K`$ and a content $`V`$, and it finds its own weights. $`h`$ is the number of heads, $`\mathrm{Concat}`$ glues their results one after another, and $`W^O`$ mixes the glued strip into one result. The transformer paper uses $`8`$ heads of $`64`$ numbers each, $`512`$ together. The weights in the picture are an example set by a rule: a real model learns them and its heads usually do not have such clean jobs.

## Used for

- language models and chats
- translating texts
- describing images

## Exercise

There are $`8`$ heads and each gives $`64`$ numbers. How long is the glued strip? How many numbers are in the table $`W^O`$ that turns the strip into just as many numbers?

<details>
<summary>Show the answer</summary>

The strip has $`8\cdot64=512`$ numbers. The table $`W^O`$ has $`512`$ rows and $`512`$ columns, that is $`512\cdot512=262\,144`$ numbers.

</details>

[Contents](README.md) | Next card: [Positional encoding](02-positional-encoding.md)
