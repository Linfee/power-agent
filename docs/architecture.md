---
type: Architecture
scope:
  - architecture
---

# 系统架构

Power-Agent 是以 Matt 轻量工程方法为主干、按需组合的 23 项工程 Skill 集合。当前基线决定见 [ADR-0014](adr/0014-current-baseline.md)。

## 能力边界

|范围|入口|承重判断|
|---|---|---|
|工程内核|`implement`、`proof-oriented-development`、`code-review`、`diagnosing-bugs`、`codebase-design`|复杂度与核心—外围分层、风险分级审查、行为测试与 Red/Green、紧反馈环因果定位|
|目标与领域|`grilling`、`domain-modeling`|问题树逐轮确认、术语一致性、ADR 三条件|
|规划与调度|`to-spec`、`to-tickets`、`implement-spec`、`triage`、`wayfinder`|小任务直接做；必要时用边界红线 spec、垂直切片与单一协调者推进|
|探索与交付|`improve-codebase-architecture`、`research`、`prototype`、`pr`、`wizard`|真实摩擦报告、一手来源调研、可丢弃原型、证据化 PR、安全人工向导|
|协作与元能力|`handoff`、`writing-for-agents`、`retro`|权威指针交接、简洁高杠杆指令、从摩擦机械化改进 Harness|
|项目知识|`dev-docs`、`knowledge-navigation`、`setup-power-agent`|稳定事实与 OKF v0.3 轻量 Bundle、真实检索路径、最小入口初始化|

## 整包组合

23 个目录平铺在 `skills/`：12 个允许模型调用，11 个仅手动调用（`grilling`、`implement-spec`、`to-spec`、`to-tickets`、`wayfinder`、`triage`、`improve-codebase-architecture`、`handoff`、`retro`、`knowledge-navigation`、`setup-power-agent`）。

不承诺单 Skill 独立安装，不设置品牌 router。自动能力之间可具名复用单一权威判断（例如 `implement`、`implement-spec`、`diagnosing-bugs` 共享 `proof-oriented-development`；设计、实现与审查共享 `codebase-design`）；任何 Skill 不自动调用或绕道读取手动入口。支持文件与脚本相对实际安装位置解析。

## 工程品味与 GPT 条件护栏分离

- **通用工程品味**（复杂度收益匹配、核心—外围分层、用结构消除防御、深模块与删除测试）全部放在 [`codebase-design`](../skills/codebase-design/SKILL.md) 并在实现与审查入口按需消费，**不作为全局常驻规则注入所有模型**。
- **GPT 专属护栏**维护在 [`hooks/gpt-guard.md`](../hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs` 统一判定模型并生成托管块：
  - `pi` / OMP 通过 `pi-extension/index.mjs` 在每轮 `before_agent_start` 动态注入与撤回；
  - Codex（`hooks/codex.json`）、Claude Code（`hooks/hooks.json`）、Cursor（`hooks/cursor.json`）及共享 `hooks/hooks.json` 的 Factory/Droid 由 `hooks/inject.cjs` 读取 hook `stdin` 中的模型字段，仅命中 GPT 时注入，非 GPT 输出 `{}`；
  - Antigravity 作为纯 Skill 插件分发，无常驻规则文件。

## 执行状态与知识

有持久任务图时，执行状态以项目选定的唯一 tracker 为准；普通实现不因缺少 tracker 受阻。仓库保存长期有效的系统事实、术语与 ADR。普通项目沿用自身文档协议；采用 Knowledge Bundle 时按 [`okf-bundle.md`](../skills/dev-docs/references/okf-bundle.md)（OKF v0.3 核心规则）维护。

## 宿主与 Sub-agent

完整使用并行切片、双独立审查与后台调研的宿主需支持普通 sub-agent（任务传入、新上下文执行、结果收集）。并行由真实依赖和写所有权决定，共享写入由单一协调者收口，不依赖 team mode 或固定并发上限。

## 证据、分级审查与授权

可自动验证的行为变更默认 Red/Green 纵向切片；重构留到审查阶段。`implement` 结合是否触及核心层与改动风险在 Tier 0（跳过）/ Tier 1（外围小改动轻量核对）/ Tier 2（核心或中高风险双独立 reviewer + review–fix 循环，连续 2 轮无净进展即交人决策）间分级执行；`code-review` 显性检查需求符合性及正确性、安全与权限、性能与资源、并发与数据一致性、复杂度与分层、测试有效性。

dirty working tree 可直接验证；只有 commit/push/PR 等动作需要提交绑定与明确授权。讨论、规划与草稿不自动授权实施或外部副作用。
