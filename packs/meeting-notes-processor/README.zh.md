> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Meeting Notes Processor(会议纪要处理器)

一个由三个 agent 组成的团队,能把原始的会议记录转写文本变成一份排版精美的 Notion 页面,其中包含摘要、决议和带跟踪的待办事项,随后还可以选择在 Slack 中发布通知。它专为办公室里反复出现的工作流而设计——“会议结束 → 总得有人来写纪要”。它就是来替代那个“有人”的。

> **参考包(Reference pack)。** 这是 [Skill Pack v1.0 格式](../../spec/PACK_FORMAT.md)的第三个参考示例。它演示了**必需 MCP 服务器**模式、**可选 MCP 服务器**模式,以及一个真实的办公自动化用例。

## 它能做什么

你这样要求:*“处理 `./transcripts/2026-05-15-product-review.txt` 这份会议记录,并把它发布到我们 Notion 中的 ‘Meeting Notes’ 页面下。”*

这个包会:

1. **在一轮提问中确认会议记录和 Notion 目标位置。**
2. **并行派发两名工人:**
   - `summary-writer` 提取一段 3 到 5 句的执行摘要、达成的决议,以及尚未解决的开放性问题。
   - `action-extractor` 抽取每一项待办事项,附带负责人、截止日期和置信度评分。
3. **撰写最终的 Notion 页面**,以结构化的版式将所有内容整合在一起。
4. **在发布前与你确认**(唯一一处强制检查点——Notion 的改动很难撤销)。
5. **通过 Notion MCP 服务器发布到 Notion**,在你指定的父页面下创建一个新页面。
6. **写入本地 markdown 备份**到 `./meeting-notes/<date>-<slug>.md`。
7. **可选地发布到 Slack**(如果你指定了频道且已配置 Slack MCP)。

你会得到:

- 一份整洁的 Notion 页面,包含摘要、决议、待办事项复选框以及开放性问题
- 一份本地 markdown 备份(以防 Notion 日后被修改或归档)
- 一条可选的 Slack 通知,带有指回该 Notion 页面的链接
- 每项待办事项上的置信度评分,方便你对推断结果进行核查

## 团队成员

| Agent | 角色 | 它做什么 |
|---|---|---|
| `notes-coordinator` | 经理(面向用户) | 确认输入、并行派发工人、撰写最终页面、发布到 Notion,并可选地发到 Slack |
| `summary-writer` | 工人 | 读取会议记录 → 执行摘要 + 决议 + 开放性问题 |
| `action-extractor` | 工人 | 读取会议记录 → 带负责人、截止日期、置信度的待办事项 |

你只需要和经理对话。两名工人会在幕后并行运行。

## 你需要提供什么

| 输入 | 是否必填 | 默认值 | 示例 |
|---|---|---|---|
| `transcript_path` | 是 | — | `./transcripts/2026-05-15-product-review.txt` |
| `notion_parent_page_id` | 是 | — | `https://www.notion.so/myworkspace/Meeting-Notes-abc123` |
| `meeting_title` | 否 | 从会议记录中推断 | "Product Review — Q2 Planning" |
| `attendees` | 否 | 从发言人标签中推断 | "Sarah, Marcus, Priya, Diego" |
| `post_to_slack_channel` | 否 | 无 | `#product` |

## 兼容性

| 平台 | 状态 | 备注 |
|---|---|---|
| Claude Code | ✓ Supported(支持) | 需要 Notion MCP。Slack MCP 可选。 |
| GPT | Supported (untested)(支持,未测试) | 手动粘贴的 Custom GPT 变体。生成可直接用于 Notion 的纪要和可直接用于 Slack 的文案;除非用户配置了 actions,否则不会自动发布。 |

## 必需:Notion MCP 服务器

这是参考集中唯一一个**需要** MCP 服务器的包。在使用之前请先在你的项目中安装它:

```bash
claude mcp add notion --transport stdio --command npx --args -y --args @notionhq/notion-mcp-server
```

然后按照 [Notion MCP 服务器文档](https://github.com/makenotion/notion-mcp-server)配置你的 Notion 集成令牌。该 MCP 需要对你将要发布到的父页面拥有**写入(write)**权限。

如果你在运行此包时尚未配置 Notion MCP,经理会停下来并告诉你。如果你愿意,也可以选择进入仅本地模式(只生成 markdown 备份,不发布到 Notion)。

## 可选:Slack MCP 服务器

用于在发布后发送通知:

```bash
claude mcp add slack --transport stdio --command npx --args -y --args @modelcontextprotocol/server-slack
```

如果你不安装它,Slack 发布会被静默跳过。如果你指定了 `post_to_slack_channel` 但并未安装该 MCP,经理会在最终报告中提到这一点。

## 安装此包

在仓库根目录下:

```bash
npx skillmarket install meeting-notes-processor <your-project>
npx skillmarket install meeting-notes-processor <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/meeting-notes-processor /path/to/your/claude/project
```

Claude Code 安装会把三个 agent 文件复制到
`<your-project>/.claude/agents/`。GPT 安装会在
`skill-market-exports/meeting-notes-processor/` 下导出一份可直接粘贴的指令文件。

## 试用一下

在安装之后(并在配置好 Notion MCP 之后):

> 处理 `./transcripts/today.txt` 这份会议记录。Notion 父页面:`https://www.notion.so/myworkspace/Meeting-Notes-abc123`。标题:"Engineering sync"。发布到 `#eng-updates`。

## 这个包为什么这样设计

如果你打算构建自己的包,有几个值得留意的设计选择:

- **工人并行运行。** 两名工人各自独立地读取同一份输入。经理在单次 `Task` 调用中派发它们。相比顺序派发,这大约能把实际耗时(wall-clock time)减半。
- **只有一处强制检查点,别无其他。** 发布到共享的 Notion 是不可逆的(或者说很难干净地撤销),所以经理会暂停以等待确认。其余环节一律采用默认值,以保持流程紧凑。
- **始终保留本地备份。** Notion 页面可能被修改、归档或意外删除。markdown 备份才是可长期保存的记录。
- **待办事项带置信度评分。** 这迫使工人对置信度做出明确判断,从而让用户的审阅更快(高置信度的条目可以一眼通过;低置信度的则需要仔细推敲)。
- **Slack 失败不致命。** 如果在 Notion 发布成功之后 Slack 发布失败,本次运行仍被视为成功。不要让一个可选频道拖垮主工作流。

格式规范见 [`../../spec/PACK_FORMAT.md`](../../spec/PACK_FORMAT.md)。

## 局限性

- 会议记录的质量决定了输出质量的下限。一份语句混乱、没有发言人标签的 Otter 转写文本,只会产出含糊的待办事项。
- Notion MCP 需要按项目(per-project)配置,而非按包(per-pack)配置——你无法把 Notion 凭据直接打包进这个包里。
- 这个包假定每个会议记录文件只对应一场会议。如果同一个文件里有多场背靠背的连续会议,请先把它们拆分开。
- 暂不支持视频/音频输入——请自备转写文本。

## 版本

`0.1.0` — 首个参考版本。已在搭配 Notion MCP 的 Claude Sonnet 4.5 上测试。

## 许可证

Apache-2.0。
