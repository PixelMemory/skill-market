> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Research Ideation Lab(研究构思实验室)

研究套件中的"构思"阶段。给它一个研究空白,它会返回一份经过排序的精选清单,列出新颖、可证伪的假设——每条都说明它为何重要、什么会推翻它,以及第一个该做的实验。

它的设计灵感来自每个优秀研究团队都有的一种张力:一位天马行空抛出大胆点子的生成者,以及一位持怀疑态度的顾问,后者会否决那些已被做过、无法验证或毫无希望的点子。最终留下来的,就是经受住考验的幸存者。

## 团队成员

| 智能体 | 角色 | 职责 |
|---|---|---|
| **ideation-lead** | manager(管理者) | 界定研究空白,与你一起设定风险偏好,运行"生成 → 批判"流程,挑选精选清单,并推荐一条值得深入的假设 |
| **idea-generator** | worker(执行者) | 产出一个广泛、多样的候选集(渐进式 / 跨领域 / 反主流 / 登月级)。追求广度,而非评判 |
| **idea-critic** | worker(执行者) | 持怀疑态度的顾问。从新颖性(借助网络检索已有成果)、可证伪性、可行性、影响力等维度打分;否决毫无前途的点子;撰写那个能一锤定音的实验 |

## 你需要提供什么

| 输入 | 是否必填 | 含义 |
|---|---|---|
| `topic` | 是 | 研究领域。越具体越好 |
| `gap_analysis_path` | 否 | 一份文献空白分析(例如来自 ml-research-assistant 的 `related-work-draft.md`)。为点子提供依据 |
| `num_hypotheses` | 否 | 在精简之前要生成的候选数量(默认 12) |
| `risk_appetite` | 否 | `incremental`(渐进式) / `balanced`(均衡,默认) / `moonshot`(登月级) |

## 你会得到什么

- **`research-output/hypothesis-shortlist.md`** —— 3 至 5 条经过排序的假设,每条都附有新颖性 / 可行性 / 可证伪性评估、为何重要、什么会推翻它,以及一行字描述的第一个实验
- **`research-output/idea-log.md`** —— 完整的候选集及批判者的评分,留作记录
- 一条推荐:进入实验设计阶段时应当采用的那一条假设

## 兼容性

| 平台 | 状态 | 备注 |
|---|---|---|
| Claude Code | ✓ Supported(支持) | 需要网络检索 + 网页抓取(供批判者做已有成果核查) |
| GPT | Supported (untested)(支持,未经测试) | 手动粘贴式的 Custom GPT 变体。启用浏览功能可改善已有成果核查;若无浏览功能,新颖性会被标记为尽力而为的结果。 |

## 安装

```bash
npx skillmarket install research-ideation-lab <your-project>
npx skillmarket install research-ideation-lab <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/research-ideation-lab /path/to/your/project
```

## 试用

最好搭配文献套件输出的空白分析一起使用:

> Use the ideation-lead subagent. Topic: sample-efficient RL for robotic manipulation. Gap analysis: ./research-output/related-work-draft.md. Risk appetite: balanced.

或者直接从一个主题冷启动(此时 lead 会把研究空白标记为暂定的,并建议先做一遍文献梳理)。

## 它在研究套件中的位置

```
research-assistant  →  [ research-ideation-lab ]  →  experiment-designer  →  research-engineer  →  paper-writer
   (literature)            (hypotheses)                 (protocol)             (code + runs)         (drafting)
```

精选清单中推荐的那条假设,自然就是 `experiment-designer` 的输入。

## 它不是什么

- **它不是文献综述工具。** 它假定研究空白已经找到;请从 `research-assistant` 喂给它一份,以获得有依据的点子。没有空白分析它也能工作,但会把产出标记为"由主题推导而来"。
- **它不保证新颖性。** 批判者用有针对性的网络检索来核查已有成果,而非做穷尽式的调研——在你押上一年时间之前,请先自行核实。
- **它不能替代你的品味。** 它会呈现并压力测试各种选项;但哪个问题*值得*去解决,仍由你来决定。

## 坦诚的局限

- 新颖性核查的好坏取决于公开网络和检索查询本身——小众或非常新近的已有成果可能漏检。批判者会标记出可信度较低的新颖性判断。
- "登月级"点子按其定义大多是错的。本套件在这方面的价值在于强制做到可证伪,而非承诺登月级点子一定有回报。
