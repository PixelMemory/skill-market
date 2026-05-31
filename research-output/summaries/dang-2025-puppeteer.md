# Multi-Agent Collaboration via Evolving Orchestration

**Authors:** Yufan Dang, Chen Qian, Xueheng Luo, Jingru Fan, Zihao Xie, Ruijie Shi, Weize Chen, Cheng Yang, Xiaoyin Che, Ye Tian, Xuantang Xiong, Lei Han, Zhiyuan Liu, Maosong Sun
**Year:** 2025
**Venue:** NeurIPS 2025 (arXiv:2505.19591v2, Oct 21 2025)
**Link:** https://arxiv.org/abs/2505.19591
**Citation key:** dang-2025-puppeteer

## Problem
Existing LLM-based multi-agent systems rely on predefined or statically generated agent topologies that fail to scale as task complexity and number of agents grow, producing coordination overhead, redundant computation, and ineffective communication. The paper asks whether dynamic orchestration can simultaneously maximize collaborative effectiveness and computational efficiency, rather than trading one for the other.

## Method
The authors propose a "puppeteer-style" paradigm in which a centralized orchestrator (the "puppeteer") sequentially selects one agent (a "puppet") to activate at each reasoning step, conditioned on the current global system state and task specification, formalized as a Markov decision process over an agent space `A = {(model, reasoning pattern, tool)}`. Rather than searching the full topology space, the orchestrator "unfolds" the collaboration graph into a serialized reasoning sequence and terminates when a designated Terminator agent is selected. The policy is trained online via REINFORCE with a composite reward `R_t` that combines a terminal correctness/quality score `r` with a per-step computational penalty `C_t = F · log(1 + t/φ)` on token/FLOP cost, weighted by λ (default 0.1) and discounted by γ = 0.99. The policy is initialized from a variant of Llama-3.1 (Nemotron-70B-Reward-HF) with episode length 4 and parallel exploration up to 3; the agent pool spans 5 tool-use roles (FileAgent, ArxivAgent, BingAgent, WebsiteAgent, PythonAgent) and 8 reasoning roles (Planner, Reasoning, Critic, Reflect, Question, Summarizer, Concluder, Modifier).

## Experimental setup
- **Datasets:** Closed-domain — GSM-Hard, MMLU-Pro; Open-domain — SRDD (software requirements), CommonGen-Hard; plus ALFWorld for embodied generalization.
- **Baselines:** Pure models (LLaMA-3.1-8B/405B, Mistral-Nemo-12B, Qwen-2.5-14B, GPT-4-Turbo, GPT-4o-Mini, Gemini-1.5-Pro/Flash, Claude-3-Sonnet/Haiku, Qwen-2.5-72B); single-agent methods (Self-Refine, AFlow); multi-agent methods (MacNet, EvoAgent). Two agent pools: Mimas (smaller models) and Titan (larger models), plus a Mono variant where all agents share one base model.
- **Metrics:** Accuracy for GSM-Hard and MMLU-Pro; official SRDD composite (completeness, executability, consistency); CommonGen-Hard aggregate (grammar, relevance, logical consistency, concept coverage); token consumption and active-agent count for efficiency; graph density and cycle counts for topology analysis.

## Results
On the Titan subspace, Puppeteer reaches average score 0.7731 across the four benchmarks, beating the best baseline AFlow_LLaMA-3.1-405B at 0.6899 and GPT-4-Turbo at 0.5856; per-dataset evolved scores are GSM-Hard 0.7000, MMLU-Pro 0.8300, SRDD 0.7637, CommonGen-Hard 0.7987. On the Mimas subspace, Puppeteer's evolved average is 0.6324 vs. the strongest baseline AFlow at 0.5364. Continual RL training raises Titan average from 0.6893 (initialized) to 0.7731 (evolved). Token consumption decreases over training across nearly all settings; graph density rises from 1.0829 to 1.4479 and cycle counts of length 2 rise from 1.17 to 1.40 between initial and evolved phases, confirming a shift toward compact, cyclic topologies. Training used 8 NVIDIA A800 GPUs (28.8–78.4 GB peak memory) for 2–6 hours.

## Limitations
Authors acknowledge that optimization relies on coarse-grained rewards based only on final outputs and token usage, with no step-level supervision. The framework assumes a fixed pool of agents and tools, so it cannot adapt the agent set during inference. They also observe occasional mis-coordination or "deceptive agreement" among agents, indicating a need for more robust interaction protocols and incentive design.

## Relevance to parent topic
This paper instantiates the manager-worker pattern as a learned, REINFORCE-trained centralized orchestrator that dynamically sequences heterogeneous LLM agents, offering a concrete protocol in which coordination structure (chains, trees, cycles) emerges from policy optimization rather than being hand-designed.

## Suggested citation
> Dang, Y., Qian, C., Luo, X., Fan, J., Xie, Z., Shi, R., Chen, W., Yang, C., Che, X., Tian, Y., Xiong, X., Han, L., Liu, Z., Sun, M., 2025. Multi-Agent Collaboration via Evolving Orchestration. NeurIPS 2025. https://arxiv.org/abs/2505.19591
