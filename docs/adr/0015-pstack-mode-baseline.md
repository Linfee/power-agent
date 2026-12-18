---
type: Decision
status: accepted
supersedes: 0014-current-baseline.md
verification:
  strategy: historical
sources:
  - package.json
  - skills/pa/SKILL.md
  - skills/pa/worker.md
  - skills/pa/modules/codebase-design/MODULE.md
  - skills/pa/modules/diagnosing-bugs/MODULE.md
  - skills/pa/modules/proof-oriented-development/MODULE.md
  - skills/pa/modules/code-review/MODULE.md
  - scripts/sync-pa-modules.py
  - scripts/check-invocation-consistency.sh
  - skills/reflect/SKILL.md
  - skills/correct/SKILL.md
  - skills/no-prose/SKILL.md
  - hooks/gpt-guard.md
  - hooks/gpt-guard.cjs
  - hooks/inject.cjs
  - pi-extension/index.mjs
---

# ADR-0015: 以 pstack 骨架融合 Power-Agent 护城河的 V2 基线

**日期：** 2026-12-17

**基准：** Power-Agent 0.5.0（取代 [ADR-0014](0014-current-baseline.md)）。以 `pstack`（`cursor/plugins/pstack` v0.15.51，`21fd23b108e61ccfbc99f48a07a3168dbec8e052`，MIT）的「主 Mode + Playbooks + 渐进 Principles + 显式 Worker 契约 + 实证闭环」为主干骨架，全面去 Cursor 化，并融合 Power-Agent 的核心—外围分层、Tier 0/1/2 正交风险分级、前置领域探索与 GPT 条件化护栏。

## 1. 架构分层、9 模块单真源同步与命名防撞

整包分发 **43 个 Skill（8 自动 / 35 手动）**，收敛执行主路径为单一 `pa` Mode，避免「自动执行内核与 Mode 双轨重叠」「Skill 调手动 Skill 撞宿主拦截」与「内置命令同名冲突」：

- **主 Mode 内部资产（`skills/pa/` 普通支持文件，零菜单占用）**：
  - `worker.md`（子代理防加戏启动契约）、`references/`（性能测量 7 问核验单、`comment-hygiene.md` 注释与约束对抗清理、`unslop.md` 去 AI 味清单、`review-bot-triage.md` 自动化评审分诊规范）与 `scripts/worktree-audit.sh`（宿主无关 worktree 只读审计脚本及回归测试）；
  - **24 条精简原生 `principles/*.md`**：按 pstack 原生一对一触发粒度压缩为 6–8 行决策翻转卡片，融入 PA 的核心—外围分层、深模块/删除测试、复杂度收益匹配与内部零兜底；
  - **21 条宿主无关 `playbooks/*.md`**：完整保留 pstack 除 `authoring-a-skill`（已由 `writing-for-agents` 覆盖）外的全部工作流——将 `autopilot-full.md`（独立 Swarm 验收后走 `shipping` 合入）与 `autopilot-stack.md`（验通停在待合入）按原版分立，`multi-phase-plan.md` 吸收原 `to-spec` 的边界与反过度设计红线（Non-goals），全面去除 Cursor / Origin / Bugbot / `/loop` 绑定；消除与内置模块同义的原则双重指向；
  - **插件路径无关的个人/项目覆盖层（Overlay）**：`/pa` 启动时按需读取 `~/.agents/power-agent/mode.md` 与 `<repo>/.agents/power-agent/mode.md`（同目录支持按需扩展 `playbooks/`、`principles/`；项目级覆盖不得静默削弱不可逆停手红线），让以插件形式安装在任意缓存目录的用户也能稳定定制 Mode，且 `automate-me` 默认沉淀到此路径（或按需建自包含独立 Mode Skill）。
- **9 个单真源模块目录（`skills/pa/modules/<name>/MODULE.md` + 附带 `references/`、`scripts/`）**：
  - **4 个核心工程内核**（`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`，其中 `code-review` 承接原 `implement` 的可选 `review-package` CLI）；
  - **5 个重型专项能力**（`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`，其中 `show-me-your-work` 携带 `scripts/log.sh` 与 TSV 模板，`pa-swarm` / `pa-interrogate` 与 `pa-handoff` 保留 `pa-` 前缀避撞宿主内置命令）。
  - 由 `scripts/sync-pa-modules.py` 全量同步正文与 `references/`、`scripts/` 到各自独立手动快捷 Skill，并由 `--check` 与单测守护。使用 `MODULE.md` 避免宿主二次扫描重复发现，且 Mode 内部只读自身目录、独立手敲完全自包含、零跨目录权限问题与零 `Skill` 工具拦截。
