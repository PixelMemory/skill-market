> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Paper Writer

一个由三名智能体组成的学术写作团队,能够将实验分析报告转化为忠于原始材料的论文初稿章节。它是整个研究套件的最后一环:**ml-research-assistant** 负责生成相关工作(related work),**research-engineer** 负责生成实验结果,而本资源包则在撰写论文的同时,确保所有论断都严格限定在已有证据范围之内。

## 它能做什么

你只需把它指向一份 `analysis.md`,并可选地提供一份相关工作初稿。本资源包将会:

1. 读取确切的实验结果、局限性以及可复现性细节。
2. 一次性确认投稿会议(venue)、篇幅、所需章节以及论断的表述方式。
3. 按需起草方法(Methods)、结果(Results)、相关工作(Related Work)、摘要(Abstract)、引言(Introduction)和局限性(Limitations)章节。
4. 运行一轮对抗式的 `reviewer-2` 审阅,以发现过度论断、数字不一致、遗漏的局限性、引用问题以及可复现性方面的缺口。
5. 将各章节写入 `./paper/` 目录,并生成 `./paper/reviewer-2-report.md`。

## 团队成员

| Agent | 角色 | 职责 |
|---|---|---|
| `writing-lead` | 管理者 | 读取原始材料、确认表述方式、协调起草与审阅工作,并负责写入文件 |
| `section-drafter` | 执行者 | 起草所需章节,只使用确切的数字和提供的引用 |
| `reviewer-2` | 执行者 | 交叉核对论断、数字、局限性、引用以及方法细节 |

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `analysis_path` | 是 | - | `./experiments/contrastive-aux-loss/analysis.md` |
| `related_work_path` | 否 | - | `./research-output/related-work-draft.md` |
| `hypothesis` | 否 | - | "Auxiliary contrastive loss improves low-data sample efficiency" |
| `venue` | 否 | 通用学术草稿 | "NeurIPS workshop, 4 pages" |
| `sections` | 否 | `all` | "methods, results, abstract" |

## 你会得到什么

```text
paper/
├── abstract.md
├── introduction.md
├── related-work.md
├── methods.md
├── results.md
├── limitations.md
└── reviewer-2-report.md
```

只有所请求的章节才会被写入。每个章节都包含来源核对注释,以便研究者追溯数字和引用键(citation key)的出处。

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | Supported(支持) | 读取本地 markdown 源文件,并将初稿章节写入 `./paper/` 目录。 |
| GPT | Supported (untested)(支持,未经测试) | 适用于手动粘贴的 Custom GPT 变体,处理粘贴进来的分析内容和相关工作笔记。 |

## 安装

在仓库根目录下执行:

```bash
npx skillmarket install paper-writer <your-project>
npx skillmarket install paper-writer <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/paper-writer /path/to/your/claude/project
```

## 试用

安装完成后,打开你的 Claude Code 项目并输入:

> Use the writing-lead subagent. analysis_path: ./experiments/contrastive-aux-loss/analysis.md. related_work_path: ./research-output/related-work-draft.md. venue: NeurIPS workshop, 4 pages. sections: abstract, methods, results, limitations.

## 边界情况

- 如果某个数字在 `analysis.md` 中并不存在,初稿会留下一个 TODO,而不会凭空编造。
- 如果缺少相关工作的引用键,引用占位符会明确标注为 TODO。
- 如果分析报告给出的是空结果(null result),初稿会如实说明。
- 本资源包负责起草章节;它不保证投稿被会议接收,也不会执行新的分析。

## 版本

`0.1.0` — 研究套件写作环节的首个版本。

## 许可证

Apache-2.0。
