# How to Train a Leader: Hierarchical Reasoning in Multi-Agent LLMs

**Authors:** Andrew Estornell, Jean-Francois Ton, Muhammad Faaiz Taufiq, Hang Li
**Year:** 2025
**Venue:** arXiv preprint (cs.MA), ByteDance Seed
**Link:** https://arxiv.org/abs/2507.08960
**Citation key:** estornell-2025-mlpo-leader

## Problem
Existing multi-agent LLM frameworks improve reasoning but are computationally expensive at both training and inference time because they typically require jointly fine-tuning multiple LLMs. The paper asks whether a multi-agent team's collaborative reasoning can be enhanced by training only a single model rather than the whole team.

## Method
The authors propose **Multi-agent guided Leader Policy Optimization (MLPO)**, a hierarchical architecture with one trainable leader LLM and K=3 frozen off-the-shelf peer agents. At inference, each peer first produces an independent solution; the leader synthesizes them into a structured response with `<think>` and `<answer>` tags, then the team iteratively revises across T=5 rounds. Training has two phases: (1) SFT on a self-generated dataset of "backtracked solutions" (a leader prompt that starts with an incorrect chain and self-corrects to a correct one) to instill self-correction; (2) a GRPO variant (MLPO) in which the leader's prompt includes the agent team's solutions, with a simple +1/0 correctness reward plus a formatting reward, and PPO-style clipping. They also propose **MLPO+**, a continuation phase that fine-tunes on team responses from later interaction rounds (t>0).

## Experimental setup
- **Datasets:** Big-Bench Hard (BBH), MATH, MMLU
- **Baselines:** Training-free: Zero-Shot, Self-Reflection, Multi-Agent Debate (MAD, diverse and homogeneous variants), Untrained Leader. Training-based: ACC-Collab, SelectLLM, SCoRe, Deferral Leader, Zero-Shot GRPO, Self-Reflect GRPO. Leader = Qwen2.5 7B Instruct; team = Llama 3.1 8B + Gemma 2 9B + Qwen2.5 7B (heterogeneous, ~7–9B scale). T=5 inference rounds.
- **Metrics:** Accuracy (with ±2 standard errors); also majority-vote accuracy under a fixed 40-generation budget for test-time scaling comparisons.

## Results
SFT+MLPO leader achieves 0.782 MMLU, 0.882 BBH, 0.762 MATH, outperforming all baselines including Zero-Shot GRPO (0.742/0.791/0.712), ACC-Collab (0.761/0.802/0.698), SCoRe (0.752/0.828/0.721), and MAD-Hom (0.759/0.799/0.720). MLPO+ further improves to 0.792/0.920/0.771 after 5 rounds. Zero-shot deployment of the MLPO-trained leader (no team) reaches 0.757/0.855/0.729, beating standard GRPO zero-shot at no extra inference cost. Ablations: 4 solution sets/task is optimal (0.917 BBH vs 0.890 with 1 set, 0.906 with 8); difficulty filtering (drop tasks where ≥75% agents are correct) gives 0.882 vs 0.869 unfiltered on BBH; heterogeneous team (0.782/0.882/0.762) beats all-Qwen team (0.742/0.816/0.767) on MMLU and BBH.

## Limitations
Authors acknowledge increased context lengths during training and inference, higher inference-time compute for optimal performance, and reduced parallelizability due to the sequential leader-agent interaction loop. They suggest selective agent querying and caching as future mitigations. Not discussed: scaling beyond ~7–9B models, generalization outside BBH/MATH/MMLU, sensitivity to leader-model choice (Gemma-2 and Llama-3.1 leaders showed smaller gains, deferred to appendix).

## Relevance to parent topic
Directly instantiates a manager-worker orchestration pattern in which only the manager (leader) is RL-fine-tuned to evaluate, override, and synthesize untrained worker outputs over iterative rounds, providing a concrete training recipe and empirical evidence that asymmetric training of the coordinator is sufficient for strong multi-agent reasoning.

## Suggested citation
> Estornell, A., Ton, J.-F., Taufiq, M. F., Li, H., 2025. How to Train a Leader: Hierarchical Reasoning in Multi-Agent LLMs. arXiv preprint arXiv:2507.08960. https://arxiv.org/abs/2507.08960