- **退役 5 个冗余与个人工作流低频 Skill**：
  - 退役 `implement`（常重实现统一收归 `pa`）；
  - 退役 `to-spec`、`to-tickets`、`implement-spec`、`wayfinder`（个人工作流不做 tracker 票据 DAG 拆解；前期对齐保留 `grilling` + `domain-modeling`，多阶段规划由 `pa` 内置 `multi-phase-plan` 承接并吸收 `to-spec` 的 Non-goals 红线）。
- **8 个无重叠自动 + 手动两用 Skill**：`why`、`domain-modeling`、`dev-docs`、`research`、`prototype`、`pr`、`wizard`、`writing-for-agents`。
- **其余 24 个纯顶层手动 Skill（Mode 不反向调用，含 `pa`、`pa-help` 与 9 个同步快捷入口共 35 个手动）**：
  - 主入口与路由：`pa`、`pa-help`（完整目录放 `references/catalog.md` 按需读取，只帮选不抢跑）；
  - 深度调查、教学、思维打磨与汇报：`how`、`teach`、`blast-radius`、`in-your-own-words`、`reframe`、`sharpen`、`ketchup`、`ketchup-video`、`bro`、`technical-writing`；
  - 专项语言与项目级验证设施：`typescript-best-practices`（含 `references/patterns.md`）、`verify-harness`（薄入口 + `references/create.md` / `maintain.md`）、`formal-verify`（薄入口 + `references/create.md` / `maintain.md`；明确**不引入**上游 `statechart` 的 3.3 MB / 3.5 万行外部 TLA+/Lean 编译器子项目，由 Agent 直接按验证器输出绘制 Mermaid 状态图）；
  - 交接、找回与演化闭环：原 `handoff` 改名 **`pa-handoff`**（避撞内置 `handoff`）并拆出对称的 **`recall`**；退役原 `retro`，拆为职责单一的 **`reflect`**、**`correct`**、**`no-prose`**，新增 **`automate-me`**；
  - 既有探索与维护：`grilling`、`triage`、`improve-codebase-architecture`、`knowledge-navigation`、`setup-power-agent`。

## 2. Playbook × 风险正交与宿主无关降级

- **正交设计**：Playbook 决定推进路径，核心—外围位置与 Tier 0/1/2 风险决定投入仪式。外围小改动走 `feature` + Tier 1，不强制 `arena` / `pa-interrogate`；核心契约、高返工架构、安全、并发或数据迁移走 Tier 2 双独立审查并按需叠加重武器。
- **宿主无关语义**：正文彻底去除 Cursor 模型 slug、`/loop`、`cursor-team-kit`、Origin 与 Bugbot 品牌假设，不引入 Cursor 专属自动化组件（`setup-pstack`、`make-bot-ui`、`automations/benny/`），亦暂不引入需额外 Bun/TS 运行时依赖的 132 KB `watch-pr` CLI（`babysit` 与 `shipping` 直接使用标准 `gh` CLI）；跨厂商多模型能力在支持多模型的宿主优先跨厂商，在单模型宿主自动降级为独立新上下文 + 不同优化视角。

## 3. 自主执行边界向原版 pstack 看齐

- **可逆工作与约定交付自主推进**：进入明确实施任务或 `pa` 模式后，可逆工程动作直接完成——调查、建复现、代码实现、运行验证、整理本地分支与按文件暂存的小步提交；`pr-delivery` 直接推送个人分支开 ready PR；`autopilot-full` / `shipping` 在经非作者独立 Swarm 实证且守住用户门禁（operator gates）后自底向上合入；收到无人值守指令时持续收敛至可检验退出谓词并顺手修掉阻塞目标的局部障碍。
- **始终停手确认的不可逆红线**：强推共享分支、生产部署与线上配置、不可逆数据删除或破坏性迁移、真实密钥与权限变更、以及越界向运行范围之外的公开外部对象发消息；纯讨论、调查或计划请求不擅自改代码。
- **坦诚优先于迎合**：发现前提错误或复杂度不值收益时直接指出或拒绝。

## 4. 保留 GPT 条件化护栏与多宿主零污染

继续通过 `hooks/gpt-guard.md` + `hooks/gpt-guard.cjs` + `pi-extension/index.mjs` + `hooks/inject.cjs` 仅在检测到 GPT 模型时注入短护栏，非 GPT 模型零污染。
