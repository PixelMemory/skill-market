# Example output

Actual dogfood output excerpts:

`abstract.md`:

```markdown
# Abstract

Lottery-ticket pruning often depends on when weights are rewound before
retraining. We run a small MNIST quick-check comparing rewind-to-initialization
with late rewind after 1 epoch for iterative magnitude pruning at 90% sparsity.
Across 5 seeds, late rewind reaches 97.8% +/- 0.2 test accuracy, compared with
97.7% +/- 0.3 for rewind-to-initialization. The paired late-minus-init
difference is +0.1 percentage points, with a 90% confidence interval of
[-0.2, +0.4], above the pre-registered -0.5 point non-inferiority margin.
Late rewind also reaches 97% validation accuracy with 28% fewer retraining
steps. Random reinitialization under the same mask reaches 95.9% +/- 0.4,
supporting the claim that the learned weights, not only the sparse mask, matter.
These results support a bounded non-inferiority and compute-efficiency claim on
MNIST, not a general claim about larger datasets or architectures.

<!-- Source checks:
- Exact numbers used: 97.8% +/- 0.2, 97.7% +/- 0.3, +0.1 points, [-0.2, +0.4], -0.5 margin, 28%, 95.9% +/- 0.4.
- Citation keys used: none; related_work_path was absent.
- Claims deliberately hedged: "bounded", "quick-check", "on MNIST", "not a general claim".
- TODOs left because source data was missing: none.
-->
```

`reviewer-2-report.md`:

```markdown
# Reviewer 2 Report

## Verdict

revise before use

## Blocking Factual Issues

| Section | Draft claim/number | Source says | Required fix |
|---|---|---|---|
| Results | "equivalent performance" | Source supports non-inferiority within a -0.5 point margin, not equality | Say "non-inferior under the pre-registered margin" |

## Overclaims and Hedging Fixes

| Section | Current wording | Safer wording | Reason |
|---|---|---|---|
| Abstract | "late rewind is better" | "late rewind is non-inferior and uses fewer retraining steps" | Accuracy is tied within margin; compute differs |
| Introduction | "lottery tickets generally" | "in this MNIST MLP quick-check" | Single dataset and architecture |

## Missing Limitations

- Single dataset (MNIST) and small MLP only.
- 5 seeds supports a quick-check, not a robust benchmark claim.
- No CIFAR or transformer-scale setting.

## Revision Checklist

- [ ] Replace equality language with non-inferiority language.
- [ ] Keep the 28% compute reduction tied to the 97% validation threshold.
- [ ] Add the single-dataset limitation to Abstract and Limitations.
```

Dogfood finding: the first draft tried to cite unrelated related-work keys from another topic. The prompt now has a relevance gate: off-topic citation keys are treated as absent and converted to TODOs rather than used.
