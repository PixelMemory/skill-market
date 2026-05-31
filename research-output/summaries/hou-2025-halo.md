# HALO: Hierarchical Autonomous Logic-Oriented Orchestration for Multi-Agent LLM Systems

**Authors:** Zhipeng Hou, Junyi Tang, Yipeng Wang
**Year:** 2025
**Venue:** arXiv preprint (arXiv:2505.13516); "Preprint. Under review."
**Link:** https://arxiv.org/abs/2505.13516
**Citation key:** hou-2025-halo

## Problem
Existing LLM-based multi-agent systems rely on predefined agent-role design spaces and static communication structures, which limits adaptability in complex interaction environments and yields subpar performance on specialized, expert-level tasks. The authors target two questions: (1) how can agentic systems self-organize and coordinate in unfamiliar environments with minimal manual intervention, and (2) how can raw user queries be refined to improve multi-agent collaboration efficiency given that most users lack prompt-engineering expertise.

## Method
HALO is a three-stage framework. (1) **Adaptive Prompt Refinement** uses four collaborative agents (Task Parser, Prompt Template, Prompt Optimization, Prompt Generator) to convert a raw query `Q` into a structured triplet `F = (T, I, D)` and a refined prompt `Q*`. (2) A **Hierarchical Reasoning Stack** has a high-level planning agent that decomposes the task step-wise into subtasks `Tk` (using execution history `Hk-1`), mid-level role-design agents that dynamically instantiate role-specific inference agents per subtask, and low-level inference agents that execute them; an early-stopping rule based on Byzantine Consensus (≥66% consistent subtask answers, i.e., 3p+1 tolerance) terminates reasoning. (3) A **Workflow Search Engine** reformulates subtask execution as a tree search over agentic actions and runs MCTS (Selection via UCT, Expansion of new role-specific child agents, Simulation producing intermediate outputs scored by a judging agent with labels {success, fail, continue} and a quality value `v∈[0,1]`, Backpropagation using a CoAT-style value update with a reward impact factor λ).

## Experimental setup
- **Datasets:** HumanEval (164 Python problems), MMLU (13% subject-wise sample of 15,908 questions across 57 subjects), MATH (500 problems sampled across 7 subareas and 5 difficulty levels).
- **Baselines:** ReAct (single-agent); CAMEL, LLM-Debate (static MAS); DyLAN, AgentVerse, ADAS (dynamic MAS).
- **Metrics:** pass@1 for HumanEval; accuracy (%) for MMLU and MATH; averaged over three runs. Backbone = GPT-4o, temperature 0.8, max tokens 2048, seed 10.

## Results
HALO scores 95.2 (HumanEval pass@1), 81.6 (MMLU acc), 58.9 (MATH acc), with an average of 78.6%, beating the strongest baseline ADAS (avg 64.0) by 14.6 points. Per-benchmark gains over ADAS: +12.8 on HumanEval (95.2 vs 82.4), +8.8 on MMLU (81.6 vs 72.8), +22.0 on MATH (58.9 vs 36.9). On five hard MMLU subjects HALO averages 70.8% vs ADAS 56.4% (+14.4), including Moral Scenarios 64.6 vs 51.3 (+13.3), and on the MATH Algebra subarea +19.6 over the best baseline. Ablations: removing Adaptive Prompt Refinement drops average performance by 5.3 points (MMLU 81.6 → 75.4); removing the high-level planning agent drops average by 11.3 points (HumanEval 95.2 → 83.8; MATH 58.9 → 44.7).

## Limitations
Authors do not have a dedicated limitations section; in the Conclusion they note that performance could be further enhanced via long-term memory mechanisms and external knowledge integration, implying these are absent. Evaluation is restricted to a single backbone (GPT-4o) and three benchmarks (no real interactive or tool-heavy environments), and the cost/latency of MCTS-based workflow search and multi-agent expansion is not reported. Subsamples (13% of MMLU, 500/12,500 MATH problems) and the lack of statistical significance testing across three runs further constrain the strength of the claims.

## Relevance to parent topic
HALO is a concrete instance of a manager-worker (planner / role-designer / inference) hierarchical orchestration pattern in which the coordination protocol itself is searched at inference time via MCTS rather than fixed, and so it sits squarely in the design space of dynamic multi-agent LLM orchestration alongside DyLAN, AgentVerse, AFlow, and ADAS.

## Suggested citation
> Hou, Z., Tang, J., & Wang, Y., 2025. HALO: Hierarchical Autonomous Logic-Oriented Orchestration for Multi-Agent LLM Systems. arXiv preprint arXiv:2505.13516. https://arxiv.org/abs/2505.13516
