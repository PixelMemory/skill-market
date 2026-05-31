> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Code Review Assistant(代码评审助手)

一个单代理(single-agent)的代码评审工具。给它一个 git diff(或一个文件路径,或一个 GitHub PR 链接)——它会生成一份按严重程度分类的结构化评审报告,并为 blocker 和 major 级别的问题给出具体的修复方案。

> **参考样例 pack。** 本 pack 作为 [Skill Pack v1.0 格式](../../spec/PACK_FORMAT.md)的第二个参考示例发布。它展示了 **solo-agent**(单代理,无编排)的形态,以及 **可选 MCP 服务器** 的模式。

## 它能做什么

你问:*“评审一下我的上一次提交。”*

代理会:

1. 把你的评审目标——git ref 范围、文件路径或 PR 链接——解析为一个 diff。
2. 完整阅读每个被改动的文件以获取上下文(而不仅仅是 diff 中的片段)。
3. 逐项检查改动,依次关注:正确性 bug、安全问题、性能问题,最后是代码风格(按此优先级)。
4. 按严重程度对发现的问题分类(**blocker(阻断级)/ major(重大)/ minor(次要)/ nit(吹毛求疵)**)。
5. 将一份结构化报告写入 `./reviews/<timestamp>-<target-slug>.md`。

每一条 blocker 和 major 级别的发现都附带一个具体的建议修复方案,而不只是抱怨。

## 何时使用

- 在推送一个功能分支之前
- 作为 PR 合并前的把关环节(尤其适用于没有人工评审者的个人 / 小团队项目)
- 对你拿不准的改动,充当“第二双眼睛”
- 用于定期审计——把它指向 `HEAD~10..HEAD`,扫描最近 10 次提交

## 何时*不要*使用

- 它不能替代测试。它不会运行你的代码。
- 对于横跨多个文件、没有清晰单一 PR 落点的架构性问题,它无法发现。
- 它的调校倾向于“具体且谨慎”,而非“自信却出错”。如果你想要最大限度的吹毛求疵,请使用 linter。

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `target` | 是 | — | `HEAD~1..HEAD` 或 `src/auth.ts` 或 `https://github.com/owner/repo/pull/123` |
| `focus` | 否 | `all` | `security`(可选值之一:all、correctness、security、performance、style) |
| `severity_threshold` | 否 | `nit` | `major`(抑制低于该严重程度的发现) |

## 兼容性

| 平台 | 状态 | 说明 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 需要 shell 访问权限以使用 git。GitHub PR 链接需要可选的 `github` MCP 服务器。 |
| GPT | Supported(已支持,未测试) | 手动粘贴的 Custom GPT 变体。使用 `--platform gpt` 安装,并将导出的指令粘贴到 GPT 编辑器中。 |

## 可选 MCP 服务器

本 pack 在没有任何 MCP 服务器的情况下也能完整工作,它通过 shell 使用本地的 `git`。如果你想**通过 URL 评审 GitHub PR**,请在你的项目中安装 github MCP 服务器:

```bash
claude mcp add github --transport stdio --command npx --args @modelcontextprotocol/server-github
```

即便没有它,你仍然可以通过从本地克隆传入一个 git ref 范围来进行评审(这通常也正是你想要的方式)。

## 安装

在仓库根目录下:

```bash
npx skillmarket install code-review-assistant <your-project>
npx skillmarket install code-review-assistant <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/code-review-assistant /path/to/your/project
```

Claude Code 安装会将一个代理文件(`code-reviewer.md`)复制到
`<your-project>/.claude/agents/`。GPT 安装则会在
`skill-market-exports/code-review-assistant/` 下导出一个可直接粘贴的指令文件。

## 试用

安装完成后,在 Claude Code 中打开你的项目并说:

> 让 code reviewer 检查 **`HEAD~1..HEAD`**。

或者带上一个关注点:

> 让 code reviewer 对 **`src/**/*.ts`** 做一次安全评审。

## 这个 pack 为何如此设计

如果你打算把它当作模板使用,以下几点设计说明值得留意:

- **单代理,无编排。** 当一项工作天然是顺序进行、又没有可并行的有意义子任务时,单个代理就是正确的形态。避免那些没有真正理由非要多代理不可的多代理设计。
- **提示词中有严格的严重程度评级标准。** 模糊的严重程度(“重要”“次要”)是代码评审代理最常见的失败之处。该提示词用具体标准定义了 blocker / major / minor / nit。
- **硬性规则:每条发现都引用 `file:line`。** 这能阻止代理编造无法在真实代码中锚定的模糊担忧。
- **硬性规则:每条 blocker / major 都附带修复方案。** 这迫使代理给出一个具体的建议,从而使其论断可被证伪。
- **报告写入磁盘,而非聊天窗口。** 聊天中的长篇报告会被滚走。文件则可做 diff、可分享,并能让人直接跳转到具体的发现。

完整的格式规范见 [`../../spec/PACK_FORMAT.md`](../../spec/PACK_FORMAT.md)。

## 局限性

- 无法运行代码,因此它无法验证建议的修复方案是否真的能编译通过或通过测试。
- 性能方面的发现是启发式的——没有性能分析(profiling)。
- 安全评审是尽力而为,不能替代专门的 SAST 工具,也不能替代由安全专业人员对高风险代码进行的评审。
- 对于非常大的 diff(超过 2000 行),预期代理会做概要总结,而非逐行审查。请将此类改动拆分成更小的评审。

## 版本

`0.1.0` —— 首个参考版本。已在 Claude Sonnet 4.5 上测试。

## 许可证

Apache-2.0。
