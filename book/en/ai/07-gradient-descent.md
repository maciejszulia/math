# 7. Gradient descent

## How do you get down without a flashlight?

![Gradient descent: Height is the error. Three balls start at one place. The small step is still on its way, the good one reaches the bottom, the big one jumps from wall to wall.](../../../media/ai/07-gradient-descent.en.webp)

It is dark and the flashlight is dead. Your feet feel which way is down. Small steps: it takes very long. Too big: you jump from side to side. A computer looks this way for its fewest mistakes.

**See it for real:** Close your eyes and find the bottom of a bowl by touch. Always go where it feels downhill.

## AI learns by walking down a slope of error

Height is the error. Three balls start at one place. The small step is still on its way, the good one reaches the bottom, the big one jumps from wall to wall.

## Formula

```math
w\leftarrow w-\eta\,\nabla L(w)
```

| Symbol | Meaning |
|---|---|
| $`w`$ | weights: where the ball is |
| $`\eta`$ | step size |
| $`\nabla L`$ | gradient: the steepest way up |

## Explanation

You stand in foggy mountains and want to reach the bottom of the valley. You cannot see it, but your feet feel where the ground is steep. So you take a step down and check again. AI does the same. The letter $`w`$ stands for its weights, the numbers it may change, and $`L(w)`$ is the error at those weights. The gradient $`\nabla L(w)`$ shows where the error grows fastest, and that is why a minus stands before it. The number $`\eta`$ (read: eta) sets the step size, and the arrow $`\leftarrow`$ means: put the new value in place of the old one. The picture is an example with two weights and a smooth valley; large language models have billions of weights and a far more rugged landscape.

## Used for

- training neural networks
- fitting a curve to measurements
- positioning robot arms

## Exercise

The error is $`L(w)=w^2`$ and its gradient is $`2w`$. Start at $`w=4`$ and take three steps with $`\eta=0.25`$. Then see what happens with $`\eta=1`$.

<details>
<summary>Show the answer</summary>

With $`\eta=0.25`$: $`4-0.25\cdot8=2`$, then $`2-0.25\cdot4=1`$, then $`1-0.25\cdot2=0.5`$. The ball gets closer to the bottom at $`w=0`$. With $`\eta=1`$: $`4-1\cdot8=-4`$, then $`-4-1\cdot(-8)=4`$. The ball jumps between $`4`$ and $`-4`$ and never lands at the bottom.

</details>

Previous card: [Chain rule](06-chain-rule.md) | [Contents](README.md) | Next card: [Neural network](08-neural-network.md)
