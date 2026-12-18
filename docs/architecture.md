---
type: Architecture
scope:
  - architecture
---

# 系统架构

Power-Agent V2 以 `pstack` 的「主 Mode + Playbooks + 渐进 Principles + 显式 Worker 契约 + 实证闭环」为主干，融合 Power-Agent 的核心—外围工程品味、Tier 0/1/2 正交风险分级、前置领域探索与 GPT 条件化护栏，共 **43 项整包工程 Skill**。当前基线决定见 [ADR-0015](adr/0015-pstack-mode-baseline.md)。

## 能力边界

|范围|入口|承重判断|
|---|---|---|
|主工程模式与向导|`pa`（含 `worker.md`、24 条 Principles、21 条 Playbooks、9 个内置模块）、`pa-help`|统一任务路由、渐进一对一原则卡、Playbook × 风险正交、自主推进与合入纪律、帮助选型不抢跑|
|核心工程快捷入口（与 `pa` 单真源同步）|`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`|数据结构与两套形状先行、核心—外围分层、紧反馈环与前提熔断、行为切片、双维审查与可选 `review-package` CLI|
|重型协作与取证（与 `pa` 单真源同步）|`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`|多方案竞争嫁接、动态实验工作流、append-only 决策账本、运行态对抗证伪、并行扇出（`pa-swarm` 等保留 `pa-` 防撞）|
|无重叠自动入口（8 个）|`why`、`domain-modeling`、`dev-docs`、`research`、`prototype`、`pr`、`wizard`、`writing-for-agents`|提交史查动机、术语与 ADR 三条件、OKF v0.3 文档、一手调研、可丢弃原型、40 行 PR 简报、安全脚本、Skill 维护|
|深查、教学、验证与思考打磨|`how`、`teach`、`blast-radius`、`verify-harness`、`formal-verify`、`typescript-best-practices`、`in-your-own-words`、`reframe`、`sharpen`、`grilling`|只读探索、渐进教学、diff 外实跑证明、端到端与形式化验证闭环、TS 强类型、问题树对齐与 prompt 升维|
|播报、恢复、演化与仓库维护|`ketchup`、`ketchup-video`、`bro`、`technical-writing`、`pa-handoff`、`recall`、`reflect`、`correct`、`no-prose`、`automate-me`、`triage`、`improve-codebase-architecture`、`knowledge-navigation`、`setup-power-agent`|大白话图文/字幕视频播报、主动交接与现场重建、会话沉淀/结构消错/盲测消融/习惯反哺、分诊与架构摩擦审计|

## 整包组合与单真源同步

43 个目录平铺在 `skills/`：8 个允许模型调用，35 个仅手动调用。

- **模式内部支持文件**：24 条精简 Principles、21 条 Playbooks、`worker.md`、性能核验单与注释整洁检查均留在 `skills/pa/` 内作为普通 Markdown，不占 Skill 名额、不污染宿主 `/` 菜单；个人与项目定制通过固定路径 `~/.agents/power-agent/mode.md` 与 `<repo>/.agents/power-agent/mode.md`（及同目录可选 `playbooks/`、`principles/`）作为 `/pa` 的 Overlay 覆盖层生效，彻底与插件安装目录解耦。
- **9 个目录模块单真源同步**：4 个核心工程内核（`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`）与 5 个重武器（`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`）以 `skills/pa/modules/<name>/MODULE.md` 及同目录 `references/`、`scripts/` 为唯一真源，由 `scripts/sync-pa-modules.py` 同步到各自独立手动 Skill。使用 `MODULE.md` 防止宿主二次发现，同时保证 Mode 内部只读自己目录、独立手敲完全自包含、避开内置 `/swarm` 等命令冲突与 Claude Code `Skill` 工具拦截。
- **薄入口按需披露**：`verify-harness`、`formal-verify` 将新建与巡检拆到 `references/create.md` 与 `references/maintain.md`；`pa-help` 将全量目录放在 `references/catalog.md`；不引入外部重型编译工具（如 `statechart` 3.3 MB 源码）。
- **单向可达性**：自动能力之间可具名复用单一权威判断；任何 Skill 不直接调用手动入口。支持文件与脚本相对实际安装位置解析。

## 工程品味与 GPT 条件护栏分离

- **通用工程品味**收敛在 `skills/pa/`（含内置核心模块与原则卡）中按需加载，**不作为全局常驻规则注入所有模型**。
- **GPT 专属护栏**维护在 [`hooks/gpt-guard.md`](../hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs` 统一判定模型并生成托管块：
  - `pi` / OMP 通过 `pi-extension/index.mjs` 在每轮 `before_agent_start` 动态注入与撤回；
  - Codex（`hooks/codex.json`）、Claude Code（`hooks/hooks.json`）、Cursor（`hooks/cursor.json`）及共享 `hooks/hooks.json` 的 Factory/Droid 由 `hooks/inject.cjs` 读取 hook `stdin` 中的模型字段，仅命中 GPT 时注入，非 GPT 输出 `{}`；
  - Antigravity 作为纯 Skill 插件分发，无常驻规则文件。

## 宿主无关 Sub-agent 与自主边界

完整使用并行切片、多方案竞争与独立审查的宿主需支持普通 sub-agent（任务传入、新上下文执行、结果收集）。正文不硬编码任何宿主专属模型名或命令；多模型竞争与交叉复核在支持多模型的宿主优先跨厂商，在单模型宿主自动降级为独立新上下文 + 不同优化视角。

进入明确实施任务或 `pa` 模式后，可逆工程动作自主推进，交付流程直接开 ready PR，`autopilot-full` / `shipping` 在经独立 Swarm 实证且守住用户门禁后合入；强推共享分支、生产部署、不可逆删数据、真实密钥/权限变更及越界外部发消息始终停手确认；纯讨论、调查与计划请求不擅自改代码。
