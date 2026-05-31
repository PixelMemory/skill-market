> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Customer Interview Synthesizer(客户访谈综合分析)

一个由三个智能体组成的团队,能把一整个文件夹的客户访谈记录,转化为一份你真正愿意分享给团队的综合分析报告。

它要解决的痛点:手动综合 8–20 份访谈,产品经理往往要花 1–2 天,而且由于注意力会在中途下降,最终结果通常比应有的水平更单薄。本包会并行运行分析(每份记录配一名分析员),然后由撰写员组合出跨访谈的整体视图——按信号强度排序的主题、反面证据、机会点。每一条结论都能追溯到带行号偏移的引文。

## 工作原理

| 智能体 | 角色 | 职责 |
|---|---|---|
| **synthesis-coordinator** | 经理 | 确认文件清单与研究问题,并行派发各分析员,暂停以供主题复核,随后派发撰写员 |
| **interview-analyst** | 工作者(×N) | 读取一份记录。提取:受访者是谁、最关切的痛点、变通做法、明确的诉求、犹豫之处。每条结论都附引文 |
| **synthesis-writer** | 工作者(×1) | 读取所有分析员笔记。撰写报告:按信号排序的主题、反面证据、机会点、离群观点 |

## 你需要提供什么

| 输入 | 是否必填 | 它是什么 |
|---|---|---|
| `transcripts_dir` | 是 | 一个目录,每份访谈对应一个 `.md` 或 `.txt` 文件。Zoom/Otter/Fireflies 这类带说话人标注的记录效果很好 |
| `research_question` | 否 | 一个聚焦性问题。有了它,主题会朝相关性加权;没有它,报告则覆盖所有浮现出的内容 |
| `max_themes` | 否 | 最终报告中主题数量的上限(默认 7)。强制进行优先级取舍 |

## 你会得到什么

- **`synthesis/<date>-report.md`** — 综合分析报告。主题按信号强度排序,每个主题附带反面证据,机会点按信号强度 + 可行性排序,并有一个“离群观点”小节,收纳某一个人强烈表达过的内容
- **`synthesis/notes/<transcript-name>.md`** — 每份记录一份分析员笔记。便于把某条引文追溯回其来源,或日后以不同侧重点重新运行综合分析
- 完整报告还会内联粘贴出来,这样你不打开文件也能快速浏览

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 只需文件读写能力即可 |
| GPT | Supported(已支持,未测试) | 面向粘贴或上传记录的手动粘贴版 Custom GPT。 |

## 安装

```bash
npx skillmarket install customer-interview-synthesizer <your-project>
npx skillmarket install customer-interview-synthesizer <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/customer-interview-synthesizer /path/to/your/project
```

GPT 安装会在 `skill-market-exports/customer-interview-synthesizer/` 下导出一个可直接粘贴的说明文件。

## 试用

安装后,把你的访谈记录放进一个目录:

```
project/
└── interviews/
    └── 2026-Q2/
        ├── 2026-04-15-acme-corp.md
        ├── 2026-04-16-beta-co.md
        └── ... (N more)
```

然后在 Claude Code 中:

> Use the synthesis-coordinator subagent. Transcripts: ./interviews/2026-Q2/. Research question: why are users churning between months 2 and 3?

协调者会确认文件清单、并行派发各分析员、暂停以供主题复核,然后开始撰写。

## 本包坚守的质量标准

- **每条结论都有引文。** 没有引文,“用户想要 X”就是一句空话;没有引文,分析员不会写下这句话。
- **反面证据要凸显,而非掩埋。** 只要有任何一份分析员笔记持不同意见,最终报告中该主题就会有一个“但同时”小节。
- **信号强度要诚实。** 出现在 12/14 份访谈中的主题,排序高于只出现在 4/14 份中的主题——*除非*那 4 次提及的强度明显更高,这种情况下撰写员会明确说明。
- **不得臆造。** 如果只有一个人说过某件事,它会进入“离群观点”,而不是“主题”。

## 它不是什么

- **不是访谈执行者。** 本包不进行访谈;它综合你已有的记录。
- **不是研究策略师。** 它综合访谈说了什么,而不是接下来该做什么。“机会点”小节较为轻量——由你的团队来决定。
- **不是转录工具。** 请喂给它记录,而不是音频。

## 需要了解的局限

- 本包在 **8–25 份记录** 时效果最好。少于 8 份,你其实并不需要综合(直接读完就行);多于 25 份,综合撰写员的上下文窗口会成为瓶颈——本包会发出警告,并建议你把语料分块处理。
- 较长的记录(90 分钟以上)会被完整读取。Token 成本随语料规模上升。以一份各约 45 分钟、共 8 次访谈的语料为例,预计模型用量约为 80K–150K tokens。
- 分析员会根据记录中的标注来标记说话人。如果你的记录没有标注说话人,分析员会把引文标记为“unattributed(未署名)”并继续。
