# Multi-Agent Collaboration Mechanisms: A Survey of LLMs

**Authors:** Khanh-Tung Tran, Dung Dao, Minh-Duong Nguyen, Quoc-Viet Pham, Barry O'Sullivan, Hoang D. Nguyen
**Year:** 2025
**Venue:** arXiv preprint (arXiv:2501.06322, 35 pages)
**Link:** https://arxiv.org/abs/2501.06322
**Citation key:** tran-2025-mas-collab-survey

## Problem
LLM-based multi-agent systems (MASs) are proliferating but prior surveys mostly treat coordination superficially (e.g., only listing communication topologies or single strategies). The paper asks: what are the actual mechanisms by which LLM agents collaborate, and can they be unified into a single descriptive framework that covers cooperation, competition, and coopetition across diverse architectures?

## Method
The authors conduct a literature survey and synthesize a framework that formalizes each agent as a tuple `a = {m, o, e, x, y}` (model, objective, environment, input, output) and each MAS as `S` with agents `A`, collective objectives `O_collab`, environment `E`, and a set of collaboration channels `C`. They characterize every collaboration channel along four axes: (i) actors, (ii) type (cooperation / competition / coopetition), (iii) structure (centralized / decentralized-distributed / hierarchical), and (iv) strategy (rule-based / role-based / model-based), plus an orthogonal coordination/orchestration layer (static vs. dynamic). They classify ~160 referenced works against this taxonomy, illustrating each cell with concrete systems (AutoGen, MetaGPT, CAMEL, AgentVerse, ChatDev, DyLAN, LLMARENA, LEGO, MoE, FedIT, AutoAct, Magentic-One, OpenAI Swarm, IBM Bee, etc.) and present comparison tables summarizing definitions, advantages, disadvantages, and example scenarios.

## Experimental setup
- **Datasets:** None (survey paper); cites benchmarks used by reviewed work — DevAI (55 tasks), Watch-and-Help, HandMeThat, HotpotQA, Chameleon, TicTacToe and 6 other gaming environments in LLMARENA.
- **Baselines:** None directly; compared against 8 prior surveys rated Low/Medium/High on four criteria.
- **Metrics:** None directly; notes that downstream MAS benchmarks typically use success rate, task outcome quality, cost-effectiveness, and collaborative efficiency.

## Results
No new empirical numbers; the survey's deliverables are the unified framework and comparison tables. Reported third-party numbers include: Orca-AgentInstruct achieving up to 54% improvement when used to fine-tune Mistral 7B; LLMARENA benchmarking across 7 dynamic gaming environments; the finding that poorly designed competitive MASs can be beaten by single-agent baselines with strong prompts. Authors rate their own survey "High" on all four coverage dimensions vs. prior surveys.

## Limitations
As a survey, it provides no empirical validation of the framework and taxonomy boundaries (e.g., coopetition vs. hybrid channels) are partly subjective. The authors acknowledge that most existing MAS work is role-based and uses centralized or decentralized structures, leaving model-based and hierarchical strategies under-explored, and that there is no standardized benchmark for cross-system comparison. Open problems flagged: unified governance, shared decision-making beyond voting, cascading hallucinations, scalability/resource cost, and ethical risks.

## Relevance to parent topic
Provides the canonical four-axis vocabulary (actors / type / structure / strategy) plus a static-vs-dynamic orchestration layer for describing manager-worker designs and other coordination protocols, and maps named systems (Magentic-One, Swarm, MetaGPT, AutoGen, DyLAN, CAMEL) onto that vocabulary, making it a natural reference frame for any literature review of multi-agent LLM orchestration patterns.

## Suggested citation
> Tran, K.-T., Dao, D., Nguyen, M.-D., Pham, Q.-V., O'Sullivan, B., & Nguyen, H. D., 2025. Multi-Agent Collaboration Mechanisms: A Survey of LLMs. arXiv preprint arXiv:2501.06322. https://arxiv.org/abs/2501.06322
