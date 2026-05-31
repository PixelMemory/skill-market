> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Experiment Designer(实验设计师)

一个由三个智能体组成的团队,可将一个可证伪的研究假设转化为可直接用于实现的实验方案。它位于研究套件中 **research-ideation-lab** 与 **research-engineer** 之间:由前者(构思阶段)产出假设,本 pack 负责设计验证方案,再由 research-engineer 负责实现并运行。

## 它能做什么

你向它提供一个假设,例如:

> A contrastive proprioceptive auxiliary loss improves low-data sample efficiency but not asymptotic performance.

本 pack 会:

1. 将假设提炼为一个可检验的命题。
2. 一次性确认范围、严谨程度和算力预算。
3. 起草一份具体的实验方案,包含变量、数据集、明确命名的公平基线(baseline)、指标、消融实验、功效/样本量分析、混杂因素控制,以及预先登记的成功/失败判定标准。
4. 让一位持怀疑态度的设计评审员审阅这份草稿。
5. 以 `research-engineer` 可直接使用的结构,写出 `./experiments/protocol-<slug>.md`。

## 团队成员

| Agent | 角色 | 职责 |
|---|---|---|
| `experiment-lead` | 管理者 | 提炼假设,在范围/预算上设置检查点,协调设计与评审,撰写实验方案 |
| `protocol-designer` | 执行者 | 起草实验方案与功效分析 |
| `design-critic` | 执行者 | 从可证伪性、基线、统计功效、混杂因素和可解释性等角度发起质疑 |

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `hypothesis` | 是 | - | "Contrastive proprioceptive aux loss improves low-data sample efficiency but not asymptotic performance" |
| `hypothesis_path` | 否 | - | `./research-output/hypothesis-shortlist.md` |
| `compute_budget` | 否 | `single-gpu` | `laptop-cpu`、`single-gpu`、`multi-gpu`、`cluster` |
| `rigor` | 否 | `publication` | `quick-check`、`publication` |

## 你会得到什么

`./experiments/protocol-<slug>.md`,其中包含:

- 预先登记的假设;
- 变量与控制项;
- 数据集/总体;
- 方法、明确命名的基线和消融实验;
- 指标与统计检验;
- 功效/样本量分析;
- 混杂因素与控制措施;
- 成功、失败和无定论(inconclusive)的判定标准;
- 面向 `research-engineer` 的实现计划与算力估算。

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | Supported(已支持) | 需要 subagents,以及用于基线合理性核查的读/写和网络工具。 |
| GPT | Supported (untested)(已支持,未经测试) | 手动粘贴式的 Custom GPT 变体。开启浏览功能可改善基准/基线核查;无法浏览时,使用粘贴的上下文也能工作。 |

## 安装

在仓库根目录下执行:

```bash
npx skillmarket install experiment-designer <your-project>
npx skillmarket install experiment-designer <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/experiment-designer /path/to/your/claude/project
```

## 试用

安装完成后,打开你的 Claude Code 项目并说:

> Use the experiment-lead subagent. Hypothesis: "A contrastive proprioceptive auxiliary loss improves low-data sample efficiency but not asymptotic performance." Compute budget: single-gpu. Rigor: publication.

## 边界情况

- 如果假设过于宽泛,lead 会将其收窄并标注所做的假定。
- 如果预算无法支撑足够的随机种子/样本量,实验方案会退化为一项试点研究(pilot),并说明哪些结论无法得出。
- 如果没有已知的公平基线,实验方案会标记出这一缺口,而不是凭空编造一个。
- 本 pack 不运行实验。实现与执行请使用 `research-engineer`。

## 版本

`0.1.0` — 研究套件设计阶段的初始版本。

## 许可证

Apache-2.0。
