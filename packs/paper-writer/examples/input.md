# Example input

Dogfood run: 2026-05-28.

The paper-writer pack was run against a local analysis report from the lottery-ticket MNIST quick-check:

`/tmp/skill-market-dogfood/paper-writer/experiments/late-rewind-lottery-ticket-mnist/analysis.md`

The source analysis contained these exact results:

- late rewind: 97.8% +/- 0.2 test accuracy across 5 seeds;
- rewind-to-init: 97.7% +/- 0.3 test accuracy across 5 seeds;
- paired late-minus-init difference: +0.1 percentage points;
- 90% CI for the paired difference: [-0.2, +0.4] percentage points;
- non-inferiority margin: -0.5 percentage points;
- random reinit: 95.9% +/- 0.4;
- dense baseline: 98.2% +/- 0.1;
- late rewind used 28% fewer retraining steps to reach 97% validation accuracy.

Invocation:

> Use the writing-lead subagent. analysis_path: /tmp/skill-market-dogfood/paper-writer/experiments/late-rewind-lottery-ticket-mnist/analysis.md. hypothesis: "Late rewind preserves sparse-ticket accuracy while reducing retraining compute." venue: NeurIPS workshop, 4 pages. sections: abstract, methods, results, limitations.

The run wrote draft sections under:

`/tmp/skill-market-dogfood/paper-writer/paper/`
