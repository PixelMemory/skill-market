> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Research Assistant for ML Papers(机器学习论文研究助手)

一个由三个智能体组成的团队,可以完成**教授级别**的文献综述——不只是简单的摘要,而是真正的研究空白分析。给它一个主题,它会返回一份带注释的论文清单(附引用脉络)、关注研究严谨性的逐篇论文摘要、一份点明各学派观点并陈述待解决空白的相关工作初稿,以及一份 BibTeX 参考文献。

> **参考样板包。** 本包作为 [Skill Pack v1.0 格式](../../spec/PACK_FORMAT.md)的旗舰示例发布。它刻意做了超出常规的详尽文档说明,以便其他创建者有一个可供借鉴的范本。

> **研究套件中的文献阶段。** 它产出的研究空白陈述,正是 [research-ideation-lab](../research-ideation-lab/) 的自然输入。完整套件为:**research-assistant** → research-ideation-lab → experiment-designer → research-engineer → paper-writer。

## 它能做什么(v0.2 —— 教授级别)

你这样问:*“帮我做一份关于面向大语言模型对齐的 Constitutional AI 方法的文献综述。”*

本包会:

1. **进行一轮澄清提问** —— 时间范围、论文数量、子问题。
2. **检索** arXiv(通过搜索)和 Semantic Scholar(通过 API),对候选论文排序,并**追溯引用脉络**——标记出奠基性的核心论文与在其基础上的衍生改进,即便奠基性工作早于你设定的时间窗口也能识别。
3. 在花费 token 进行深度阅读之前,**与你确认论文清单**。
4. **深度阅读每一篇确认的论文** —— 提取问题、方法、实验设置、结果,**外加一份严谨性/可信度评估**(基线是否公平?提升是否在噪声范围内?是否在测试集上调参?),并判断该工作属于奠基性还是增量性。
5. **与你确认综述视角** —— 按时间顺序、按主题,还是对比式。
6. **撰写相关工作章节初稿**,点明 2 至 4 个学派观点,揭示论文之间的矛盾之处(并按可信度加权),并**将研究空白陈述为一个尖锐、站得住脚的论断**——具体到足以据此生成研究假设。
7. **生成一份 BibTeX 参考文献**,附带匹配的引用键。

你会在 `./research-output/` 中得到四份文件:

```
research-output/
├── paper-list.md              # ~30 candidates ranked, ~10 marked for deep read
├── summaries/                 # One markdown summary per deep-read paper
│   ├── bai-2022-constitutional-ai.md
│   ├── ouyang-2022-instructgpt.md
│   └── ...
├── related-work-draft.md      # 600–1200 word draft section
└── references.bib             # BibTeX entries
```

## 团队成员

| 智能体 | 角色 | 职责 |
|---|---|---|
| `synthesis-manager` | 管理者(面向用户) | 界定工作范围、把任务分派给执行者、与你设置检查点、组装输出 |
| `paper-finder` | 执行者 | 检索 arXiv + Semantic Scholar,对候选论文排序并加注释 |
| `paper-analyst` | 执行者 | 深度阅读一篇论文,返回一份结构化摘要 |

你只需与管理者对话。各执行者通过 Claude Code 的子智能体系统在幕后被调用。

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `research_topic` | 是 | — | "Constitutional AI methods for LLM alignment" |
| `num_papers` | 否 | 10 | 15 |
| `time_range` | 否 | "last 2 years" | "since 2020" |
| `include_preprints` | 否 | true | false |

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 推荐:Sonnet 4.5+。需要联网搜索 + 联网抓取工具。 |
| GPT | Supported (untested)(已支持但未测试) | 需手动粘贴的 Custom GPT 变体。在同一段对话中完成论文发现、筛选、摘要和综述。 |
| 其他 | — | 暂不支持。 |

## 安装

在仓库根目录下:

```bash
npx skillmarket install ml-research-assistant <your-project>
npx skillmarket install ml-research-assistant <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/ml-research-assistant /path/to/your/claude/project
```

Claude Code 安装会把三个智能体文件复制到
`<your-project>/.claude/agents/`。GPT 安装会在
`skill-market-exports/ml-research-assistant/` 下导出一份可直接粘贴的指令文件。

## 试用

安装完成后,打开你的 Claude Code 项目并说:

> Have the synthesis manager help me do a literature review on **\<your topic\>**.

接下来就交给管理者去处理。

## 本包为何如此设计

如果你打算构建自己的包,以下几个设计选择值得留意:

- **管理者 + 执行者,而非一个庞大的提示词。** 每个执行者只负责一项工作、一套工具、一种输出格式。这样更易于维护,出问题时也更易于调试,并且管理者的推理可以专注于协调而非执行。
- **两个人工检查点。** 发现 → 确认 → 深度阅读,然后摘要 → 确认视角 → 起草。两次都只是 30 秒的暂停,却能省下 10 分钟的重跑。
- **每个执行者都有严格的输出模板。** finder 和 analyst 以固定格式输出 markdown,使管理者能够可靠地解析。在多智能体包中应避免让执行者自由发挥地输出。
- **在每个提示词末尾设置硬性规则。** 例如“不得编造引用”或“每次调用只处理一篇论文”——明确的禁令能够捕捉到常见的失败模式。

完整的格式规范见 [`../../spec/PACK_FORMAT.md`](../../spec/PACK_FORMAT.md)。

## 局限

- 效果上限取决于 arXiv + Semantic Scholar。对于发表在不公开转载的封闭会议/期刊里的论文,它无法找到。
- 如果 PDF 无法访问,付费墙后的论文可能会被跳过。
- 这份初稿确实只是一份*初稿*——它是为供你编辑而设计的,而非可原样照搬。请不要未经审阅就把它提交给会议。
- 在 v0.1 中仅支持英文论文。

## 版本

`0.1.0` —— 首个参考版本发布。已在 Claude Sonnet 4.5 上结合联网搜索与联网抓取完成测试。

## 许可证

Apache-2.0。欢迎 fork、改编,或以它作为你自己的包的起点。
