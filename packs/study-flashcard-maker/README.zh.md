> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Study Flashcard Maker

面向学生的单智能体抽认卡生成器。给它一个章节、课堂笔记或学习总结,它就能生成一套设计精良的抽认卡,并以可导入 Anki 的 TSV 格式输出。

这个 pack 并不是一个泛用的"把文本变成问答对"的工具。它运用了真正有效的抽认卡设计原则——单一事实、最小信息量、避免歧义、对定义采用填空式挖空——从而让卡片真正服务于长期记忆。

## 它能做什么

1. 读取你的源材料(章节、笔记、总结)。
2. 识别出值得记忆的单一事实和关键概念。
3. 运用有效抽认卡原则生成卡片(见下文"质量标准")。
4. 输出:
   - 一个可直接导入 Anki 的 TSV 文件(`File → Import`)。
   - 一个 Markdown 附属文件,逐张列出所有卡片以供人工审阅。

## 你需要提供什么

| 输入 | 是否必填 | 含义 |
|---|---|---|
| `source_file` | 是 | 指向 Markdown / 文本文件的路径。PDF 需要先转换(用 `pdftotext` 或类似工具) |
| `deck_name` | 否 | 在 Anki 中显示的牌组名称。默认:源文件名 |
| `target_card_count` | 否 | 大致要生成的卡片数量(默认 30)。实际数量会根据信息密度上下浮动 ±20% |
| `include_clozes` | 否 | 为定义生成填空式挖空(cloze-deletion)卡片(默认 true) |

## 你会得到什么

- **`flashcards/<deck-slug>.tsv`** —— 三列(Front、Back、Tags)。通过 Anki 的 `File → Import` 菜单导入。将牌组设为你的牌组名;卡片类型根据卡片种类设为 Basic 或 Cloze(文件已按标签将两者区分开)。
- **`flashcards/<deck-slug>-review.md`** —— 逐张列出每张卡片以供审阅。如有卡片有误,可在导入前编辑。

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 仅涉及文件读写 |
| GPT | Supported(已支持,未测试) | 手动粘贴式 Custom GPT 变体。可从粘贴或上传的源材料生成 Anki TSV。 |

## 安装

```bash
npx skillmarket install study-flashcard-maker <your-project>
npx skillmarket install study-flashcard-maker <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/study-flashcard-maker /path/to/your/project
```

GPT 安装会在 `skill-market-exports/study-flashcard-maker/` 目录下导出一个可直接粘贴的指令文件。

## 试用

```
project/
└── notes/
    └── biology/
        └── chapter-7-photosynthesis.md
```

在 Claude Code 中:

> Use the flashcard-maker subagent. Source: ./notes/biology/chapter-7-photosynthesis.md. Deck: Biology — Photosynthesis. Target ~25 cards.

该智能体会读取章节,挑选出单一事实,生成约 25 张卡片,并写出 TSV 文件以及附属的审阅文件。

## 质量标准(是什么让卡片更优秀)

智能体会显式地运用这些原则。你可以在审阅附属文件中看到每条原则被应用在何处。

1. **最小信息量**:每张卡片只针对一个事实。"光合作用的输入和输出分别是什么?"会被拆成两张卡片。
2. **为定义采用填空式挖空**:`Photosynthesis converts light energy into {{c1::chemical energy}} stored in {{c2::glucose}}.` 这比问答对更好,因为它保留了上下文。
3. **不要有歧义的提示**:有多个有效答案的"X 是什么?"会被改写为"X is defined as ___."
4. **只用单一事实**:避免列表。"细胞呼吸的 3 个阶段"会被拆成 3 张卡片。
5. **为关系建立双向卡片对**:如果"ATP 在 ___ 中产生"很重要,那么也要单独建一张"ATP 在哪里产生?"的卡片。
6. **不要"以上皆是"/选择题**:间隔重复奖励的是回忆,而非辨认。
7. **打标签以便检索**:每张卡片至少获得一个主题标签(`biology::photosynthesis::light-reactions`)。

## 它不是什么

- **不是用于 PDF 的教材阅读器。** 请先转换 PDF。
- **不是学习计划**:它制作卡片;学习要靠你自己。
- **不是数学解题生成器**:它擅长事实和定义;对于"如何推导 X"这类需求,你需要另一个工具。
- **不是多语言自动翻译**:它沿用源材料的语言,不做翻译。

## 局限

- 长源材料(>50K tokens)会被完整读取。输出数量仍受 `target_card_count` 限制——智能体会挑选最重要的事实。
- 对于信息密集的技术材料(计算机理论、物理),智能体会偏向定义,并避免生成那些需要多步推理的卡片。反正那类内容本来也不适合做间隔重复。
