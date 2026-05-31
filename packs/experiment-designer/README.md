# Experiment Designer

A three-agent team that turns a falsifiable research hypothesis into an implementation-ready protocol. It is the research-suite stage between **research-ideation-lab** and **research-engineer**: ideation produces a hypothesis, this pack designs the test, and research-engineer implements and runs it.

## What it does

You give it a hypothesis such as:

> A contrastive proprioceptive auxiliary loss improves low-data sample efficiency but not asymptotic performance.

The pack:

1. Frames the hypothesis into a testable claim.
2. Confirms scope, rigor, and compute budget once.
3. Drafts a concrete protocol with variables, datasets, named fair baselines, metrics, ablations, power/sample-size analysis, confound controls, and pre-registered success/failure criteria.
4. Sends the draft through a skeptical design critic.
5. Writes `./experiments/protocol-<slug>.md` in a structure that `research-engineer` can consume directly.

## The team

| Agent | Role | What it does |
|---|---|---|
| `experiment-lead` | Manager | Frames the hypothesis, checkpoints scope/budget, coordinates design + critique, writes the protocol |
| `protocol-designer` | Worker | Drafts the protocol and power analysis |
| `design-critic` | Worker | Attacks falsifiability, baselines, power, confounds, and interpretability |

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `hypothesis` | Yes | - | "Contrastive proprioceptive aux loss improves low-data sample efficiency but not asymptotic performance" |
| `hypothesis_path` | No | - | `./research-output/hypothesis-shortlist.md` |
| `compute_budget` | No | `single-gpu` | `laptop-cpu`, `single-gpu`, `multi-gpu`, `cluster` |
| `rigor` | No | `publication` | `quick-check`, `publication` |

## What you get back

`./experiments/protocol-<slug>.md`, containing:

- pre-registered hypothesis;
- variables and controls;
- datasets/population;
- method, named baselines, and ablations;
- metrics and statistical tests;
- power/sample-size analysis;
- confounds and controls;
- success, failure, and inconclusive criteria;
- implementation plan and compute estimate for `research-engineer`.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | Supported | Requires subagents plus read/write and web tools for baseline sanity checks. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Browsing improves benchmark/baseline checks; pasted context works when browsing is unavailable. |

## Installing

From the repo root:

```bash
npx skillmarket install experiment-designer <your-project>
npx skillmarket install experiment-designer <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/experiment-designer /path/to/your/claude/project
```

## Trying it out

After installing, open your Claude Code project and say:

> Use the experiment-lead subagent. Hypothesis: "A contrastive proprioceptive auxiliary loss improves low-data sample efficiency but not asymptotic performance." Compute budget: single-gpu. Rigor: publication.

## Edge cases

- If the hypothesis is too broad, the lead narrows it and labels assumptions.
- If the budget cannot support enough seeds/samples, the protocol becomes a pilot and says what it cannot conclude.
- If no fair baseline is known, the protocol flags that gap instead of inventing one.
- This pack does not run experiments. Use `research-engineer` for implementation and execution.

## Version

`0.1.0` — initial research-suite design stage.

## License

Apache-2.0.
