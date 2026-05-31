# Which LLM Multi-Agent Protocol to Choose?

**Authors:** Hongyi Du, Jiaqi Su, Jisen Li, Lijie Ding, Yingxuan Yang, Peixuan Han, Xiangru Tang, Kunlun Zhu, Jiaxuan You
**Year:** 2025
**Venue:** arXiv preprint (2510.17149v2, Oct 26 2025)
**Link:** https://arxiv.org/abs/2510.17149
**Citation key:** du-2025-protocolbench

## Problem
Large-scale LLM multi-agent systems can communicate via many different protocols (A2A, ACP, ANP, Agora, etc.), but selection of a protocol is typically intuition-driven and lacks standardized empirical guidance. Prior benchmarks assume a fixed communication mechanism and report only task-level outcomes, leaving communication-layer trade-offs (efficiency, robustness) uncharacterized. The paper asks: (1) can multi-agent protocols be evaluated in a fair, reproducible way, and (2) can practitioners be helped to systematically choose protocols meeting scenario-specific requirements?

## Method
The authors introduce **ProtocolBench**, a protocol-agnostic benchmark measuring four axes — task success/quality, end-to-end latency/throughput, message/byte overhead, and failure-time robustness — across four scenarios (GAIA Document QA, Safety Tech, Streaming Queue, Fail-Storm Recovery) using protocol-normalizing adapters that pin non-protocol factors (model, prompts, hardware, rate limits). They then propose **ProtocolRouter**, a learnable scenario-aware selector that, given a scenario/module specification and runtime priors, assigns one protocol per scenario or per module; cross-protocol links use stateless encode/decode bridges in adapters to preserve semantics and security attributes. ProtocolRouterBench evaluates the router in two modes: Spec-only (hard constraints + fallback ordering) and Spec+Perf (also breaks ties using prior performance data). The protocols studied are A2A (structured, enterprise coordination), ACP (async, framework integration), ANP (targeted, security routing), and Agora (P2P, decentralized workflows).

## Experimental setup
- **Datasets:** GAIA (document QA), ChatDoctor-HealthCareMagic (10 augmented medical cases for Safety Tech), MS MARCO (1,000 entries for Streaming Queue), 2WikiMultihopQA (Fail-Storm Recovery, 8-agent shard with periodic 3-of-8 kills every 120s), plus 60 router test scenarios across five difficulty levels (L1–L5).
- **Baselines:** Single-protocol deployments of A2A, ACP, ANP, and Agora compared against ProtocolRouter.
- **Metrics:** Success rate, trajectory/LLM-judge quality (1–5), P95 and mean end-to-end latency (s), latency dispersion (std. dev.), drop rate, total duration (min), byte/message overhead, security score, probe block rate, time-to-recovery (s), post-fault success rate, steady-state latency.

## Results
On GAIA, A2A achieves the highest task utility (quality 2.51 vs. next-best 2.33, +7.7%; success 9.29 vs. next-best 7.28, +27.6%). In Streaming Queue, ACP attains lowest mean latency (9.66 s, smallest variance) while Agora is highest at 13.14 s (~3.48 s gap); overall completion time varies by up to 36.5% across protocols (40.28 vs. 54.97 minutes). Under Fail-Storm, A2A preserves 98.85% of pre-fault answer discovery (post 14.57 vs. pre 14.74), versus ACP 92.41%, ANP 86.96%, Agora 81.29%. ProtocolRouter reduces Fail-Storm recovery time by 18.1% over the best single-protocol baseline (A2A: 8.00 s → router: 6.55 s) and improves GAIA success over the A2A baseline (9.90 vs. 9.29).

## Limitations
Evaluation is limited to four primary protocols (A2A, ACP, ANP, Agora); MCP and IoA are noted as out of scope. The router performs selection and composition only — it does not modify application semantics, re-encrypt payloads, override security policies, or perform online exploration unless explicitly configured. Findings depend on the specific protocol adapter implementations and pinned non-protocol factors, and may shift as protocol specifications evolve.

## Relevance to parent topic
Provides the first systematic, multi-axis empirical comparison of major LLM multi-agent communication protocols (A2A/ACP/ANP/Agora) and demonstrates that a learnable per-scenario protocol router outperforms any single fixed orchestration choice — directly informing how manager-worker and coordination protocols should be selected for multi-agent reasoning systems.

## Suggested citation
> Du, H., Su, J., Li, J., Ding, L., Yang, Y., Han, P., Tang, X., Zhu, K., You, J., 2025. Which LLM Multi-Agent Protocol to Choose? arXiv preprint arXiv:2510.17149. https://arxiv.org/abs/2510.17149
