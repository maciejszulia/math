# 3. Matrix

## What turns the world with your mouse?

![Matrix: Only two arrows change. The grid and the letter F follow them. The determinant without its sign tells how many times the green area changes; a minus means a mirror image. When the letter goes flat, it is 0.](../../../media/ai/03-matrix.en.webp)

You move the mouse and the whole view turns. A small table of numbers does it. One table turns, another stretches, another tilts. Watch the green letter F: that is the table at work.

**See it for real:** Zoom a photo on a phone with two fingers. The phone uses just such a table.

## Two arrows move the whole plane

Only two arrows change. The grid and the letter F follow them. The determinant without its sign tells how many times the green area changes; a minus means a mirror image. When the letter goes flat, it is 0.

## Formula

```math
A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2
```

| Symbol | Meaning |
|---|---|
| $`A`$ | matrix: a table of numbers |
| $`\mathbf{a}_1`$ | first column: the new horizontal arrow |
| $`\mathbf{a}_2`$ | second column: the new vertical arrow |
| $`\mathbf{x}`$ | any point, here: a point of the letter F |

## Explanation

Think of a grid drawn on a sheet of rubber. When you pull the rubber, the drawing changes with the squares. A matrix $`A`$ is a recipe for such a move. The first column $`\mathbf{a}_1`$ says where the horizontal arrow $`(1,0)`$ lands. The second column $`\mathbf{a}_2`$ says where the vertical arrow $`(0,1)`$ lands. The point $`\mathbf{x}=(x_1,x_2)`$ lies $`x_1`$ steps along the first arrow and $`x_2`$ steps along the second. After the move the number of steps is the same and only the arrows are new, so $`A\,\mathbf{x}=x_1\,\mathbf{a}_1+x_2\,\mathbf{a}_2`$. The determinant without its sign says how many times the area of a shape changes. When it is $`0`$, the plane is squashed to a line or a point, and when it is negative, the letter is mirrored. Neural networks do the same in thousands of dimensions.

## Used for

- rotation and scale in graphics
- layers of neural networks
- steering a robot arm

## Exercise

The columns of $`A`$ are $`\mathbf{a}_1=(2,0)`$ and $`\mathbf{a}_2=(1,1)`$. Where does the point $`\mathbf{x}=(3,2)`$ land?

<details>
<summary>Show the answer</summary>

Take three steps along the first arrow: $`3\cdot(2,0)=(6,0)`$. Take two steps along the second: $`2\cdot(1,1)=(2,2)`$. Add them: $`A\,\mathbf{x}=(6,0)+(2,2)=(8,2)`$.

</details>

Previous card: [Dot product](02-dot-product.md) | [Contents](README.md) | Next card: [SVD](04-svd.md)
