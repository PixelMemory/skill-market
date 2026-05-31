# Example output

Actual dogfood output excerpt from `protocol-late-rewind-lottery-ticket-mnist.md`:

```markdown
# Experimental Protocol: Late-Rewind Lottery-Ticket Pruning on MNIST

**Slug:** late-rewind-lottery-ticket-mnist
**Rigor:** quick-check
**Compute budget:** laptop-cpu

## 1. Pre-registered Hypothesis

On MNIST with a small MLP, iterative magnitude pruning with late rewinding
after 1 epoch will be non-inferior to rewind-to-initialization at 90% sparsity
for final test accuracy, while using less retraining compute. Random
reinitialization at the same sparsity should underperform both rewind methods.

## 4. Conditions

| Condition | Purpose | Fairness control |
|---|---|---|
| Dense baseline | Upper reference for accuracy | Same architecture, optimizer, data split, seed schedule |
| IMP rewind-to-init | Standard lottery-ticket baseline | Same pruning schedule and sparsity as late rewind |
| IMP late rewind | Method under test | Same mask, epochs, optimizer, and data as rewind-to-init |
| Random reinit with IMP mask | Tests whether the mask alone explains performance | Same sparsity and retraining budget |
| Random mask at same sparsity | Tests pruning-specific mask quality | Same sparsity and retraining budget |

## 5. Metrics and Statistical Tests

- Primary metric: final MNIST test accuracy at 90% sparsity.
- Secondary metric: training steps to reach 97% validation accuracy, if reached.
- Non-inferiority test: late rewind is successful only if the lower bound of the
  paired 90% confidence interval for `(late_rewind - rewind_to_init)` is above
  -0.5 percentage points.
- Difference test: random reinitialization should be worse than late rewind by
  at least 1.0 percentage point.

## 6. Power / Sample Size

This is a laptop quick-check, not a publication-grade protocol. Use 5 seeds for
the primary non-inferiority check. With an assumed paired seed standard
deviation of 0.35 percentage points, 5 seeds can only detect large failures of
the -0.5 point margin. If observed seed standard deviation exceeds 0.5 points,
the run is underpowered and must be reported as a pilot.

## 8. Success / Failure Criteria

- Supports the hypothesis if late rewind is non-inferior to rewind-to-init
  within the -0.5 point margin and uses fewer retraining steps, while random
  reinitialization is at least 1 point worse than late rewind.
- Fails to support the hypothesis if late rewind falls below the non-inferiority
  margin, does not reduce compute, or random reinitialization matches it.
- Inconclusive if seed variance makes the non-inferiority interval wider than
  the pre-registered margin.
```

Dogfood finding: the first draft treated "no worse than" as a standard non-significant difference. The prompt now explicitly requires equivalence/non-inferiority tests and margins when the hypothesis claims no effect or preserved performance.
