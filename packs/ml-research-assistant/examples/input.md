# Example input

A grad student opens their project in Claude Code and says:

> Use the synthesis-manager subagent to do a literature review on "the lottery ticket hypothesis in neural network pruning" — about 8 candidates, deep-read 4, thematic synthesis.

The synthesis-manager:

1. **Scopes** (one round): confirms ~8 candidates, 4 deep-read, thematic angle.
2. **Delegates discovery** to `paper-finder`, which searches arXiv (`site:arxiv.org`) and the Semantic Scholar API, ranks candidates, and tags lineage — flagging Frankle & Carbin (2019) as the `[seminal]` anchor even though it predates a "last 2 years" window, because a lottery-ticket review without it is incomplete.
3. **Checkpoints** the paper list, then **delegates deep reading** to `paper-analyst` for the 4 chosen papers. The analyst fetches *full text* (via ar5iv), not just abstracts, so it can assess rigor — and rates Liu et al. (2019) HIGH credibility because it controls the learning-rate confound at ImageNet scale.
4. **Checkpoints** the synthesis angle, then drafts the related-work section.

> Note from a real run: the Semantic Scholar API was rate-limited (HTTP 429), so the finder fell back to web-search snippets for citation magnitudes and relied on publication order for lineage roles — exactly the degradation path the prompt anticipates. Citation *counts* became estimates; lineage *roles* stayed solid.

Expected wallclock: ~10–20 minutes depending on full-text availability.
Expected token use: ~50K–120K depending on paper length.

See [`output.md`](output.md) for what the pack produced.
