---
type: Guide
scope:
  - workflow
---

# 工作方式与 Skill 协调

目标和必要取舍明确后，Agent 在已授权范围内连续推进实现、验证、分级审查与修复。自动能力按需组合，手动入口由用户显式启动。当前基线见 [ADR-0014](adr/0014-current-baseline.md)。

## 从当前缺口进入

明确的小改动、完整 issue 或已确认的缺陷直接实现，不额外造 spec 或票据。只要求分析、建议、讨论或草稿时不实施。

- **明确行为变更或 bug 修复**：进入 `implement`（按需消费 `codebase-design`、`proof-oriented-development`、`code-review`）；专门写行为测试或查假绿直接用 `proof-oriented-development`；根因不明先用 `diagnosing-bugs`。
- **深度压力测试想法**：用户显式启动 `grilling`（问题树逐轮推进，用户确认共同理解前不实施；需要沉淀术语或 ADR 时结合 `domain-modeling`）。
- **规格、拆票、多票调度与大型探索**：用户显式启动 `to-spec`（含边界与反过度设计红线）、`to-tickets`、`implement-spec` 或 `wayfinder`。
- **专项手动入口**：`triage`、`improve-codebase-architecture`、`retro`、`handoff`、`knowledge-navigation`、`setup-power-agent` 由用户显式选择，不自动扩展当前任务。

`grilling`、`to-spec`、`to-tickets` 和 `wayfinder` 均以各自的讨论或规划产物结束，等用户下一步指令后再进入实现。

## 可自动验证的实现

行为变更默认从能证明消费者可见差异的失败开始（Red → Green 纵向切片），重构留到审查阶段。已有真实失败直接复用；纯重构保持既有行为测试绿色；UI、文档与机械变更使用匹配直接证据，不伪造红测。

实现完成后由 `implement` 结合改动是否触及核心层与 [重要性与实现风险](../skills/code-review/references/risk-classification.md) 选择审查档位：
- **Tier 0（跳过）**：纯文档、注释、格式、工具完整覆盖的机械改动或用户明确跳过，交付时注明原因。
- **Tier 1（轻量核对，外围小改动默认）**：单模块局部改动、不触及核心层或公共契约、无安全/并发/持久化迁移风险，由实现者对照需求与工程维度快检，或至多派 1 名独立 reviewer 单次快审。
- **Tier 2（双独立审查 + review–fix 循环，核心或中高风险默认）**：触及核心层或公共 API/协议、跨多模块协作、涉及安全/权限/并发/事务/数据迁移或用户要求严审时启用；需求与工程（含安全、性能、并发一致性与复杂度分层）双独立 reviewer 并行，稳定编号记账，连续 2 轮无净进展或遇设计分歧即停下交由用户决策。

## 任务图与唯一状态源

只在跨会话恢复、多分支调度或并行有收益时拆票，优先垂直切片（横向机械迁移可按 expand → migrate → contract 分批）。依赖只表达真实 blocker。

`implement-spec` 从项目唯一 tracker 取 ready frontier，为独立切片派发新上下文子代理并明确写所有权；共享文件串行或由协调者统一整合。无 Git 隔离即可完成多票协作，不擅自建 branch/worktree/commit/push/PR。每个切片完成验证与对应档位审查后，协调者负责整体组合行为验收与整体 Tier 2 审查，子票完成不自动关闭父 spec。

## 计划、交接与知识

需要跨会话继续时显式使用 `handoff`，只带目标、关键决定、证据指针、授权边界与 tracker 状态真源，不复制进度。长期开发事实、术语与 ADR 留在项目既有文档位置，由 `dev-docs` 与 `domain-modeling` 按需维护；不强制引入 Bundle。

## 证据与副作用边界

完成声明精确匹配实际运行或观察结果，并诚实列出未验证面。起草 PR 不发布，生成 wizard 不执行，只读 triage 不改标签或评论；commit、push、merge、删除、权限、秘密与生产变更一律按具体授权执行。
