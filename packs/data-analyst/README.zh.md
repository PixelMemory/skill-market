> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Data Analyst(数据分析师)

一个面向本地表格数据的单体分析智能体。给它一个 CSV、TSV 或 parquet 文件以及一个问题,它就会用 pandas 加载数据、审计数据质量、回答问题、生成 2 至 4 张诚实的图表,并撰写一份分析结论报告。

## 它能做什么

这个 pack 会:

1. 检查文件并用 pandas 加载它。
2. 报告数据的形状、列类型、缺失情况、重复项、分布以及离群值。
3. 围绕用户的问题运行所需的分析。
4. 生成 2 至 4 张带标注的图表。
5. 撰写 `./analysis/<slug>/findings.md`。
6. 说明数据能够支持哪些结论,以及哪些问题无法回答。

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `data_path` | 是 | - | `./data/activation_events.csv` |
| `question` | 是 | - | "哪个新手引导步骤与 30 天留存的关联最密切?" |
| `save_report` | 否 | `true` | `true` |

## 你会得到什么

```text
analysis/<slug>/
├── findings.md
└── figures/
    ├── figure-1.png
    ├── figure-2.png
    └── ...
```

报告内容包括:执行摘要、数据质量注意事项、方法、表格、图表说明、有数据支持的结论、无法回答的问题,以及可复现的命令。

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | Supported(支持) | 需要可使用 Python/pandas 的 Bash。 |
| GPT | Supported (untested)(支持,未经测试) | 面向已上传表格数据的手动粘贴式 Custom GPT 变体。需要 Advanced Data Analysis / Code Interpreter。 |

## 安装

在仓库根目录下执行:

```bash
npx skillmarket install data-analyst <your-project>
npx skillmarket install data-analyst <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/data-analyst /path/to/your/claude/project
```

## 试用

安装完成后,打开你的 Claude Code 项目并输入:

> Use the data-analyst subagent. data_path: ./data/activation_events.csv. question: "Which onboarding step is most associated with 30-day retention?"

## 边界情况

- 如果数据集缺少回答问题所需的字段,报告会如实说明。
- 如果数据是观察性的,报告会避免使用因果性的表述。
- 如果本地缺少 parquet 支持,智能体会报告这一依赖缺口。
- 它不会连接数据库或仪表盘;请使用导出的表格文件。

## 版本

`0.1.0` — 首个单体数据分析 pack。

## 许可证

Apache-2.0。
