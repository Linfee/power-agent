---
name: verify-harness
description: 为具体业务仓库新建或定期维护项目级端到端验证 Skill 与功能地图，让 Agent 按真实用户路径驱动并取证。
disable-model-invocation: true
---

# Verify Harness（项目级端到端验证设施）

为业务仓库建立或巡检一套项目级本地验证 Skill（如 `.agents/skills/verify-<app>/`、`.claude/skills/verify-<app>/` 或项目既有本地 skills 目录，沿用仓库当前宿主约定），确保任何冷启动 Agent 都能像真实用户一样启动应用、驱动功能、捕获证据并干净清理。

## 路由判断

先检查目标仓库是否已存在含 `Launch / Drive` 章节与 `features/` 功能地图的 `verify-*` 项目级验证 Skill：

- **尚无验证 Skill，或用户要求新建** → 按需完整读取并执行 [新建流程](references/create.md)。
- **已有验证 Skill，或用户要求巡检维护**（发现多个候选时先向用户确认目标）→ 按需完整读取并执行 [维护巡检流程](references/maintain.md)。
