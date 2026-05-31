> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Grant Writer

一个由三个智能体组成的资助申请写作团队,面向研究人员、创业者和非营利机构工作人员。它会阅读你的项目描述和资助方的征集公告,获取已发布的评审标准,起草核心叙述章节,并生成一份如实指出差距的标准契合度报告。

## 它能做什么

本资源包会:

1. 阅读你的项目描述或本地简介。
2. 获取资助方的官方征集公告、申请资格规则和评审标准。
3. 一次性确认契合度、篇幅要求以及缺失的原始材料。
4. 起草叙述章节,例如重要性、创新性、研究方法、评估方案、团队能力、更广泛的影响,以及预算说明备注。
5. 对照资助方的标准审查初稿。
6. 写出 `./grant/grant-draft.md` 和 `./grant/criteria-alignment.md`。

它不会凭空编造初步成果、预算数字、合作伙伴、引用文献或影响力指标。缺失的证据会作为醒目的 TODO 标注出来。

## 团队成员

| 智能体 | 角色 | 职责 |
|---|---|---|
| `grant-lead` | 管理者(Manager) | 阅读项目事实、获取评审标准、确认契合度、协调起草与审查 |
| `narrative-drafter` | 执行者(Worker) | 使用提供的事实和资助方的措辞起草各章节 |
| `reviewer` | 执行者(Worker) | 检查标准契合度、申请资格、契合度、无依据的论断以及缺失的证据 |

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `project_description` | 是 | - | `./grant/project-brief.md` |
| `funder_or_call` | 是 | - | "NSF Smart and Connected Communities" |
| `length_limit` | 否 | 如可用,则从征集公告中获取 | "2 pages, about 1200 words" |

## 你会得到什么

```text
grant/
├── grant-draft.md
└── criteria-alignment.md
```

这份契合度报告会将初稿与资助方的标准逐一对应,列出无依据的论断,标记缺失的用户提供数据,并就提交准备情况给出判断。

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | Supported(支持) | 需要网页搜索/抓取功能来阅读官方征集公告和评审标准。 |
| GPT | Supported (untested)(支持,未经测试) | 手动粘贴式的 Custom GPT 变体。基于粘贴的项目事实和资助方标准工作;浏览功能为可选项。 |

## 安装

在仓库根目录下:

```bash
npx skillmarket install grant-writer <your-project>
npx skillmarket install grant-writer <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/grant-writer /path/to/your/claude/project
```

## 试用一下

安装完成后,打开你的 Claude Code 项目并输入:

> Use the grant-lead subagent. project_description: ./grant/project-brief.md. funder_or_call: "NSF Smart and Connected Communities". length_limit: "2 pages".

## 边界情况

- 如果找不到官方标准,报告会如实说明,并将契合度评估视为暂定结果。
- 如果项目看起来不符合资格或契合度较弱,管理者会在起草之前指出这一点。
- 如果缺少初步数据,初稿会使用 `TODO(user): ...` 标记。
- 本资源包负责起草和审查文本;它不会提交申请,也不会填写资助申请门户。

## 版本

`0.1.0` — 初始版资助申请写作资源包。

## 许可证

Apache-2.0。
