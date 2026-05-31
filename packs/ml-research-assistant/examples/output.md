# Example output

**This is a real run** (v0.2) on the topic *"the lottery ticket hypothesis in neural network pruning"* — 8 candidates found, 4 deep-read, thematic synthesis. It shows the professor-grade features: citation lineage, credibility-weighted contradictions, schools of thought, and a sharp falsifiable gap.

## What the user sees in `./research-output/`

```
research-output/
├── paper-list.md                 # ranked, lineage-tagged ([seminal]/[derivative]/[recent])
├── summaries/
│   ├── frankle-2019-lottery-ticket-hypothesis.md
│   ├── liu-2019-rethinking-value-of-network-pruning.md
│   ├── frankle-2020-linear-mode-connectivity.md
│   └── chen-2020-bert-tickets.md
└── related-work-draft.md         # the synthesis (excerpt below)
```

## Excerpt — a per-paper summary (note the Rigor section)

```markdown
# Rethinking the Value of Network Pruning  (Liu et al., ICLR 2019)

- **Lineage role**: [seminal / contrarian] — the principal skeptic of the
  inherited-weights story.

## Results
- Scratch-trained pruned models match or exceed fine-tuned pruned models
  (within ~1–2% on CIFAR-10/VGG-16; small gap on ImageNet/ResNet-50).
- On the LTH specifically: the winning-ticket initialization helps only under
  unstructured pruning with a small learning rate. "With optimal learning rate,
  the winning-ticket initialization … does not bring improvement over random
  initialization."

## Rigor & credibility: HIGH
Fair, apples-to-apples comparisons at equal training budgets — explicitly
controlling the learning-rate confound that LTH results turn on, and testing at
ImageNet scale. Honest scoping (structured vs unstructured differ) strengthens it.

## Role in the literature
Foundational-contrarian. Reframes "do winning tickets exist?" into "what does the
work — mask or weights — and does the init advantage survive a fair learning rate?"
```

## Excerpt — the related-work draft (schools of thought + gap)

```markdown
# Related Work: The Lottery Ticket Hypothesis in Neural Network Pruning

[... the hypothesis reframed pruning as a claim about trainability (Frankle &
Carbin, 2019). Six years of follow-up read not as steady accumulation but as a
sustained argument over three questions, splitting into four schools ...]

## School 1: The original (weak) lottery ticket hypothesis
Frankle & Carbin (2019), the foundational anchor (~8,000+ citations) ... but the
same paper reports the reset-to-init recipe FAILS on VGG-19/ResNet-18 at LR 0.1 —
the seed of its own scale problem.

## School 2: The skeptics — it's the architecture, not the ticket
Liu et al. (2019) ... the init advantage appears only under unstructured pruning
with a small learning rate. This is the central CONTRADICTION, and on credibility
grounds the skeptics' methodology is strong (controls the LR confound at scale).

## School 3: The reconcilers — stability and rewinding
Frankle et al. (2020) introduce stability to SGD noise, explaining BOTH camps:
small nets are stable at init (School 1 works), deep nets aren't (School 2 is
right about init-0). The fix — rewinding to ~7% of training — produces the first
matching ResNet-50/ImageNet tickets.

## School 4: Boundary-testers
Chen et al. (2020) extend to BERT but surface a fresh contradiction with School 3:
rewinding gives minimal/negative benefit for pre-trained BERT. SparseGPT (2023)
prunes 175B LLMs but post-hoc, abandoning the trainable-from-init premise.

## Gap statement
The STRONG hypothesis — that an UNTRAINED subnetwork of a RANDOM init, found by
IMP, matches the dense network at BILLION-parameter / LLM scale — has never been
tested. School 3 got matching tickets at scale only by rewinding away from init;
the one billion-param result (SparseGPT) is a post-hoc prune that never evaluates
trainability from init. No work tests whether rewinding is necessary — or whether
init-0 tickets exist at all — for transformer LMs above ~1B params, even though
Chen et al. already showed the rewinding mechanism breaks down at 110M.
```

That gap statement is specific and falsifiable enough to hand straight to the [research-ideation-lab](../../research-ideation-lab/) pack — which is exactly the suite hand-off.

## What made this professor-grade (not a summary)

- **Citation lineage** told a newcomer to read Frankle&Carbin → Liu → Frankle 2020 first.
- **Credibility-weighting** resolved the central contradiction (the high-rigor skeptic wins on the *unconditional* claim) rather than reporting "some say yes, some say no."
- **Schools of thought** gave the section an argument with a shape.
- **The gap fell out of the contradictions** — School 3 vs School 4 (rewinding breaks at 110M) directly produced the open question.
