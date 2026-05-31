> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Cold Email Research Team

一个由三个 agent 组成的团队,面向需要撰写个性化冷启动邮件(cold outreach)的创始人和销售。它**不是**模板生成器——你拿到的是一封经过调研、贴合发件人风格的邮件,只需一次修改即可发送。

核心理念:冷启动外联之所以难,不是因为写邮件本身有多难,而是因为*优质*的冷启动邮件要求你*真正在意这位潜在客户本身*,而"在意"是要花时间的。这个 pack 以机器的速度替你完成这份"在意"。

## 工作原理

| Agent | 角色 | 职责 |
|---|---|---|
| **outreach-orchestrator** | manager(管理者) | 与你对话,确认你的需求,协调各个 worker |
| **prospect-researcher** | worker(执行者) | 在网络上检索潜在客户:近期新闻、招聘动态、产品发布、内容输出。整理出一份附带 3 个候选切入角度的资料档案 |
| **email-drafter** | worker(执行者) | 结合你的语气风格与选定的切入角度起草邮件。最多 5 句话 |

## 你需要提供什么

| 输入 | 是否必填 | 说明 |
|---|---|---|
| `prospect` | 是 | 姓名 + 职位 + 公司、一个 LinkedIn URL,或仅一个公司名称 |
| `goal` | 否 | 这封邮件要争取的目标:`call`、`intro`、`response`、`demo`、`feedback`(默认 `call`) |
| `tone` | 否 | `direct`(创始人对创始人)、`warm`、`formal`(默认 `direct`) |

**强烈建议**在首次使用前:在 `.skill-market/sender-profile.md` 放一段简短的"发件人资料"(sender profile),用一段话描述你的语气风格、你的价值主张,以及你正在打造的产品。写手 agent 会在起草前先阅读它。没有这份资料,邮件就会显得很泛泛。

## 你会拿到什么

- **`outreach/<date>-<prospect-slug>.md`** —— 邮件草稿(5 句话),外加一段可选的后续跟进段落,供 4 天后发送
- **`outreach/<date>-<prospect-slug>-research.md`** —— 研究员整理的完整资料档案,附带引用来源,便于你核实(也可在日后再次联系同一潜在客户时复用)
- 资料档案与邮件正文会同时内联展示,这样你无需打开文件即可直接复制

## 兼容性

| 平台 | 状态 | 备注 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 需要 web search(网络搜索)+ web fetch(网页抓取) |
| GPT | Supported(已支持,未经测试) | 手动粘贴的 Custom GPT 变体。在同一段对话中完成调研、角度选择与起草。 |

## 安装

```bash
npx skillmarket install cold-email-research-team <your-project>
npx skillmarket install cold-email-research-team <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/cold-email-research-team /path/to/your/project
```

GPT 安装方式会在 `skill-market-exports/cold-email-research-team/` 下导出一份可直接粘贴的说明文件。

## 试用

安装完成后,先设置你的发件人资料(一次性操作):

```bash
mkdir -p .skill-market
cat > .skill-market/sender-profile.md <<'EOF'
I'm <name>, building <product> for <audience>. We solve <problem> for <ICP>.
Recent traction: <one specific number>. We're talking to <prospect type> about
<specific use case>. My voice: <direct/warm/...>. I avoid <jargon to avoid>.
EOF
```

然后在 Claude Code 中:

> Use the outreach-orchestrator subagent. Prospect: Maria Wong, Head of Engineering at Acme Corp.

## 它不是什么

- **不是群发工具。** 每次运行只产出*一封*邮件。规模化的个性化冷启动外联本质上就是一件成本高昂的事——这个 pack 正是这一现实的体现。如果你想要一千封套模板的邮件,那这个工具不适合你。
- **不能替代你掌握的背景信息。** 如果你确实见过这位潜在客户、与其交谈过,或了解一些公开网络查不到的信息,那么你自己写出的邮件会更好。请把这个工具用于真正的冷启动(或半熟半冷)外联。
- **对"发送"环节不持立场。** 这个 pack 负责写;发送由你来做。它不涉及 SMTP,也不做 CRM 记录。

## 坦诚的局限

- 研究员的水平只取决于公开网络的信息量。网络足迹稀薄的人只能产出内容单薄的资料档案——这时 agent 会如实说明,而不会编造。
- 这个 pack 拒绝凭空捏造。如果它找不到 3 个各不相同的切入角度,就会给出更少的角度并解释原因。
- 草稿终究只是草稿。请通读一遍。有时那个"钩子"在技术上准确无误,但在社交层面却显得唐突。请相信你自己的判断。
