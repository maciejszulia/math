# 11. Bayes' rule

## The detector beeps. Is it a monster?

![The detector beeps. Is it a monster? There are 1000 crates, and a monster hides in 20 of them. The detector is sometimes wrong. It beeps at 67 crates, but only 18 hide a monster. Most beeps are a mistake.](../../../media/ai/11-bayes.kid.en.webp)

There are 1000 crates, and a monster hides in 20 of them. The detector is sometimes wrong. It beeps at 67 crates, but only 18 hide a monster. Most beeps are a mistake.

**See it for real:** A smoke alarm beeps when you burn toast. Usually it is not a fire, but always call a grown-up.

## A positive test is not yet an illness

![Bayes' rule: Every dot is one person. The test marks the positive results and those people step out of the crowd. More of them are healthy than ill. An example: 2% of people are ill, the test finds 90% of the ill and is wrong for 5% of the healthy.](../../../media/ai/11-bayes.en.webp)

Every dot is one person. The test marks the positive results and those people step out of the crowd. More of them are healthy than ill. An example: 2% of people are ill, the test finds 90% of the ill and is wrong for 5% of the healthy.

## Formula

```math
P(A|B)=\frac{P(B|A)\,P(A)}{P(B)}
```

| Symbol | Meaning |
|---|---|
| $`A`$ | the person is ill |
| $`B`$ | the test is positive |
| $`P(A)`$ | chance of illness before the test |
| $`P(A\vert B)`$ | chance of illness given a positive test |

## Explanation

A smoke alarm beeps at the toaster more often than at a fire, because you make toast every day and fires are rare. A test for a rare illness works the same way. In this example 2% of people are ill, the test finds 90% of them and is wrong for 5% of the healthy. $`A`$ means “the person is ill” and $`B`$ means “the test is positive”. $`P`$ is a chance, and the bar in $`P(A|B)`$ means “when we already know that”. The top, $`P(B|A)\,P(A)`$, is the ill people with a positive test: 18 in a thousand. The bottom, $`P(B)`$, is every positive test: 18 ill and 49 healthy, 67 people together. This is a simplified example and not a description of a real test: health is a matter for a doctor, and a positive result usually leads to a second examination.

## Used for

- reading a test result
- spam filters in e-mail
- updating a forecast after new information

## Exercise

Another illness affects 10% of people. The test finds 90% of the ill and is wrong for 10% of the healthy. The result is positive. What is the chance of illness? Count it on 100 people.

<details>
<summary>Show the answer</summary>

Out of 100 people $`10`$ are ill and $`90`$ are healthy. The test finds $`0.9\cdot10=9`$ of the ill and is wrong for $`0.1\cdot90=9`$ of the healthy. There are $`9+9=18`$ positive results, so $`P(A|B)=\frac{9}{18}=\frac{1}{2}`$. The same as tossing a coin.

</details>

Previous card: [Softmax](10-softmax.md) | [Contents](README.md) | Next card: [Entropy](12-entropy.md)
