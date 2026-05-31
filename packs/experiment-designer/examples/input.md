# Example input

Dogfood run: 2026-05-28.

The hypothesis came from the research-suite launch runbook:

> Late-rewind lottery-ticket pruning preserves final MNIST performance compared with rewind-to-initialization while reducing training compute, but random reinitialization should fail.

Invocation:

> Use the experiment-lead subagent. Hypothesis: "Late-rewind lottery-ticket pruning preserves final MNIST performance compared with rewind-to-initialization while reducing training compute, but random reinitialization should fail." compute_budget: laptop-cpu. rigor: quick-check.

Why this was useful as a dogfood case:

- It includes a positive difference claim (random reinitialization should fail).
- It includes an equivalence/non-inferiority style claim ("preserves final performance").
- It needs a small but real protocol that the `research-engineer` pack can implement.

The run wrote:

`/tmp/skill-market-dogfood/experiment-designer/experiments/protocol-late-rewind-lottery-ticket-mnist.md`
