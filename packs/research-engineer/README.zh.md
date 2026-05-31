> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Research Engineer(研究工程师)

研究套件中的“工程与执行”阶段。把一份实验方案交给它,它会编写代码、以可复现的方式运行实验,并返回结果及诚实的分析。

它的独特之处在于:当有像 **Codex** 这样的代码智能体可用时,实现工程师会把繁重、需要反复迭代的编码工作交给它来做——并在运行前审查每一处改动。没有 Codex?那它就自己原生地编写并运行代码。无论哪种方式,*你*都不会拿到没人读过的代码。

## 团队成员

| 智能体 | 角色 | 职责 |
|---|---|---|
| **research-engineer** | 管理者 | 规划实现、强制保证可复现性、运行一次低成本的冒烟测试(smoke test),在你批准之前为高成本的完整运行设置关卡,并报告结果 |
| **implementation-engineer** | 执行者 | 编写代码。当 Codex 可用时,将繁重的工作单元委派给它(`codex exec`),并审查每一处改动;否则回退到原生实现 |
| **results-analyst** | 执行者 | 负责统计、显著性检验、绘图,并撰写一份能区分“数据支持什么”与“数据不支持什么”的报告 |

## 你需要提供什么

| 输入 | 是否必填 | 含义 |
|---|---|---|
| `protocol_path` | 是 | Markdown 格式的实验方案(例如来自 experiment-designer 包) |
| `compute_budget` | 否 | `laptop-cpu` / `single-gpu`(默认) / `multi-gpu` / `cluster` |
| `use_codex` | 否 | `auto`(默认) / `always` / `never` —— 控制 Codex 委派行为 |
| `language` | 否 | 默认 `python` |

## 你会得到什么

- **`experiments/<slug>/src/`** —— 可运行的代码,附带 README(给出确切的运行命令)以及锁定版本的 `requirements.txt`
- **`experiments/<slug>/runs/<timestamp>/`** —— 指标、日志、检查点,以及所用的确切配置(可复现)
- **`experiments/<slug>/analysis.md`** —— 结果报告,包含表格、显著性、图表,以及一个明确的“数据并不支持什么”章节

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 需要 shell + 代码执行。**可选**:用于繁重编码委派的 Codex CLI |
| GPT | Unsupported(不支持) | 自定义 GPT 无法运行本地实验、管理产物,也无法委派给 Codex CLI。 |

## 可选:Codex CLI

本包没有 Codex 也能工作——只是会自己编写代码。但如果你已安装并完成认证的 [OpenAI Codex CLI](https://github.com/openai/codex)(即 `codex` 在你的 PATH 中),实现工程师就会把大型或需反复迭代的编码工作单元交给它,并审查结果。这在大型实现上更快,也能让 Claude 一侧的智能体专注于规划、可复现性和分析。

```bash
# Verify Codex is available (optional)
command -v codex && codex --version
```

通过 `use_codex` 控制每次运行的委派行为:`auto`(默认——委派繁重的工作单元)、`always` 或 `never`。

## 安装

```bash
npx skillmarket install research-engineer <your-project>
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/research-engineer /path/to/your/project
```

## 试用

安装完成后,在磁盘上准备好一份方案:

> Use the research-engineer subagent. Protocol: ./experiments/protocol.md. Compute budget: single-gpu.

它会确认环境、搭建实验脚手架、构建代码(如有 Codex 则委派给它)、做冒烟测试、向你展示完整运行的预估,并在你批准后运行并分析。

## 它在研究套件中的位置

```
research-assistant  →  research-ideation-lab  →  experiment-designer  →  [ research-engineer ]  →  paper-writer
   (literature)          (hypotheses)              (protocol)              (code + runs + analysis)   (drafting)
```

它所消费的方案正是 `experiment-designer` 的自然产物;而它生成的 `analysis.md` 又会输入给 `paper-writer`。

## 它不是什么

- **它不是超参数搜索服务。** 它运行你交给它的方案。大规模的参数扫描需要在方案里明确写出来。
- **它不是算力提供方。** 它在你的硬件(或你的云)上运行;它会尊重 `compute_budget`,但不会替你调配机器。
- **它不能替代你对结果的判断。** 它如实报告;至于这个发现对你的工作意味着什么,由你来决定。

## 诚实的局限

- 可复现性取决于环境是否可被捕获——它会锁定随机种子和依赖,但无法消除非确定性的 GPU 内核(kernel)。当结果来自单一随机种子或方差较高时,报告会予以标注。
- Codex 委派的质量取决于方案的精确程度。方案含糊,产出的代码就含糊,无论由谁来写都一样。
- 长时间的运行就是慢。本包会用一道成本关卡来把控它们,但它没法把一次 12 小时的训练变快。
