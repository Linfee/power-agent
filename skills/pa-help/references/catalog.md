# Power-Agent 能力路由速查

面向人类的选型地图（共 43 个 Skill：8 自动 + 35 手动）。调用格式随宿主略有差异：Claude Code / Cursor / Antigravity 用 `/name`，pi / OMP 用 `/skill:name`，Codex 用 `$name`；自动 Skill 直接自然语言描述目标即可触发，也可手动点名。

## 1. 统一主入口与日常直达

| 场景 | 推荐入口 | 说明 |
|---|---|---|
| 不确定该选哪个 Skill 或 Playbook | `/pa-help`（手动，`skills/pa-help/SKILL.md`） | 本路由向导：按情境挑选唯一首选并给出现成 prompt，只帮选不抢跑 |
| 功能开发、修 bug、重构、性能优化、多阶段规划、长程推进 | `/pa`（主工程模式，`skills/pa/SKILL.md`） | 统一入口：路由 21 条 Playbook、按需加载 24 条 Principles、内置 9 个单真源模块，Playbook × Tier 0/1/2 风险正交 |
| 只查动机、做调研、画原型、写文档或 PR | 直接自然语言描述（8 个自动 Skill，`skills/<name>/SKILL.md`） | `why` / `domain-modeling` / `dev-docs` / `research` / `prototype` / `pr` / `wizard` / `writing-for-agents` 按需自动触发 |
| 不进入完整模式，只想单点调用设计/排障/测试/审查 | `/codebase-design`、`/diagnosing-bugs`、`/proof-oriented-development`、`/code-review` | 与 `/pa` 内置模块（`skills/pa/modules/<name>/MODULE.md`）同源同步的独立手动快捷入口（`skills/<name>/SKILL.md`） |

> 路径规则：所有顶层 Skill 位于插件内 `skills/<name>/SKILL.md`；下方 `/pa` 内置 Playbook 位于 `skills/pa/playbooks/<name>.md`，原则卡位于 `skills/pa/principles/<name>.md`。

## 2. 按具体情境挑选专项入口

### 理解代码、教学与影响面排查
- **「为什么当初这么设计 / 为什么是这个阈值？」** → `why`（自动，查 git 历史与 PR 讨论，绝不看代码编动机）
- **「这个陌生子系统怎么跑的？别弄脏我当前上下文」** → `/how`（手动，派只读子代理隔离探索）
- **「用大白话和渐进组装图给我真正讲透 X」** → `/teach`（手动，整合探索视角 + `why` + 渐进画图）
- **「这个小 diff 之外还可能把哪打破？跑脚本证明给我看」** → `/blast-radius`（手动，5 级实跑取证）

### 动手前把想法磨尖、对齐与规划
- **「先用你自己的话复述我到底要干嘛」** → `/in-your-own-words`（手动，1 句快捷对齐宏）
- **「我描述得太土了，给我补齐行业专家术语和邻近领域解法」** → `/reframe`（手动）
- **「把我的任务改得更深（不是更大），按顶级专家标准重写 prompt」** → `/sharpen`（手动）
- **「按问题树逐轮拷打我的方案直到对齐」** → `/grilling`（手动）
- **「澄清领域术语、上下文边界与 ADR 三条件」** → `domain-modeling`（自动）
- **「写含边界红线（Non-goals）的多阶段 / 多 PR 计划（只规划不实施）」** → `/pa`（自动路由 `multi-phase-plan` Playbook）
- **「用可丢弃原型或最小脚本速验一个分叉」** → `prototype`（自动）
- **「查最新版库/API 一手资料」** → `research`（自动）

