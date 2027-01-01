# 5. Derivative

## How steep is it under your feet?

![Derivative: Two points slide together until the line only touches the curve. Then the line rides along and its steepness draws the lower graph. At the top it is zero.](../../../media/ai/05-derivative.en.webp)

The green number says how steep it is right here. Uphill: more than zero. At the top: zero, because it is flat. Downhill: less than zero. In some games you slide off when it is too steep.

**See it for real:** In a car, look at the speedometer. It says how fast the miles add up. That is a derivative.

## It tells how steep a curve is at one point

Two points slide together until the line only touches the curve. Then the line rides along and its steepness draws the lower graph. At the top it is zero.

## Formula

```math
f'(x)=\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}
```

| Symbol | Meaning |
|---|---|
| $`f`$ | the curve we ride on |
| $`h`$ | gap between the two points |
| $`\lim`$ | the value we approach |
| $`f'(x)`$ | derivative: steepness at point x |

## Explanation

A road sign that says $`8\,\%`$ means: for every $`100`$ metres across, the road climbs $`8`$ metres. So steepness is the rise divided by the gap. On a curve we take two points, $`x`$ and $`x+h`$. The rise is $`f(x+h)-f(x)`$ and the gap is $`h`$. This fraction gives the average steepness between the points. The sign $`\lim_{h\to 0}`$ tells us to make $`h`$ smaller and smaller and to write down the number that the fraction approaches. That number is the derivative $`f'(x)`$. It is positive uphill, negative downhill, and zero at a smooth top or bottom. The curve in the picture is an example: the graph of the sine.

## Used for

- speed as change of distance in time
- finding the largest profit
- training neural networks

## Exercise

Let $`f(x)=x^2`$ and $`x=3`$. Find $`\frac{f(3+h)-f(3)}{h}`$ for $`h=1`$ and for $`h=0.1`$. Which number does the result approach?

<details>
<summary>Show the answer</summary>

For $`h=1`$: $`\frac{16-9}{1}=7`$. For $`h=0.1`$: $`\frac{9.61-9}{0.1}=6.1`$. In general $`\frac{(3+h)^2-9}{h}=\frac{6h+h^2}{h}=6+h`$, so the result approaches $`6`$. So $`f'(3)=6`$.

</details>

Previous card: [SVD](04-svd.md) | [Contents](README.md) | Next card: [Chain rule](06-chain-rule.md)
