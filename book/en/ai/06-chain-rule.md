# 6. Chain rule

## How many times does the fourth wheel turn?

![Chain rule: Shaft w makes one turn. The chains carry the motion on: u makes two turns, y makes six and L makes three.](../../../media/ai/06-chain-rule.en.webp)

You turn the first wheel once. The second one spins two times faster. The third one three times faster again. The fourth one half as fast. Two times three is six, and half is three.

**See it for real:** Put a bicycle upside down and turn the pedals once. How many times did the back wheel turn? Mind your fingers.

## Gear ratios along a chain multiply

Shaft w makes one turn. The chains carry the motion on: u makes two turns, y makes six and L makes three.

## Formula

```math
\frac{dL}{dw}=\frac{dL}{dy}\cdot\frac{dy}{du}\cdot\frac{du}{dw}
```

| Symbol | Meaning |
|---|---|
| $`\frac{du}{dw}`$ | how many times faster u changes than w |
| $`\frac{dy}{du}`$ | how many times faster y changes than u |
| $`\frac{dL}{dy}`$ | how many times faster L changes than y |
| $`\frac{dL}{dw}`$ | the result: how many times faster L changes than w |

## Explanation

On a bicycle a large sprocket drives a small one, so the wheel usually turns faster than the pedals. Sprockets with 16 and 8 teeth give the ratio $`2`$. When you join several chains, their ratios multiply. A derivative is such a ratio: $`\frac{du}{dw}`$ tells how many times faster $`u`$ changes than $`w`$. In the same way $`\frac{dy}{du}`$ links $`y`$ with $`u`$, and $`\frac{dL}{dy}`$ links $`L`$ with $`y`$. The product of the three numbers gives $`\frac{dL}{dw}`$, the effect of the first shaft on the last. A neural network finds the effect of every weight $`w`$ on the error $`L`$ this way: it goes back from the error, layer by layer, multiplies, and adds up the different paths. This is called backpropagation. The ratios in the picture are constant; in a network they change with the data and can be negative.

## Used for

- training neural networks
- bicycle gears and gearboxes
- converting units

## Exercise

Let $`u=2w`$ and $`y=u^2`$. The derivative of $`u^2`$ is $`2u`$. Find $`\frac{dy}{dw}`$ for $`w=3`$.

<details>
<summary>Show the answer</summary>

First $`u=2\cdot3=6`$. Then the two ratios: $`\frac{du}{dw}=2`$ and $`\frac{dy}{du}=2\cdot6=12`$. Multiply: $`\frac{dy}{dw}=12\cdot2=24`$.

</details>

Previous card: [Derivative](05-derivative.md) | [Contents](README.md) | Next card: [Gradient descent](07-gradient-descent.md)