### 核心工程模块快捷入口与专项语言（与 `/pa` 单真源同步）
- **「模块边界怎么切、先画两套形状比复杂度」** → `/codebase-design`（手动快捷；`/pa` 内置）
- **「根因未明的 bug 或偶发故障」** → `/diagnosing-bugs`（手动快捷；`/pa` 内置，紧反馈环 + 2 次同前提失败熔断）
- **「写行为测试、Red/Green 切片或查假绿测试」** → `/proof-oriented-development`（手动快捷；`/pa` 内置）
- **「常规需求 + 工程双维代码审查（含可选 `review-package` CLI）」** → `/code-review`（手动快捷；`/pa` 内置）
- **「TypeScript 强类型建模与去 `as` 审查」** → `/typescript-best-practices`（手动）
- **「离线全仓架构摩擦审计与对比报告」** → `/improve-codebase-architecture`（手动）

### 5 个重型多代理协作武器（与 `/pa` 单真源同步）
- **「高返工设计/实现，并行跑多候选竞争并手工嫁接最优」** → `/arena`（手动）
- **「对抗式运行态审查：只留实跑命令证明破坏意图的真 bug」** → `/pa-interrogate`（手动）
- **「N 路并行扇出调查、批量核验或同题竞速」** → `/pa-swarm`（手动，带 `pa-` 前缀避撞内置 `/swarm`）
- **「跨模块大迁移无现成套路，先设计可审计实验工作流再逐单元推进」** → `/figure-it-out`（手动）
- **「长程或无人值守任务记 append-only TSV 决策账本并自审复核」** → `/show-me-your-work`（手动）

### PR、交接、找回与汇报
- **「写 40 行内精炼 PR 简报或按授权创建 PR」** → `pr`（自动）
- **「离开一阵子回来，用大白话告诉我变了啥 + 列出所有等我拍板的事」** → `/ketchup`（手动）
- **「把近期变化和截图做成带字幕的横屏无声短视频汇报，下面列待拍板项」** → `/ketchup-video`（手动）
- **「刚才那段太抽象，说人话重讲一遍」** → `/bro`（手动）
- **「出门换会话前把脑内决定打包交接」** → `/pa-handoff`（手动）
- **「隔几天回来忘了干到哪，从近 7 天记录 + Git/PR 重建现场胶囊」** → `/recall`（手动）
- **「分诊外来 issue / 外部 PR」** → `/triage`（手动）
- **「需要人工输密钥/确认的安全交互脚本」** → `wizard`（自动）

### 项目验证设施、文档与演化闭环
- **「给业务项目新建或定期巡检端到端验证 Skill 与功能地图」** → `/verify-harness`（手动）
- **「给并发竞态/状态机/高危不变量新建或巡检形式化验证 Skill」** → `/formal-verify`（手动）
- **「复盘刚才那次会话，沉淀持久经验并更新 Skill」** → `/reflect`（手动）
- **「Agent 在这仓库老犯同一类错，升级到架构/类型/lint/测试彻底封死」** → `/correct`（手动）
- **「审计并清理臃肿 Agent 文档，机械化删文 + 盲测消融」** → `/no-prose`（手动）
- **「从近 2–4 周历史对话挖掘个人习惯，写入 `~/.agents/power-agent/mode.md` 覆盖层或建独立 Mode」** → `/automate-me`（手动）
- **「写长期开发文档 / 技术文档规范 / 改写 Agent Skill」** → `dev-docs`（自动）、`/technical-writing`（手动）、`writing-for-agents`（自动）
- **「初始化仓库最小 Agent 入口与 tracker / 优化知识导航」** → `/setup-power-agent`、`/knowledge-navigation`（手动）

## 3. `/pa` 主模式内置的 21 条 Playbook

进入 `/pa` 后自动按任务路由，无需死记文件名：
- **理解与取证**：`investigation`、`runtime-forensics`、`trace-forensics`
- **开发、排障与优化**：`bug-fix`、`feature`、`refactoring`、`perf-issue`、`hillclimb`、`prototype`、`visual-parity`
- **规划、实验与长跑**：`multi-phase-plan`、`eval`、`autonomous-run`、`autopilot-full`、`autopilot-stack`
- **交付与生命周期**：`pr-delivery`、`babysit`、`shipping`、`session-pickup`、`pause-safely`、`worktree-cleanup`
