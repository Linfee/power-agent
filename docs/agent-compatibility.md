---
type: Playbook
scope:
  - agent-compatibility
---

# 宿主兼容性与安装

Power-Agent 以**单个插件或包**向 `pi`、OMP、Codex、Claude Code、Cursor、Antigravity 和 Factory/Droid 分发全部 42 个 Skill。通用工程品味与工作流收敛在 `skills/pa/`（含内置核心模块与原则卡），**不再向所有模型注入全局常驻规则**；插件运行时 hook / 扩展仅用于在检测到 GPT 系列模型时注入 [`hooks/gpt-guard.md`](../hooks/gpt-guard.md)。

安装前请审查插件代码与宿主信任范围（hook 与扩展会执行本地代码）。安装或 manifest 校验通过不等于实机送达已验证，各宿主当前验证状态见 [Harness 指南](harness-engineering.md#宿主送达验证记录)。

## 安装后的调用范围

34 个手动入口为：`pa`、`pa-help`、`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`、`pa-arena`、`pa-interrogate`、`pa-swarm`、`pa-figure-it-out`、`pa-show-me-your-work`、`how`、`teach`、`blast-radius`、`in-your-own-words`、`reframe`、`sharpen`、`ketchup`、`bro`、`technical-writing`、`typescript-best-practices`、`verify-harness`、`formal-verify`、`pa-handoff`、`recall`、`reflect`、`correct`、`no-prose`、`automate-me`、`grilling`、`triage`、`improve-codebase-architecture`、`knowledge-navigation`、`setup-power-agent`；其余 8 个（`why`、`domain-modeling`、`dev-docs`、`research`、`prototype`、`pr`、`wizard`、`writing-for-agents`）允许模型自动调用（用户亦可手动调用）。手动入口同时声明 `disable-model-invocation: true` 与 Codex `agents/openai.yaml` 的 `policy.allow_implicit_invocation: false`。

9 个内置模块（4 核心内核：`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`；5 个带 `pa-` 前缀防撞重武器：`pa-arena`、`pa-interrogate`、`pa-swarm`、`pa-figure-it-out`、`pa-show-me-your-work`）的正文及附带 `references/`、`scripts/` 以 `skills/pa/modules/<name>/MODULE.md` 为唯一真源同步到各自独立目录，因此无论经由 `/pa` 模式还是直接手敲独立命令，都不依赖跨 Skill 目录读取，也不触碰 Claude Code `Skill` 工具对 `disable-model-invocation` 的拦截。`pa-handoff` 同样带 `pa-` 前缀以避开部分宿主内置的 `handoff` 命令。

## GPT 条件护栏矩阵（优先支持前 5 类宿主）

| 宿主 | 接入方式 | 模型检测来源 | 非 GPT 模型行为 | 已知边界 |
|---|---|---|---|---|
| **pi / OMP** | `pi-extension/index.mjs`（`before_agent_start`） | `ctx.model?.id` / `ctx.model?.provider` | 零注入；同会话从 GPT 切回非 GPT 时自动清除托管块 | 需在目标版本确认自定义网关下的 `ctx.model` 字段 |
| **Codex** | `hooks/codex.json` → `hooks/inject.cjs` | `SessionStart` / `SubagentStart` `stdin` 的 `model` / `model_provider` | 返回 `{}` | `SessionStart` 仅启动触发一次；非托管 hook 需在 `/hooks` 授信并实测送达 |
| **Claude Code** | `hooks/hooks.json` → `hooks/inject.cjs` | `SessionStart` `stdin.model`（若省略则按 `ANTHROPIC_MODEL`、`ANTHROPIC_DEFAULT_*_MODEL` 与 `settings.json` 解析） | 返回 `{}` | Claude Code 2.1.x 的 `SessionStart` `stdin` 不带 `model` 字段，故经由自定义网关环境变量或 `settings.json` 识别；纯命令行临时 `--model` 无对应配置时 hook 无法感知 |
| **Cursor** | `.cursor-plugin/plugin.json` → `hooks/cursor.json` → `hooks/inject.cjs --format cursor` | `sessionStart` / `subagentStart` `stdin` 的 `model` | 返回 `{}` | 已移除旧静态 `rules/*.mdc`；Cursor 插件 hook 返回 `additional_context`，待目标 IDE 实测 |
| **Antigravity** | 纯 Skill 插件（`.antigravity-plugin/plugin.json`） | 无 hook / 无常驻规则 | 不注入 | 纯净发现 `skills/`；已移除旧 `rules/AGENTS.md` |
| **Factory / Droid** | 共享 `hooks/hooks.json` | `SessionStart` `stdin` 的 `model` | 返回 `{}` | 尚未在真实账户环境验证 |

## 各宿主安装命令

### pi

```bash
pi install git:github.com/Linfee/power-agent
# 项目范围安装；--approve 确认信任该项目
pi install git:github.com/Linfee/power-agent --local --approve
```

`pi list --approve` 查看已安装包；项目包在宿主信任该项目后加载。参见 [pi packages](https://pi.dev/docs/latest/packages)。

### OMP

```bash
omp plugin install github:Linfee/power-agent
omp plugin list
```

OMP 支持 `package.json` 的 `pi` 资源声明并共享 `pi-extension/index.mjs`。参见 [OMP 插件](https://omp.sh/docs/plugins)。

### Codex

```bash
codex plugin marketplace add Linfee/power-agent
codex plugin add power-agent@power-agent
```

安装后重启会话并在桌面端 Plugins 页面查看状态；非托管 hook 须在 `/hooks` 审核授信。IDE 扩展不支持插件。

### Claude Code

```bash
claude plugin marketplace add https://github.com/Linfee/power-agent
claude plugin install power-agent@power-agent --scope user
# 或项目范围
claude plugin install power-agent@power-agent --scope project
```

参见 [Claude Code 插件](https://code.claude.com/docs/en/plugins) 与 [hooks](https://code.claude.com/docs/en/hooks)。

### Cursor

个人通过 Cursor Marketplace（**Customize**）安装；团队/企业可由管理员在 **Dashboard → Plugins & MCPs → Import from Repo** 导入 `https://github.com/Linfee/power-agent`。参见 [Cursor 插件格式](https://cursor.com/docs/reference/plugins)。

**版本风险：** Cursor 上游记录过插件内 `disable-model-invocation: true` Skill 从命令菜单消失的问题（[issue #527](https://github.com/cursor/plugins/issues/527)），应以目标版本实测为准。

### Antigravity

```bash
agy plugin install https://github.com/Linfee/power-agent
agy plugin list --json
```

本地校验可运行 `agy plugin validate <checkout>`（多宿主仓储警告按[官方说明](https://antigravity.google/docs/build-plugins#warnings-in-multi-tool-repositories)过滤）。

### Factory / Droid

```bash
droid plugin marketplace add https://github.com/Linfee/power-agent
droid plugin install power-agent@power-agent --scope user
```

参见 [Factory 插件](https://docs.factory.ai/harness/plugins)。

## 运行条件

命令 hook 需要 Node.js；`hooks/hooks.json` 与 `hooks/cursor.json` 使用 POSIX shell 语法，不声明原生 Windows PowerShell 支持（`hooks/codex.json` 提供 `commandWindows`）。
