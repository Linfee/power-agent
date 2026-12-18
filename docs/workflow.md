---
type: Guide
scope:
  - workflow
---

# 工作方式与 Skill 协调

Power-Agent V2 收敛为「统一主工程模式（`pa`）+ 9 个同源手动快捷入口 + 8 个无重叠自动工具」：凡涉及编码、排障、重构、性能冲刺、多阶段规划或长程推进，直接进入 `pa`；只想单点调用设计/排障/测试/审查或重武器时直接敲快捷命令；拿不准选哪个入口先问 `pa-help`。当前基线见 [ADR-0015](adr/0015-pstack-mode-baseline.md)。

## 从当前缺口进入

- **统一工程实施（功能、排障、重构、取证、性能冲刺、规划、PR 托管与长程推进）**：显式调用 `pa`，由主 Mode 路由到 **21 条 Playbook**（`investigation`、`runtime-forensics`、`trace-forensics`、`bug-fix`、`feature`、`refactoring`、`perf-issue`、`hillclimb`、`prototype`、`visual-parity`、`multi-phase-plan`、`eval`、`autonomous-run`、`autopilot-full`、`autopilot-stack`、`pr-delivery`、`babysit`、`shipping`、`session-pickup`、`pause-safely`、`worktree-cleanup`），按需读取 **24 条精简 Principles** 与 **9 个内置单真源模块**，并将步骤原样写入任务清单。
- **无重叠自动工具（8 个）**：问设计动机直接触发 `why`；讨论术语与 ADR 三条件触发 `domain-modeling`；查一手文档触发 `research`；速验分叉触发 `prototype`；写长期文档触发 `dev-docs`；起草或发布 PR 简报触发 `pr`；生成人工交互脚本触发 `wizard`；写/改 Agent Skill 触发 `writing-for-agents`。
- **单点核心模块与重武器快捷入口（9 个手动，与 `pa` 单真源同步）**：`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`、`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`。
- **深查、教学、思维打磨与汇报**：`how`、`teach`、`blast-radius`、`in-your-own-words`、`reframe`、`sharpen`、`grilling`、`ketchup`、`ketchup-video`、`bro`、`technical-writing`、`typescript-best-practices`。
- **交接、找回、验证设施、演化与仓库维护**：主动交出用 `pa-handoff`，事后找回现场用 `recall`；项目端到端/形式化验证设施用 `verify-harness` / `formal-verify`；会话复盘沉淀用 `reflect`，结构消错用 `correct`，文档瘦身与盲测消融用 `no-prose`，个人习惯反哺用 `automate-me`；仓库维护用 `triage`、`improve-codebase-architecture`、`knowledge-navigation`、`setup-power-agent`。

纯讨论、调查、规划与草稿请求（包括 `pa-help`、`grilling`、`investigation`、`multi-phase-plan`）以产出结论或计划结束，不擅自修改代码。

## Playbook × 风险正交与验证纪律

行为变更默认从能证明消费者可见差异的失败开始（Red → Green 纵向切片），重构留到审查阶段；调试基于同一前提连续 2 次失败时停手证伪前提并撤回猜想改动。

结合改动是否触及核心层与 [重要性与实现风险](../skills/pa/modules/code-review/references/risk-classification.md) 选择审查档位：

- **Tier 0（跳过）**：纯文档、注释、格式、工具完整覆盖的机械改动或用户明确跳过，交付时注明原因。
- **Tier 1（轻量核对，外围小改动默认）**：单模块局部变更、不触及核心层或公共契约、无安全/并发/持久化迁移风险，快速自核对或至多 1 名独立 reviewer 快审；不强制 `arena` / `pa-interrogate`。
- **Tier 2（严审闭环，核心或中高风险默认）**：触及核心层或公共 API/协议、跨多模块协作、涉及安全/权限/并发/事务/数据迁移或用户要求严审时启用；默认 `code-review` 双独立 reviewer 并行 + review–fix 循环（连续 2 轮无净进展或陷入设计分歧停下交人），高争议或高返工场景叠加运行态对抗证伪（`pa-interrogate`）或多方案竞争（`arena`）。

## 子代理纪律与并发边界

- **显式启动契约**：派发子代理传递 `skills/pa/worker.md` 纪律——委派书即全部门槛，不擅自叠加额外检查、审批或无关重构；仅因当前 HEAD 真实失败或用户缺陷阻塞，基线旧错一行带过。
- **默认新子代理**：修复轮、重试或下一切片默认用新上下文子代理，仅保留昂贵运行现场时复用。
- **先分离共享状态，再串行化**：多切片并行优先拆清写所有权或使用独立 worktree；多阶段规划先写清边界与 Non-goals 红线，再按独立切片并行推进。

## 自主与不可逆边界

进入明确实施任务或 `pa` 模式后，可逆工程动作自主推进——包括调查、复现、编码、实测、整理本地分支与按文件暂存的小步提交；`pr-delivery` 直接推送个人分支开 ready PR；`autopilot-full` / `shipping` 在经非作者独立 Swarm 实证且守住用户门禁后自底向上合入；收到无人值守指令时持续推进至退出谓词达成。

始终对以下不可逆或高外溢动作停手确认：强推共享分支、生产部署与线上配置、不可逆数据删除或破坏性迁移、真实密钥与权限变更，以及越界向运行范围之外的公开外部对象发消息。
