---
type: Concept
scope:
  - harness-engineering
---

# Harness Engineering 体系设计

Power-Agent 的 Harness 让环境、知识与验证对 Agent 清晰可达，用机械检查守住确定边界，不在 Prompt 里堆叠流程仪式。当前基线见 [ADR-0015](adr/0015-pstack-mode-baseline.md)。

## 参考来源

- [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/) — Ryan Lopopolo, OpenAI, 2026-02-11
- [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Writing effective tools for AI agents — with agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 环境可读性

Agent 无法读取、查询或执行的事实不能稳定约束结果。高价值约定优先放进代码、类型、测试、linter、命令帮助和可查询文档；`AGENTS.md` 是地图不是百科全书，专门知识按需披露。

**品味与模型补丁分离**：跨模型的工程品味下沉在 `skills/pa/`（含内置核心模块与原则卡），按需进入上下文；运行时 hook / 扩展只承担一件事——在 `pi` / OMP / Codex / Claude Code / Cursor 上检测到 GPT 系列模型时注入极短的 [`hooks/gpt-guard.md`](../hooks/gpt-guard.md)，防止 GPT 过度防御、自行加戏、静默兜底与提前抽象，其他模型保持零污染。

## 机械化边界与证据优先

- 确定、重复、机器可裁决的约束交给 schema、类型、lint、测试或脚本，不长期堆在文字指令里。
- 完成声明绑定实际运行或观察证据，不拿静态结构通过、模型自评或口头复述当结果证明。dirty working tree 可直接验证；可逆本地提交与约定 PR 交付自主推进，强推共享分支、部署、删数据、密钥与越界外部发消息须停手确认。
- **反熵与定期瘦身**：模型升级后定期审视哪些文字已成为 no-op、哪些防御句重复堆叠、哪些检查可机械化，删掉不改善结果的层。

## 宿主送达验证记录

以下记录均为隔离环境（独立 `HOME` / XDG / `CODEX_HOME` / `CLAUDE_CONFIG_DIR` + 本地 loopback 模拟提供方，直接抓取宿主发出的真实 HTTP 请求体）下的实际观察，不涉及用户真实配置；协议单测（`npm run test:hooks`）另行覆盖基础脚本逻辑。

> 注：下表 2026-12-02 实测数据对应 V1（`0.4.0`，23 个 Skill：12 自动 / 11 手动）基线；V2（`0.5.0`，43 个 Skill：8 自动 / 35 手动）已完成 `claude plugin validate .`、`agy plugin validate .` 与全量协议单测（含 `SubagentStart` 及 Factory 隔离），各宿主实机隔离送达复测待补充。

| 宿主 | 当前验证状态（2026-12-02 实测） |
|---|---|
| **pi** | **已验通（v1.5.2）**：隔离安装本仓后，同会话 Turn 1（`gpt-5.4`）真实请求含 1 份 GPT 护栏 → Turn 2 切到 `claude-sonnet-4-5` 后完整请求体护栏自动清零（0 份）→ Turn 3 切回 `gpt-5.4` 恢复 1 份；系统提示精确通告 12 个自动 Skill（11 个手动入口全部排除）。 |
| **OMP** | **已验通（v19.4.0）**：隔离 `omp plugin install` 后，同会话 Turn 1（`gpt-5.4`）含 1 份护栏 → `--continue` 切 `claude-sonnet-4-5` 自动清零（0 份）→ `--continue` 切回 `gpt-5.4` 恢复 1 份；系统提示精确通告 12 个自动 Skill。 |
| **Claude Code** | **已验通（v2.1.325）**：隔离 `marketplace add` + `plugin install` 后，实测原生 Claude（`claude-sonnet-4-5`）0 注入、网关 `ANTHROPIC_MODEL=gpt-5.4` 注入 1 份、`sonnet → gpt-5.6-terra-fast` 注入 1 份、`haiku → deepseek-v4.1-flash`（同时存在 sonnet=GPT 映射）0 误触、`settings.json` `opus → gpt-5.6-sol-fast` 注入 1 份；精确通告 12 个自动 Skill。已确认边界：2.1.325 `SessionStart` `stdin` 不含 `model` 字段，纯命令行临时 `--model` 且无对应 env/`settings.json` 配置时 hook 无法识别。 |
| **Codex** | **已验通（v0.169.0）**：隔离 `plugin marketplace add` + `plugin add` 后，在隔离测试开关 `--dangerously-bypass-hook-trust` 模拟授信下，`gpt-5.4` 真实请求含 1 份护栏、`claude-sonnet-4-5` 为 0 份，且精确通告 12 个自动 Skill（11 个手动入口经 `agents/openai.yaml` 排除）；不带授信时为 0 份，证实真实会话须在 `/hooks` 手动授信。 |
| **Cursor** | **本机未安装 Cursor IDE，未做实机送达验证**：`hooks/cursor.json` 与 `--format cursor` 协议由单元测试覆盖；真机 IDE 插件 hook 加载及手动 Skill 菜单可达性仍待有 Cursor IDE 环境时实测。 |
| **Antigravity** | `agy plugin validate .`（v1.5.21）已通过并识别 23 skills、0 rules、0 hooks；历史 0.3.0 实机注册观察见 2026-11-26 记录，移除 `rules/AGENTS.md` 后的新会话刷新待更新插件后复核。 |
| **Factory / Droid** | 历史观察（2026-11-12，v1.8.0）：marketplace 添加被账户策略拒绝，插件 hook 与 Skill 送达仍未验证。 |
