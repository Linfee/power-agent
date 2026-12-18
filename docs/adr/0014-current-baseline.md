---
type: Decision
status: superseded
superseded_by: 0015-pstack-mode-baseline.md
verification:
  strategy: historical
sources:
  - package.json
  - skills/codebase-design/SKILL.md
  - skills/implement/SKILL.md
  - skills/implement-spec/SKILL.md
  - skills/proof-oriented-development/SKILL.md
  - skills/code-review/SKILL.md
  - skills/knowledge-navigation/SKILL.md
  - skills/dev-docs/references/okf-bundle.md
  - skills/writing-for-agents/references/skill-mechanics.md
  - hooks/gpt-guard.md
  - hooks/gpt-guard.cjs
  - hooks/inject.cjs
  - hooks/cursor.json
  - .antigravity-plugin/plugin.json
  - pi-extension/index.mjs
  - scripts/check-invocation-consistency.sh
---

# ADR-0014: 当前工程能力、调用与分发基线

**日期：** 2026-11-12（2026-12-02 同步当前架构基线）

**基准：** Power-Agent 0.4.0。合并早期有效决定并以当前 Skill、代码与元数据为准；历史旧 ADR 已移除，追溯时检索 Git 历史。

## 演进摘要

- 2026-11-12：归并 ADR-0001 至 0013，移除旧归档正文，`dev-docs-maintain` 并入 `dev-docs`。
- 2026-11-14：实现路径引入由实现入口驱动的 review–fix 循环；`grilling` 译为中文。
- 2026-11-26：新增 Antigravity 原生插件入口（`.antigravity-plugin/plugin.json`）。
- 2026-12-02：全仓去法务化重构与职责解耦——删除单行薄壳 `grill-with-docs`，将 `grilling` 与 `implement-spec` 改为手动（共 23 个 Skill：12 自动 / 11 手动）；将通用工程品味（复杂度收益匹配、核心—外围分层）沉淀至 `codebase-design`、`implement` 与 `code-review`，取消全模型常驻规则及 `rules/` 生成器；将 hook / 扩展转型为仅针对 GPT 模型的条件护栏（`hooks/gpt-guard.md`），优先覆盖 `pi`、OMP、Codex、Claude Code 与 Cursor；实现审查改为 Tier 0/1/2 风险分级；OKF 文档精简并升级为 v0.3 轻量参考 `okf-bundle.md`。

## 1. 能力可组合，入口有边界

23 个 Skill 整包分发，不承诺单 Skill 独立安装，不引入品牌路由器或固定长链：

- **12 个允许模型调用**：`implement`、`proof-oriented-development`、`code-review`、`diagnosing-bugs`、`codebase-design`、`domain-modeling`、`dev-docs`、`research`、`prototype`、`pr`、`wizard`、`writing-for-agents`。
- **11 个仅手动调用**：`grilling`、`implement-spec`、`to-spec`、`to-tickets`、`wayfinder`、`triage`、`improve-codebase-architecture`、`handoff`、`retro`、`knowledge-navigation`、`setup-power-agent`。

需要人决定工作方向、容易引发阻塞交互或跨多票调度的入口收为手动。整包内部具名调用只指向自动能力，手动入口同时声明 `disable-model-invocation: true` 与 Codex 的 `policy.allow_implicit_invocation: false`。`implement` 承接常规实现入口，`proof-oriented-development` 专注行为测试与 Red/Green 切片（供 `implement`、`implement-spec`、`diagnosing-bugs` 与单独补测共同消费），消除自动触发竞争。

## 2. 复杂度品味、分级审查与授权边界

通用工程品味以 [`codebase-design`](../../skills/codebase-design/SKILL.md) 为唯一权威：复杂度必须与收益匹配，核心层严守简洁、外围层扁平直接，用结构消除层层防御，单实现先假设 seam 不存在。

可自动验证的行为变更默认 Red/Green 纵向切片，重构留到审查阶段。`implement` 结合是否触及核心层与改动风险在三档审查中选择：
- **Tier 0（跳过）**：纯文档、注释、格式、工具完整覆盖的机械改动或用户明确跳过。
- **Tier 1（轻量核对，外围小改动默认）**：单模块局部改动、不触及核心层或公共契约、无安全/并发/持久化迁移风险，快速自核对或至多 1 名独立 reviewer 快审。
- **Tier 2（双独立审查 + review–fix 循环，核心或中高风险默认）**：需求与工程（含安全、性能、并发与数据一致性、复杂度与分层）双维并行独立审查，连续 2 轮无净进展或陷入设计分歧即停下交由用户决策。

讨论、规划与草稿不等于实施许可；本地实现不自动授权 tracker 写入、commit、push、PR、删除、权限或生产变更。

## 3. 状态与知识各有权威位置

执行状态只在项目选定的唯一 tracker，普通实现不因缺少 tracker 阻塞。仓库保存稳定系统知识、术语与 ADR。普通项目沿用自身文档协议；明确采用 Knowledge Bundle 时，按 [`okf-bundle.md`](../../skills/dev-docs/references/okf-bundle.md)（OKF v0.3 核心规则）维护，只保留 `type` 必填及按需的溯源、信任与生命周期字段。

## 4. 通用品味与 GPT 条件护栏彻底解耦

取消全模型常驻规则（移除 `rules/` 与规则同步脚本）。针对 GPT 系列模型常见的支线加戏、静默兜底、假想兼容、自造安全护栏与提前抽象问题，维护独立短护栏 [`hooks/gpt-guard.md`](../../hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs` 提供统一的模型检测（`isGptModel`）与托管块操作：

- **pi / OMP**：`pi-extension/index.mjs` 在 `before_agent_start` 按 `ctx.model` 动态注入或撤回，支持同会话切模。
- **Codex / Claude Code / Cursor（及共享 hook 的 Factory）**：`hooks/inject.cjs` 非阻塞读取 hook `stdin` JSON 中的模型字段；非 GPT 或无法识别时输出 `{}`（零上下文开销），命中 GPT 时按对应宿主格式输出。
- **Antigravity**：作为纯 Skill 插件分发，不附带全局常驻规则。

单元测试覆盖脚本协议与模型匹配，不等于所有目标宿主实机送达已通过；各宿主实测状态见[宿主兼容性](../agent-compatibility.md)与[Harness 指南](../harness-engineering.md#宿主送达验证记录)。
