> 🌐 **本文为机器辅助翻译,内容以英文原版为准。** 如有歧义请以 [English README](./README.md) 为准。
> Machine-assisted translation — the [English README](./README.md) is authoritative.

# Pre-Commit Checker

一道在你提交前运行的专注关卡。它会检测你的工具链,仅针对暂存的改动运行 lint + 类型检查 + 测试,并告诉你是否可以放心推送。

专为那些总是在推送 10 分钟后才从 CI 得知某处出了问题的独立开发者打造。

## 它的功能

给定暂存的改动(默认)或你的整个工作区(`--all`),该 agent 会:

1. 检测项目属于 Node / Python / Go / Rust / Ruby(若无法判断则会询问)。
2. 运行项目原生的检查:lint、类型检查、测试。
3. 可选地运行一次依赖漏洞扫描(`--security`)。
4. 给出单一的 **PASS** 或 **FAIL** 结果,并附上逐项检查的明细。

它**不会**修改你的代码。它只负责报告。

## 你需要提供什么

| 输入 | 是否必填 | 含义 |
|---|---|---|
| `scope` | 否 | `staged`(默认)、`all`(包含未暂存的改动)、`last-commit`(HEAD~1..HEAD) |
| `include_security_scan` | 否 | 设为 `true` 则同时运行 `npm audit` / `pip-audit` / `cargo audit`。默认为 false |
| `save_report` | 否 | 设为 `true` 则把完整报告保存到磁盘 |

## 你会得到什么

- 一行 **PASS** 或 **FAIL**。
- 逐项检查的结果:lint(通过 / N 个问题)、类型检查(通过 / N 个错误)、测试(X 个通过 / Y 个失败)。
- 对于每个失败项:file:line、对应的规则或错误,以及修剪到相关行的实际命令输出。

## 兼容性

| 平台 | 状态 | 备注 |
|---|---|---|
| Claude Code | ✓ Supported(已支持) | 需要 `shell` 来运行项目原生工具 |
| GPT | Supported (untested)(已支持,未经测试) | 需手动粘贴的 Custom GPT 变体。可基于粘贴的 diff、上传的文件以及命令输出运行。 |

## 工具链检测

该 agent 通过仓库根目录下的文件来识别项目:

| 文件 | 推断出的工具链 | 检查项 |
|---|---|---|
| `package.json` | Node | `npm run lint`、`tsc --noEmit`、`npm test`,可选 `npm audit` |
| `pyproject.toml` 或 `setup.py` | Python | `ruff check`、`mypy`、`pytest`,可选 `pip-audit` |
| `go.mod` | Go | `golangci-lint run` 或 `go vet`、`go test`,可选 `govulncheck` |
| `Cargo.toml` | Rust | `cargo clippy`、`cargo check`、`cargo test`,可选 `cargo audit` |
| `Gemfile` | Ruby | `rubocop`、`rspec`,可选 `bundle audit` |

如果不存在任何可识别的配置文件,该 agent 会请用户指定要运行的命令。

## 安装

```bash
npx skillmarket install pre-commit-checker <your-project>
npx skillmarket install pre-commit-checker <your-project> --platform gpt
```

或使用 shell 安装脚本:

```bash
./install/install-pack.sh packs/pre-commit-checker /path/to/your/project
```

GPT 安装方式会在 `skill-market-exports/pre-commit-checker/` 下导出一份可直接粘贴的指令文件。

## 试用

安装后,暂存一些改动并说:

> Use the pre-commit-checker subagent.

该 agent 会使用你的暂存区,并在 30 秒至 2 分钟内反馈结果,具体取决于测试套件的规模。

## 接入 git 钩子(可选)

本 pack 的设计初衷是手动调用。如果你希望它为每一次提交把关,可以安装一个 `pre-commit` 钩子,以非交互方式调用 Claude Code——但请注意,真实的测试套件往往比 30 秒的提交节奏要慢。大多数用户在自认为完成工作时临时运行它,能获得更大的价值。

## 它不是什么

- 不是 CI 的替代品。CI 才是权威标准;本工具只是反馈。
- 不是安全工具。可选的安全扫描仅针对依赖漏洞——它不会读取你的代码来查找漏洞。(那是 `code-reviewer` pack 的工作。)
- 不是修复工具。它告诉你哪里有问题;修复要靠你自己。
