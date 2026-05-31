/**
 * Internationalization (i18n) for the Skill Market site.
 *
 * Two locales, served from locale-prefixed routes (`/en/...`, `/zh/...`) so each
 * language is separately indexable. This module holds:
 *   - the locale list + small helpers (localeHref, stripLocale)
 *   - the full UI-chrome dictionary (en + zh), type-checked for parity
 *   - a controlled-vocabulary term map for the role/category/audience slugs that
 *     appear on cards and in metadata
 *
 * The brand name "Skill Market" and all identifiers/commands stay untranslated.
 */

export const locales = ["en", "zh"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(x: string | undefined): x is Locale {
  return !!x && (locales as readonly string[]).includes(x);
}

/** Build a locale-prefixed href from an app path (`/`, `/packs`, `/packs/foo`). */
export function localeHref(locale: Locale, path = "/"): string {
  const clean = !path ? "/" : path;
  if (clean === "/") return `/${locale}`;
  return `/${locale}${clean.startsWith("/") ? clean : `/${clean}`}`;
}

/** Strip a leading `/en` or `/zh` from a pathname, returning the locale-less path. */
export function stripLocale(pathname: string): string {
  const m = pathname.match(/^\/(en|zh)(\/.*)?$/);
  if (m) return m[2] ?? "/";
  return pathname || "/";
}

/**
 * Build the Next.js `alternates` metadata for a given app path: a self-canonical
 * URL for the current locale plus hreflang `languages` for every locale (and
 * `x-default` → English). Resolved against `metadataBase`.
 */
export function alternatesFor(locale: Locale, path = "/") {
  return {
    canonical: localeHref(locale, path),
    languages: {
      en: localeHref("en", path),
      zh: localeHref("zh", path),
      "x-default": localeHref("en", path),
    },
  };
}

// ─────────────────────────────────────────────────────────────────────
// UI-chrome dictionary
// ─────────────────────────────────────────────────────────────────────

const en = {
  meta: {
    htmlLang: "en",
    ogLocale: "en_US",
    siteTitle: "Skill Market — agent skill packs",
    siteDescription:
      "A marketplace for specialized agent skill packs. Install a pre-built team of agents that does a specific job, instead of tuning your own from scratch.",
    browseTitle: "Browse skill packs — Skill Market",
    aboutTitle: "About — Skill Market",
    aboutDescription:
      "Skill Market is a marketplace for installable agent skill packs. Packs deliver a role, not a capability.",
    notFoundTitle: "Not found — Skill Market",
    packTitleSuffix: " — Skill Market",
  },
  common: {
    brand: "Skill Market",
    browsePacks: "Browse packs",
    about: "About",
    github: "GitHub",
    footerTagline: "Skill Market — pre-alpha",
    footerPackFormat: "Pack format",
    backToPacks: "← All packs",
    backHome: "← Home",
    tested: "tested",
    untested: "untested",
    agentCount: (n: number) => `${n} agent${n === 1 ? "" : "s"}`,
  },
  home: {
    heroTitle: "A pre-built team of agents for the job you actually have.",
    heroSubtitle:
      "Install a code reviewer, a research assistant, a customer-interview synthesizer, or a meeting-notes processor into Claude Code in one command. No prompt tuning. No multi-agent plumbing.",
    heroBrowse: (n: number) => `Browse ${n} pack${n === 1 ? "" : "s"} →`,
    heroHowItWorks: "How it works",
    builtFor: "Built for",
    seePack: "See pack →",
    howItWorksTitle: "How it works",
    step1Title: "Find the pack for your job",
    step1Body:
      "Packs are organized by role — code reviewer, researcher, PM synthesizer. Pick one. Every listing shows what it does, what it needs, and what you get back.",
    step2Title: "Add it — one command, or no code",
    step2BodyPre: "Run ",
    step2BodyPost:
      " for Claude Code — or, for many packs, just copy the prompt into ChatGPT or Claude. No setup either way.",
    step3Title: "Delegate the job",
    step3Body:
      "Talk to the pack's entry-point agent. For team packs, a manager orchestrates sub-agents and reports back when done.",
    featuredTitle: "Featured packs",
    featuredSeeAll: "See all →",
    whyTitle: "Why specialized packs",
    whyBody:
      "A general AI assistant makes you re-explain your job every time. A skill pack is that job, packaged — the steps, the team of agents, and the tools — so you install it once and get to work. They're plain files you can read and fork, so there's no lock-in.",
    whyLink: "More about the format and the thesis →",
  },
  quiz: {
    title: "Not sure where to start?",
    subtitle: "Pick the job you want done — we'll point you to the right pack.",
    bestMatch: "best match:",
    topMatches: (n: number) => `top ${n} matches:`,
    jobs: {
      code: { label: "Ship better code", blurb: "review diffs, gate commits, write release notes" },
      research: { label: "Do research", blurb: "survey the literature, design & run experiments, draft the paper" },
      users: { label: "Understand users & meetings", blurb: "synthesize interviews, turn meetings into action items" },
      data: { label: "Make sense of data", blurb: "explore a dataset, get honest figures + a findings report" },
      win: { label: "Win funding & deals", blurb: "grant narratives, researched cold outreach" },
      learn: { label: "Learn & study", blurb: "turn material into review-ready flashcards" },
      media: { label: "Make a video", blurb: "cut from a script, caption, and render existing footage" },
    },
  },
  browse: {
    title: "All skill packs",
    subtitle: (n: number) =>
      `${n} pack${n === 1 ? "" : "s"} available. Click one to see what it does and how to install it.`,
    searchPlaceholder: "Search packs by name, description, tag...",
    filterBuiltFor: "Built for",
    filterRole: "Role",
    filterPlatform: "Platform",
    filterSize: "Size",
    filterAll: "All",
    filterSolo: "Solo (1 agent)",
    filterTeam: "Team (2+)",
    showing: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    clearFilters: "Clear filters",
    noneInDir: "No packs found in the packs/ directory.",
    noneMatch: "No packs match these filters.",
    by: (handle: string) => `by @${handle}`,
  },
  pack: {
    singleAgent: "single agent",
    agentTeam: (n: number) => `${n}-agent team`,
    forAudience: (a: string) => `for ${a}`,
    testedChip: "✓ tested on Claude Code",
    untestedChip: "untested",
    howItWorks: "How it works",
    getStarted: "Get started",
    useNowNoCode: "Use it now — no install, no code",
    orInstall: "Or install it into Claude Code",
    installInto: "Install it into Claude Code",
    devOnlyNote:
      "This pack runs inside Claude Code (a coding assistant). One command drops the agent into your project — no prompt tuning.",
    thenOpenPre: "Then open your project in Claude Code and ask the ",
    thenOpenPost:
      " agent to do its job. Reversible — every install is logged.",
    whatItDoes: "What it does for you",
    youGiveIt: "You give it",
    youGetBack: "You get back",
    optional: "(optional)",
    team: "The team",
    agent: "The agent",
    howTogether: "How they work together",
    realRun: "A real run",
    exampleInput: "Example input",
    exampleOutput: "Example output",
    devDetailsTitle: "Details for developers",
    devDetailsSubtitle:
      "Install variants, compatibility, required tools, full README, metadata",
    show: "Show ▾",
    hide: "Hide ▴",
    install: "Install",
    shellInstaller: "Or use the shell installer",
    compatibility: "Compatibility",
    colPlatform: "Platform",
    colStatus: "Status",
    colNotes: "Notes",
    supported: "✓ Supported",
    supportedUntested: "Supported (untested)",
    planned: "⏳ Planned",
    notSupported: "Not supported",
    requiredTools: "Required tools",
    mcpServers: "MCP servers",
    readmeTitle: "From the pack README",
    readmeFallbackNote: "",
    transNote: "",
    metadata: "Metadata",
    metaId: "ID",
    metaSchema: "Schema version",
    metaCategory: "Category",
    metaAudience: "Audience",
    metaTags: "Tags",
    roleManager: "manager",
    roleWorker: "worker",
    roleSolo: "solo",
  },
  phone: {
    body: "No Claude Code? This pack also runs as a plain assistant inside a phone AI app. Copy the prompt and paste it into a ChatGPT Custom GPT, a Claude Project, or a Gemini Gem — then send it your input in chat. No shell or files needed.",
    copy: "Copy prompt",
    copied: "Copied ✓",
    preview: "Preview the prompt",
  },
  gallery: {
    enlarge: (label: string) => `Enlarge ${label}`,
    close: "Close",
    screenshot: (name: string, i: number) => `${name} screenshot ${i}`,
    media: (name: string, i: number) => `${name} media ${i}`,
  },
  error: {
    label: "Something broke",
    title: "That didn't go as planned.",
    body: "An unexpected error occurred while rendering this page. You can retry, or head back to the catalog.",
    retry: "Try again",
    browse: "Browse packs",
  },
  notFound: {
    label: "404",
    title: "This page wandered off.",
    body: "The pack or page you're looking for doesn't exist (or moved). Browse the catalog to find the role you need.",
    browse: "Browse packs →",
    home: "Home",
  },
  og: {
    homeSubtitle:
      "Install a role — code reviewer, researcher, analyst — in one command.",
    homeFooter: "Open-source agent skill packs · Apache-2.0",
    packAlt: "A Skill Market agent skill pack",
    packTested: "tested on Claude Code",
  },
  about: {
    title: "About Skill Market",
    subtitle: "What it is, who it's for, and why role-shaped packs matter.",
    body: `## What this is

**Skill Market** is a marketplace for agent skill packs — pre-built teams of agents that fulfill a specific role. Install one with \`npx skillmarket install <pack-id>\` and the agent files drop into \`.claude/agents/\`. Talk to the entry-point agent and the team does the job.

A pack might be a single agent (a code reviewer that reads diffs) or a coordinated team (a research-assistant pack with a manager, a paper finder, and a paper analyst). What they have in common: each delivers *a role* — not a feature, not a prompt template, not a capability the model already has.

## Role, not capability

Existing catalogs — Anthropic's skill registry, OpenAI plugins, the various "awesome-prompts" repos — optimize for *what the model can do*. They sort by capability: summarize, translate, search, transform.

A pack answers a different question: **"what job do I want done?"** For a non-technical user, that's the question they actually have. For a developer, it's the difference between assembling agents and dropping in a working team.

We commit to the role — including the workflow, the coordination between sub-agents, the inputs and outputs as a contract. A capability-level catalog can't do that, structurally.

## How the format works

A pack is a directory of plain files:

- \`pack.yaml\` — the manifest. Who made it, what it does, what platforms it runs on, what tools it needs, what the inputs and outputs are.
- \`agents/\` — host-native agent files. For Claude Code, that's a YAML frontmatter (\`name\`, \`description\`, \`tools\`) plus the system prompt as Markdown.
- \`examples/\` — real input/output pairs so you know what you're installing.
- \`platforms/\` (optional) — per-platform overrides. The same pack can ship a Claude-Code-native variant and a Custom-GPT-paste variant, with different prompts tuned per host.

Packs are plain YAML and Markdown. You can read them, fork them, diff them, review them. There's no proprietary container.

See the [full format spec](https://github.com/skill-market/skill-market/blob/main/spec/PACK_FORMAT.md) for the field-by-field reference.

## Who it's for

Anyone who wants to delegate a recurring job to an agent without building the team themselves. Today the packs span:

- **Solo developers** — code review, changelog writing, pre-commit checks
- **Researchers + grad students** — literature review, ideation, experiment design, and paper synthesis
- **Analysts + operators** — tabular data analysis and grant drafting
- **Product managers** — customer-interview synthesis, meeting-notes processing
- **Founders + sellers** — cold outreach research and drafting
- **Students + self-learners** — flashcard generation from study material
- **Creators + educators** — transcript-driven video editing and study material conversion

The first version targets Claude Code as the host platform. Thirteen packs also ship Custom GPT manual-paste variants; the runtime-heavy packs stay Claude-Code-only until there is a real hosted runtime.

## The quality bar

Anyone can submit a pack via PR. Submissions pass through automated validation (schema check + smoke install) and a human review against a public quality bar — atomic facts in examples, no invented behavior, honest \`tested: true\` flags, no scope sprawl.

Reject reasons stay on the PR. The bar is real. It's how the marketplace becomes a signal rather than a flood.

See [REVIEW_BAR.md](https://github.com/skill-market/skill-market/blob/main/REVIEW_BAR.md) for what gets accepted.

## Privacy

Browsing the catalog requires no account. The CLI asks before sending anonymous install telemetry; if enabled, it sends pack ID, platform, success/failure, and coarse error class only. It does not send local paths, prompts, source code, project contents, environment variables, or API keys.

## What's next

Roughly in this order:

- More packs across more audiences (the next 5-10 are queued)
- Open submissions — the contribution flow is live; the first external creators are coming
- Signed packs and an eval framework so the trust signal is verifiable
- Multi-platform: broader Gemini / Claude Skills variants where quality survives the port
- Private packs and team management for orgs that need them

The thesis: in 12 months, when someone asks "how should I get an agent to do X?", the answer should usually be "install a pack for X." That's what we're building toward.`,
    footer:
      "Open source on [GitHub](https://github.com/skill-market/skill-market). Apache-2.0 licensed.",
  },
};

export type Dict = typeof en;

const zh: Dict = {
  meta: {
    htmlLang: "zh-CN",
    ogLocale: "zh_CN",
    siteTitle: "Skill Market —— 智能体技能包市场",
    siteDescription:
      "一个面向专门化智能体「技能包」的市场。一条命令装好一支预先组好的智能体团队来完成某项具体工作,而不必从零开始自己调教。",
    browseTitle: "浏览技能包 —— Skill Market",
    aboutTitle: "关于 —— Skill Market",
    aboutDescription:
      "Skill Market 是一个可安装的智能体技能包市场。技能包交付的是一个「角色」,而不是一项「能力」。",
    notFoundTitle: "未找到 —— Skill Market",
    packTitleSuffix: " —— Skill Market",
  },
  common: {
    brand: "Skill Market",
    browsePacks: "浏览技能包",
    about: "关于",
    github: "GitHub",
    footerTagline: "Skill Market —— 内测预览版",
    footerPackFormat: "技能包格式",
    backToPacks: "← 全部技能包",
    backHome: "← 返回首页",
    tested: "已验证",
    untested: "未验证",
    agentCount: (n: number) => `${n} 个智能体`,
  },
  home: {
    heroTitle: "为你真正要做的工作,预先组好的一支智能体团队。",
    heroSubtitle:
      "一条命令,即可把代码审查员、研究助理、用户访谈分析师或会议纪要处理器装进 Claude Code。无需调教提示词,也无需自己搭建多智能体协作。",
    heroBrowse: (n: number) => `浏览 ${n} 个技能包 →`,
    heroHowItWorks: "工作原理",
    builtFor: "适合谁用",
    seePack: "查看技能包 →",
    howItWorksTitle: "工作原理",
    step1Title: "找到适合你工作的技能包",
    step1Body:
      "技能包按「角色」组织 —— 代码审查员、研究员、产品访谈分析师。挑一个即可。每个条目都会说明它做什么、需要什么,以及你会得到什么。",
    step2Title: "装上它 —— 一条命令,或零代码",
    step2BodyPre: "在 Claude Code 中运行 ",
    step2BodyPost:
      ";对许多技能包来说,你也可以直接把提示词复制到 ChatGPT 或 Claude 里。两种方式都无需任何配置。",
    step3Title: "把工作交给它",
    step3Body:
      "与技能包的入口智能体对话即可。对于团队型技能包,会有一个管理者来调度各个子智能体,完成后向你汇报。",
    featuredTitle: "精选技能包",
    featuredSeeAll: "查看全部 →",
    whyTitle: "为什么要用专门化的技能包",
    whyBody:
      "通用 AI 助手每次都要你重新解释一遍自己的工作。而技能包就是把那项工作打包好 —— 步骤、智能体团队和所需工具一应俱全 —— 安装一次,即可开工。它们都是你能读懂、能复刻的纯文本文件,因此不存在被锁定的问题。",
    whyLink: "进一步了解技能包格式与理念 →",
  },
  quiz: {
    title: "不知道从哪开始?",
    subtitle: "选择你想完成的工作 —— 我们帮你找到合适的技能包。",
    bestMatch: "最佳匹配:",
    topMatches: (n: number) => `前 ${n} 个匹配:`,
    jobs: {
      code: { label: "写出更好的代码", blurb: "审查 diff、把关提交、撰写发布说明" },
      research: { label: "做研究", blurb: "调研文献、设计并运行实验、起草论文" },
      users: { label: "读懂用户与会议", blurb: "综合分析访谈、把会议转成行动项" },
      data: { label: "看懂数据", blurb: "探索数据集,得到真实的图表与发现报告" },
      win: { label: "拿下经费与订单", blurb: "项目申报叙述、有调研支撑的陌生开发" },
      learn: { label: "学习与备考", blurb: "把学习材料变成可复习的记忆卡片" },
      media: { label: "做一段视频", blurb: "按脚本剪辑、加字幕,并渲染已有素材" },
    },
  },
  browse: {
    title: "全部技能包",
    subtitle: (n: number) =>
      `共有 ${n} 个技能包。点击任意一个,查看它能做什么以及如何安装。`,
    searchPlaceholder: "按名称、描述或标签搜索技能包……",
    filterBuiltFor: "适合谁用",
    filterRole: "角色",
    filterPlatform: "平台",
    filterSize: "规模",
    filterAll: "全部",
    filterSolo: "单体(1 个智能体)",
    filterTeam: "团队(2 个及以上)",
    showing: (shown: number, total: number) => `显示 ${shown} / ${total}`,
    clearFilters: "清除筛选",
    noneInDir: "在 packs/ 目录中未找到任何技能包。",
    noneMatch: "没有符合当前筛选条件的技能包。",
    by: (handle: string) => `作者 @${handle}`,
  },
  pack: {
    singleAgent: "单个智能体",
    agentTeam: (n: number) => `${n} 个智能体的团队`,
    forAudience: (a: string) => `面向${a}`,
    testedChip: "✓ 已在 Claude Code 上验证",
    untestedChip: "未验证",
    howItWorks: "工作原理",
    getStarted: "开始使用",
    useNowNoCode: "立即使用 —— 免安装、零代码",
    orInstall: "或安装到 Claude Code",
    installInto: "安装到 Claude Code",
    devOnlyNote:
      "本技能包在 Claude Code(一款编程助手)中运行。一条命令即可把智能体放进你的项目 —— 无需调教提示词。",
    thenOpenPre: "然后在 Claude Code 中打开你的项目,让 ",
    thenOpenPost: " 智能体开始工作即可。操作可逆 —— 每次安装都会被记录。",
    whatItDoes: "它能为你做什么",
    youGiveIt: "你提供",
    youGetBack: "你得到",
    optional: "(可选)",
    team: "智能体团队",
    agent: "智能体",
    howTogether: "它们如何协作",
    realRun: "真实运行示例",
    exampleInput: "输入示例",
    exampleOutput: "输出示例",
    devDetailsTitle: "面向开发者的细节",
    devDetailsSubtitle: "安装方式、兼容性、所需工具、完整 README、元数据",
    show: "展开 ▾",
    hide: "收起 ▴",
    install: "安装",
    shellInstaller: "或使用 shell 安装脚本",
    compatibility: "兼容性",
    colPlatform: "平台",
    colStatus: "状态",
    colNotes: "备注",
    supported: "✓ 已支持",
    supportedUntested: "已支持(未验证)",
    planned: "⏳ 计划中",
    notSupported: "不支持",
    requiredTools: "所需工具",
    mcpServers: "MCP 服务器",
    readmeTitle: "来自技能包 README",
    readmeFallbackNote: "本技能包暂无中文 README,以下为英文原文。",
    transNote: "本页面部分内容为机器辅助翻译,以英文版为准。",
    metadata: "元数据",
    metaId: "ID",
    metaSchema: "Schema 版本",
    metaCategory: "分类",
    metaAudience: "适用人群",
    metaTags: "标签",
    roleManager: "管理者",
    roleWorker: "执行者",
    roleSolo: "独立",
  },
  phone: {
    body: "没有 Claude Code?本技能包也能作为一个纯对话助手在手机 AI 应用里运行。复制下面的提示词,粘贴到 ChatGPT Custom GPT、Claude Project 或 Gemini Gem 中 —— 然后在对话里把你的输入发给它即可。无需命令行,也无需文件。",
    copy: "复制提示词",
    copied: "已复制 ✓",
    preview: "预览提示词",
  },
  gallery: {
    enlarge: (label: string) => `放大:${label}`,
    close: "关闭",
    screenshot: (name: string, i: number) => `${name} 截图 ${i}`,
    media: (name: string, i: number) => `${name} 媒体 ${i}`,
  },
  error: {
    label: "出错了",
    title: "事情没有按计划进行。",
    body: "渲染此页面时发生了意外错误。你可以重试,或返回技能包目录。",
    retry: "重试",
    browse: "浏览技能包",
  },
  notFound: {
    label: "404",
    title: "这个页面走丢了。",
    body: "你要找的技能包或页面不存在(或已移动)。去目录里看看,找到你需要的那个角色。",
    browse: "浏览技能包 →",
    home: "返回首页",
  },
  og: {
    homeSubtitle: "一条命令,装好一个角色 —— 代码审查员、研究员、分析师。",
    homeFooter: "开源智能体技能包 · Apache-2.0",
    packAlt: "一个 Skill Market 智能体技能包",
    packTested: "已在 Claude Code 上验证",
  },
  about: {
    title: "关于 Skill Market",
    subtitle: "它是什么、为谁而做,以及为什么「角色化」的技能包很重要。",
    body: `## 这是什么

**Skill Market** 是一个智能体技能包市场 —— 这些技能包是预先组好、用来履行某个特定「角色」的智能体团队。用 \`npx skillmarket install <pack-id>\` 安装其中一个,智能体文件就会落入 \`.claude/agents/\`。与入口智能体对话,团队便会完成这项工作。

一个技能包可以是单个智能体(比如读取 diff 的代码审查员),也可以是一支协作团队(比如带有管理者、论文检索员和论文分析员的研究助理技能包)。它们的共同点是:每一个交付的都是*一个角色* —— 而不是一项功能、一个提示词模板,也不是模型本就具备的某种能力。

## 交付角色,而非能力

现有的目录 —— Anthropic 的技能注册表、OpenAI 插件、各种 "awesome-prompts" 仓库 —— 都是围绕*模型能做什么*来优化的。它们按能力分类:总结、翻译、检索、转换。

而技能包回答的是另一个问题:**「我想把什么活儿干完?」** 对非技术用户来说,这才是他们真正会问的问题。对开发者来说,这是「自己拼装智能体」和「直接放进一支能用的团队」之间的区别。

我们对这个角色负责到底 —— 包括工作流程、子智能体之间的协作,以及作为契约的输入与输出。一个停留在「能力」层面的目录,在结构上做不到这一点。

## 这种格式如何运作

一个技能包就是一个由纯文本文件组成的目录:

- \`pack.yaml\` —— 清单文件。谁做的、做什么、能在哪些平台运行、需要哪些工具、输入和输出是什么。
- \`agents/\` —— 宿主原生的智能体文件。对 Claude Code 而言,就是一段 YAML frontmatter(\`name\`、\`description\`、\`tools\`)外加以 Markdown 写成的系统提示词。
- \`examples/\` —— 真实的输入/输出样例,让你清楚自己装的是什么。
- \`platforms/\`(可选)—— 针对各平台的覆盖配置。同一个技能包可以同时提供 Claude-Code 原生版本和 Custom-GPT 粘贴版本,各自针对宿主调过提示词。

技能包都是纯粹的 YAML 和 Markdown。你可以阅读、复刻、对比、审查它们。这里没有任何专有封装。

完整的字段说明请参阅[格式规范](https://github.com/skill-market/skill-market/blob/main/spec/PACK_FORMAT.md)。

## 适合谁用

任何想把一项重复性工作交给智能体、又不想自己搭团队的人。目前的技能包覆盖:

- **独立开发者** —— 代码审查、撰写更新日志、提交前检查
- **研究人员与研究生** —— 文献综述、选题构思、实验设计与论文综合
- **分析师与运营** —— 表格数据分析与项目申报起草
- **产品经理** —— 用户访谈综合、会议纪要处理
- **创业者与销售** —— 陌生开发的调研与文案
- **学生与自学者** —— 从学习材料生成记忆卡片
- **创作者与教育者** —— 由文字稿驱动的视频剪辑,以及学习材料转换

第一个版本以 Claude Code 作为宿主平台。其中 13 个技能包还提供 Custom GPT 手动粘贴版本;运行负载较重的技能包在出现真正的托管运行时之前,暂时只支持 Claude Code。

## 质量标准

任何人都可以通过 PR 提交技能包。提交会经过自动化校验(schema 检查 + 冒烟安装)以及一道对照公开质量标准的人工评审 —— 样例中只放原子化事实、不编造行为、诚实标注 \`tested: true\`、不让范围蔓延。

驳回理由会保留在 PR 上。这道标准是认真的。正是它让这个市场成为一种「信号」,而不是一片「泛滥」。

哪些会被接受,请参阅 [REVIEW_BAR.md](https://github.com/skill-market/skill-market/blob/main/REVIEW_BAR.md)。

## 隐私

浏览目录无需账号。CLI 在发送匿名安装遥测前会先征求同意;若启用,它只发送技能包 ID、平台、成功/失败,以及粗粒度的错误类别。它不会发送本地路径、提示词、源代码、项目内容、环境变量或 API 密钥。

## 接下来

大致按这个顺序推进:

- 覆盖更多人群的更多技能包(接下来的 5-10 个已在排队)
- 开放投稿 —— 贡献流程已经上线,首批外部创作者即将到来
- 签名技能包与一套评测框架,让信任信号可被验证
- 多平台:在质量经得起移植的前提下,推出更广泛的 Gemini / Claude Skills 版本
- 私有技能包与团队管理,服务有此需求的组织

我们的判断是:12 个月后,当有人问「我该怎么让智能体去做 X?」时,答案通常应该是「装一个做 X 的技能包」。这就是我们正在努力的方向。`,
    footer:
      "在 [GitHub](https://github.com/skill-market/skill-market) 上开源,采用 Apache-2.0 许可证。",
  },
};

const dictionaries: Record<Locale, Dict> = { en, zh };

export function getDict(locale: Locale): Dict {
  return dictionaries[locale] ?? en;
}

// ─────────────────────────────────────────────────────────────────────
// Controlled-vocabulary term translation (role / category / audience slugs)
// ─────────────────────────────────────────────────────────────────────

const TERMS_ZH: Record<string, string> = {
  // categories
  "academic-research": "学术研究",
  creative: "创意制作",
  data: "数据分析",
  "developer-tools": "开发者工具",
  education: "教育学习",
  "office-automation": "办公自动化",
  "sales-and-marketing": "销售与市场",
  writing: "写作",
  // roles
  "code-reviewer": "代码审查员",
  "cold-outreach-writer": "陌生开发文案",
  "customer-interview-synthesizer": "用户访谈分析师",
  "data-analyst": "数据分析师",
  "experiment-designer": "实验设计师",
  "grant-writer": "项目申报撰写人",
  "meeting-assistant": "会议助理",
  "model-finetuner": "模型微调工程师",
  "paper-writer": "论文撰写人",
  "release-manager": "发布管理员",
  "research-assistant": "研究助理",
  "research-engineer": "研究工程师",
  "research-ideation": "研究选题",
  "study-companion": "学习伙伴",
  "video-editor": "视频剪辑师",
  // audiences
  "solo-developers": "独立开发者",
  "open-source-maintainers": "开源维护者",
  "small-engineering-teams": "小型工程团队",
  "product-managers": "产品经理",
  "engineering-managers": "工程经理",
  "executive-assistants": "行政助理",
  "small-business-owners": "小企业主",
  researchers: "研究人员",
  "grad-students": "研究生",
  "ml-practitioners": "机器学习从业者",
  analysts: "分析师",
  founders: "创业者",
  salespeople: "销售人员",
  marketers: "市场营销人员",
  students: "学生",
  "self-learners": "自学者",
  "content-creators": "内容创作者",
  educators: "教育工作者",
  teachers: "教师",
  designers: "设计师",
  "nonprofit-staff": "非营利组织成员",
  academic: "学术人员",
  "user-researchers": "用户研究员",
};

/**
 * Translate a controlled-vocabulary slug (role/category/audience). Falls back to
 * the de-slugged English ("solo-developers" → "solo developers") when no zh term
 * is mapped, so new slugs degrade gracefully instead of breaking.
 */
export function term(locale: Locale, slug: string): string {
  if (locale === "zh" && TERMS_ZH[slug]) return TERMS_ZH[slug];
  return slug.replace(/-/g, " ");
}
