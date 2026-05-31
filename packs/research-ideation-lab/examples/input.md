# Example input

A researcher has a literature gap analysis from the ml-research-assistant pack on the lottery ticket hypothesis. The gap (in `./research-output/related-work-draft.md`) is: nobody has tested whether init-0 "winning tickets" exist — or whether the rewinding requirement holds — for transformer language models above ~1B parameters, even though Chen et al. (2020) showed the rewinding mechanism unexpectedly breaks down at 110M.

In Claude Code:

> Use the ideation-lead subagent. Topic: the lottery ticket hypothesis at LLM scale. Gap analysis: ./research-output/related-work-draft.md. Risk appetite: balanced.

The lead reframes the gap, confirms balanced appetite, then dispatches:

1. `idea-generator` → 12 candidate hypotheses spanning the four buckets (incremental / cross-domain / contrarian / moonshot) and attack surfaces (mechanism / method / measurement / transfer / assumption).
2. `idea-critic` → scores all 12, runs **real web prior-art checks** (12 searches + 3 abstract fetches), kills 7 (4 of them as already-done, with citations), sharpens the 5 survivors.

> From a real run: the critic's prior-art check did genuine work — it killed candidates like "a sharp sparsity phase transition exists at LLM scale" (already shown by *Essential Sparsity*, NeurIPS 2023) and "MoE experts are themselves lottery tickets" (already framed in the routing-lottery line). Critically, fetching the *Essential Sparsity* abstract — rather than killing on the title — revealed it was post-hoc-only, which *spared* the best surviving hypothesis (init-0 ticket ceiling shrinks with scale) and redirected the kill to a redundant candidate instead.

See [`output.md`](output.md) for the shortlist the pack produced.
