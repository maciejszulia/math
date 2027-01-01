# 12. Entropy

## How many questions find the monster?

![How many questions find the monster? A monster stands on one of eight fields. You only hear “yes” or “no”. Ask: is it in the left half? Every answer cuts away half of the fields. After three questions one field is left.](../../../media/ai/12-entropy.kid.en.webp)

A monster stands on one of eight fields. You only hear “yes” or “no”. Ask: is it in the left half? Every answer cuts away half of the fields. After three questions one field is left.

**See it for real:** Somebody thinks of a number from 1 to 8. Ask: is it more than 4? Three such questions are always enough.

## It counts yes-or-no questions

![Entropy: One of eight fields hides an object. The bars are the chances of the fields. Green strips show which fields are left after each question. The more even the chances, the more questions and the higher H.](../../../media/ai/12-entropy.en.webp)

One of eight fields hides an object. The bars are the chances of the fields. Green strips show which fields are left after each question. The more even the chances, the more questions and the higher H.

## Formula

```math
H=-{\sum}_{i}\,p_i\,\log_2 p_i
```

| Symbol | Meaning |
|---|---|
| $`H`$ | entropy in bits: the average number of questions |
| $`p_i`$ | chance of a field |
| $`\log_2`$ | how many halvings it takes |
| $`\sum`$ | sum over all the fields |

## Explanation

Somebody hid a key in one of eight boxes and you may only ask yes-or-no questions. When you know where the key is, you need no questions. When every box has the same chance, you ask: “is it in the left half?”. That leaves 4 boxes, then 2, then 1, so it is always three questions. In the formula $`p_i`$ is the chance of field number $`i`$, and $`-\log_2 p_i`$ is the number of questions for that field: a chance of $`\frac{1}{2}`$ gives 1, $`\frac{1}{4}`$ gives 2, $`\frac{1}{8}`$ gives 3. The sign $`\sum`$ tells you to add these numbers, each weighted by its chance. The result $`H`$ is the average number of questions and its unit is the bit. The chances in the picture are chosen so that the questions split them exactly in half; with other chances the best plan of questions needs between $`H`$ and $`H+1`$ questions on average.

## Used for

- training language models
- packing files, for example ZIP
- strength of random passwords

## Exercise

Three fields have the chances $`\frac{1}{2}`$, $`\frac{1}{4}`$ and $`\frac{1}{4}`$. How many questions do you need on average?

<details>
<summary>Show the answer</summary>

The field with chance $`\frac{1}{2}`$ takes one question, and the fields with chance $`\frac{1}{4}`$ take two. The average is $`H=\frac{1}{2}\cdot1+\frac{1}{4}\cdot2+\frac{1}{4}\cdot2=1.5`$. Ask about the field with the largest chance first.

</details>

Previous card: [Bayes' rule](11-bayes.md) | [Contents](README.md)
