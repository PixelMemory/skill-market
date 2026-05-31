> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Changelog Writer

一个单智能体的更新日志撰写器,专为那些总是拖到发布当天才想起更新 CHANGELOG.md 的维护者准备。

只需给它一个目标版本号。它会自动确定提交范围、对变更进行分类、用面向用户的语言重新表述,并按照 [Keep-a-Changelog](https://keepachangelog.com/en/1.1.0/) 规范把条目添加到 CHANGELOG.md 的最前面(如果文件不存在,则会创建一个)。

## 你需要提供什么

| 输入 | 是否必填 | 含义 |
|---|---|---|
| `version` | 是 | 本次发布的 SemVer 版本号,例如 `1.3.0` |
| `ref_range` | 否 | Git 范围,例如 `v1.2.0..HEAD`。默认为“自上一个标签以来” |
| `release_date` | 否 | 用于标题的 ISO 日期。默认为今天(UTC) |

## 你会得到什么

- 一条新条目,添加到 `CHANGELOG.md` 的最前面(如果原本没有该文件,则生成一个新文件)。
- 渲染后的条目会直接打印出来,这样你无需打开文件即可快速浏览。

## 兼容性

| 平台 | 状态 | 备注 |
|---|---|---|
| Claude Code | ✓ Supported(支持) | 需要 shell 以及文件读写权限 |
| GPT | Supported (untested)(支持,未经测试) | 手动粘贴的 Custom GPT 变体。可基于粘贴的日志、PR 标题、diff,或上传的更新日志文件工作。 |

## 可选的 MCP 服务器

无需任何 MCP 服务器。这是一个完全基于本地 shell 的纯 git 工作流。

## 安装

在仓库根目录下执行:

```bash
npx skillmarket install changelog-writer <your-project>
npx skillmarket install changelog-writer <your-project> --platform gpt
```

或使用 shell 安装脚本(无需 npm):

```bash
./install/install-pack.sh packs/changelog-writer /path/to/your/project
```

Claude Code 安装会将一个智能体文件(`changelog-writer.md`)复制到
`<your-project>/.claude/agents/` 目录下。GPT 安装则会在
`skill-market-exports/changelog-writer/` 目录下导出一个可直接粘贴的指令文件。

## 试用

安装完成后,在 Claude Code 中打开你的项目,然后输入:

> Use the changelog-writer subagent to write the entry for version 1.3.0.

智能体会根据你最近的 git 标签确定提交范围,对各个提交进行分类,并生成一条整洁的条目。

## 它会过滤掉什么

智能体会主动忽略噪音,免去你的麻烦:

- 没有正文内容的合并提交(merge commit)
- Dependabot / Renovate 的依赖升级(除非它们是面向用户的变更)
- 诸如 “WIP”、“fix typo”、“address review comments” 这类提交
- 自身又被回退的回退提交(revert)

如果你想覆盖这些默认规则(例如,把所有 Dependabot 升级都归入 `Security` 类别),请在调用智能体时告诉它。

## 质量标准

智能体不会编造它在 diff 中看不到的变更。如果某条提交信息含糊不清(例如 `fix bug`),智能体会读取该提交的 diff 以弄清究竟改动了什么,然后再撰写条目。如果连 diff 也无法说明问题,它会把该提交列在 `### Uncategorized` 小节下,以便你手动补充。
