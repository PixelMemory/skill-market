> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Fine-Tune Runner

**把一份微调配方变成可复现训练出的模型、一次相对基线模型的诚实评测,以及一张模型卡片——面向那些希望把研究发现真正落到实际模型上的 ML 从业者。** 这是整套研究套件中可选的"研究 → 生产"阶段。

一个由三名 agent 组成的团队:

- **finetune-lead**(负责人)——确认环境与预算,搭建可复现的脚手架,跑一次廉价的冒烟训练(smoke-train),**在产生任何真实开销之前先核对整轮运行的成本**,执行微调,并撰写模型卡片。
- **training-engineer**(执行者)——编写并运行训练代码(数据管道、LoRA/QLoRA/全参数/SFT、一个可确定复现、可断点续训的训练循环)。在可用时,把繁重或需反复迭代的代码委派给 **Codex CLI**,并审查每一处 diff;否则回退到原生方式编写。
- **eval-harness**(执行者)——把微调后的模型**与基线对比**评测,包含回归检查(能力/安全)和过拟合/数据污染检查,并给出 ship / don't-ship(可发布 / 不可发布)的结论。

## 你需要提供什么

- 一份**配方**(`recipe_path`):基线模型、数据集(含划分与许可证)、方法、超参数,以及**目标指标 + 验收阈值**。它可以是 `experiment-designer` / `research-engineer` 这两个 pack 的产出,也可以手写。
- 可选项:`compute_budget`(`laptop-cpu` | `single-gpu` | `multi-gpu` | `cloud`)、`use_codex`(`auto`/`always`/`never`)、`cost_ceiling`。

## 你会得到什么

- 可运行、**可断点续训**的训练 + 评测代码,位于 `./finetune/<slug>/src/`。
- 训练出的**适配器/权重 + 分词器 + 精确配置**,位于 `./finetune/<slug>/runs/<timestamp>/`。
- 一份**评测报告**(`eval.md`):目标指标对比基线、回归与数据污染检查、结论。
- 一张**模型卡片**(`MODEL_CARD.md`):基线模型、数据 + 许可证 + PII(个人身份信息)说明、方法、相对基线的评测、预期用途、局限性、合规性。

## 兼容性

| 平台 | 状态 | 已测试 | 说明 |
|---|---|---|---|
| Claude Code | supported(支持) | ☐ 暂未测试 | Pack 与流程已完整;一次真实的微调运行取决于你的环境(GPU/显存、基线模型、数据集、凭据)。Codex CLI 可选,但建议使用。 |
| GPT | unsupported(不支持) | ☐ 不适用 | 自定义 GPT 无法运行训练脚本、管理检查点、根据环境估算真实开销,或对模型产物进行评测。 |

### 所需工具

- **shell** + **code execution**(代码执行)——运行训练/评测脚本,并(可选地)调用 Codex CLI。
- **read/write/edit file**(读取/写入/编辑文件)——处理配方、代码、配置、评测报告与模型卡片。

可选:**OpenAI Codex CLI**(PATH 中存在已认证的 `codex`),让 training engineer 能通过 `codex exec` 委派繁重的编码工作并审查其 diff。没有它时,代码以原生方式编写。

## 安装

```bash
npx skillmarket install finetune-runner
# or from a local checkout:
node cli/bin/skill-market.js install packs/finetune-runner /your/project --local
```

这会把三名 agent 安装到 `.claude/agents/` 中。

## 试用

把负责人指向一份配方:

> Use the finetune-lead subagent. recipe_path: ./finetune/recipe-lora-support-classifier.md. compute_budget: single-gpu. use_codex: auto. cost_ceiling: $15.

负责人会用一轮交流确认你的环境,搭好运行脚手架,做冒烟训练,然后**在花费任何开销之前停下来,把成本估算展示给你**。

## 边界情况与已知限制

- **没有 GPU**:负责人会提供一个 CPU 上可行的微缩变体来验证管道、给出云端成本估算,或停在脚手架阶段——它不会伪造一次运行。
- **OOM(显存溢出)**:它会减小批大小 / 提高梯度累积 / 切换到 QLoRA / 缩短序列长度,然后重新估算并重新确认。
- **微调没有带来提升**:这会被如实报告为 DON'T-SHIP(不可发布)结果——微调未能超过基线,或在安全性/通用能力上出现回归,是很常见的情况,不会被隐藏。
- **真实执行受环境限制**:设计、脚手架与成本核对流程均已构建并验证,但端到端运行需要你的硬件、模型和数据——因此在那次运行发生之前,该平台被标记为 `tested: false`。
- **数据许可证/PII**:如果数据集的许可证或 PII 状态不明确,负责人会在训练前提出标记,而不是悄无声息地继续进行。
