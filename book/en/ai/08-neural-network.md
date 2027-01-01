# 8. Neural network

## How does a computer learn from mistakes?

![Neural network: The background is the answer of the network for every place. During learning the border settles between the spirals. A thicker line is a stronger link.](../../../media/ai/08-neural-network.en.webp)

The computer draws a border between blue and orange dots. At first it goes wrong. The pink lines are its knobs. After every try it turns them a little. After 400 tries it gets every dot right.

**See it for real:** Throw paper balls into a bin. After every miss change your throw just a little. A computer learns the same way.

## It learns to bend a border between groups

The background is the answer of the network for every place. During learning the border settles between the spirals. A thicker line is a stronger link.

## Formula

```math
\mathbf{y}=\sigma(W\mathbf{x}+\mathbf{b})
```

| Symbol | Meaning |
|---|---|
| $`\mathbf{x}`$ | what enters a layer |
| $`W`$ | weights: strength of the links |
| $`\mathbf{b}`$ | shifts, one for each neuron |
| $`\sigma`$ | the function that bends |
| $`\mathbf{y}`$ | result of the layer |

## Explanation

Imagine a council where everyone hears all the voices but trusts some more than others. A neuron does the same with numbers. It takes the input $`\mathbf{x}`$, multiplies it by the weights $`W`$ and adds the shift $`\mathbf{b}`$. Then the function $`\sigma`$ bends the result; without it, any number of layers would give only a straight border. The result $`\mathbf{y}`$ is the input of the next layer. Learning means changing $`W`$ and $`\mathbf{b}`$ in small steps so that the error falls. The picture shows a real network with two layers of eight neurons and one neuron at the end, learning on an example of two spirals. We count the right answers on the same points it learned from; in practice a network is tested on new data.

## Used for

- recognising photos and speech
- translating texts
- detecting machine faults

## Exercise

Find $`\mathbf{y}`$ for $`\mathbf{x}=(1,2)`$. The first neuron has the weights $`(2,-1)`$ and the shift $`1`$, the second the weights $`(-1,1)`$ and the shift $`-3`$. The function $`\sigma`$ keeps positive numbers and turns negative ones into $`0`$.

<details>
<summary>Show the answer</summary>

First neuron: $`2\cdot1+(-1)\cdot2+1=1`$ and $`\sigma(1)=1`$. Second: $`(-1)\cdot1+1\cdot2-3=-2`$ and $`\sigma(-2)=0`$. So $`\mathbf{y}=(1,0)`$.

</details>

Previous card: [Gradient descent](07-gradient-descent.md) | [Contents](README.md) | Next card: [Attention](09-attention.md)
