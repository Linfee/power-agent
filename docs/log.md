# Knowledge Bundle 变更记录

> 归档正文已从仓库移除；以下记录中的归档名称仅用于追溯历史，不再链接到文件。

## 2026-12-19

- **补齐 `pa` 视觉改动首轮截图交付纪律（版本升至 `0.5.1`）**：在 `skills/pa/SKILL.md`、`worker.md`、`principles/prove-it-works.md` 及 `feature` / `bug-fix` / `prototype` Playbook 中明确区分中间调试废图、仓库外交付截图（优先宿主会话 scratch / artifact 目录并在首轮直接展示，不用像素数值或文字替代）与入库视觉基线；同步 `package.json` 与 5 个宿主插件 manifest 版本至 `0.5.1`。

## 2026-12-17

- **V2 基线重构（ADR-0015，版本升至 `0.5.0`）**：以 `pstack`（`cursor/plugins/pstack` v0.15.51，`21fd23b108e61ccfbc99f48a07a3168dbec8e052`，MIT）为主干骨架并全面去 Cursor 化，新增主工程模式 `skills/pa/`（含 `worker.md` 子代理启动契约、**24 条精简一对一 `principles/*.md`**、**21 条完整宿主无关 `playbooks/*.md`**（含分立的 `autopilot-full.md` / `autopilot-stack.md`，且 `multi-phase-plan.md` 吸收原 `to-spec` 的边界与 Non-goals 红线）、性能测量核验单与注释整洁检查），并与 Power-Agent 的核心—外围分层、Tier 0/1/2 风险分级实现正交融合。
- **9 个目录模块单真源同步与防撞前缀**：将 4 个核心工程内核（`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`，承接 `review-package` CLI）与 5 个高投入重武器（`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`，其中 `show-me-your-work` 承接 `scripts/log.sh` 与 TSV 模板，`pa-swarm` / `pa-interrogate` 保留 `pa-` 前缀防撞）统一迁入 `skills/pa/modules/<name>/MODULE.md`（及同目录 `references/`、`scripts/`），通过 `scripts/sync-pa-modules.py`（及 `--check` 校验与回归测试）全量同步到独立手动快捷目录，彻底避开宿主内置命令冲突、二次发现、跨目录读取与 `disable-model-invocation` 拦截。
- **入口收敛、精简退役与自主边界**：全仓收敛为 **43 个 Skill（8 自动 / 35 手动）**；退役 `implement`、`to-spec`、`to-tickets`、`implement-spec`、`wayfinder` 与旧 `retro`；拆出 `reflect`、`correct`、`no-prose`，新增 `automate-me`；原 `handoff` 改名 `pa-handoff`（避撞内置命令）并拆出对称的 `recall`；落地薄入口验证设施 `verify-harness` 与 `formal-verify`（不引入 `statechart` 3.3 MB 外部编译器源码与 Bun/TS `watch-pr` CLI）；新增 `pa-help`、`why`（自动）、`how`、`teach`、`blast-radius`、`in-your-own-words`、`reframe`、`sharpen`、`ketchup`、`ketchup-video`、`bro`、`technical-writing`、`typescript-best-practices`；自主边界向原版 `pstack` 看齐（可逆工程与约定 PR 交付自主推进，`autopilot-full` / `shipping` 独立验通后合入，不可逆高外溢操作始终停手确认）；保留 GPT 专属条件护栏并补齐 `SubagentStart` 与 `.agents/power-agent/` Overlay 覆盖层。

## 2026-12-02

- **全仓精简与去法务化重构**：重写 22 个 Skill 正文，大幅压缩跨文件重复的防御性措辞与超长段落；以“复杂度收益匹配 + 核心—外围分层 + 用结构消除防御”重写 `codebase-design` 并下沉给实现与审查入口。
- **工程品味与模型护栏解耦**：取消全模型常驻规则（移除 `minimal-complete-change.md`、`rules/`、`scripts/sync-plugin-rules.cjs`、`hooks/defaults.cjs`、`hooks/claude.json`）；改为独立的 GPT 专属条件护栏 `hooks/gpt-guard.md` + `hooks/gpt-guard.cjs`，支持 `pi` / OMP（按每轮 `ctx.model` 动态注入与撤回）、Codex、Claude Code 与 Cursor 插件 hooks（仅检测到 GPT 模型时注入）。
- **入口收敛与分级审查**：移除单行薄壳 `grill-with-docs` 并清理残留 `skills/dev-docs-maintain/` 缓存；`grilling` 与 `implement-spec` 改为手动调用（共 23 个 Skill：12 自动 / 11 手动）；收窄 `proof-oriented-development` 触发描述避免与 `implement` 撞车；`implement` 审查改为 Tier 0/1/2 风险分级（含 2 轮软收敛上限），`code-review` 显性列出安全、性能、并发与数据一致性、复杂度与分层等工程子维度。
- **OKF 轻量化至 v0.3**：用约 60 行的 `skills/dev-docs/references/okf-bundle.md` 替换旧的 `okf-v0.1.md`（443 行）与 `project-docs-profile.md`（42 行），并更新 `docs/index.md` 为 `okf_version: "0.3"`；版本升至 `0.4.0`。

## 2026-11-26

- 增加 Antigravity 原生插件入口（`.antigravity-plugin/plugin.json`）：Skill 沿用根目录 `skills/`，常驻规则由 `scripts/sync-plugin-rules.cjs` 生成到 `rules/AGENTS.md`，不走 hook。同步宿主兼容、架构、开发门禁、README 和 ADR-0014；版本升至 0.3.0。

## 2026-11-19

- 按 [GPT‑6.2 指南与 Flash 兼容边界](skill-and-harness-design.md#维护与对照)调整常驻规则、技能入口与交接提示：区分建议、草稿和实施，明确谁能采取下一步及哪些证据支持交付。保留现有手动入口、审查分工和宿主权限；模型参数不进入通用规则。

## 2026-11-14

- 按用户要求把 `grilling` 与 `grill-with-docs` 的正文由 Matt 原版英文译为中文，保留问题树、轮次、frontier、输出格式与共同理解确认；调用元数据未变。
- 实现路径改由 `implement` / `implement-spec` 驱动 review–fix 循环，循环规则、跳过条件与退出判据收归实现入口；独立审查仍按需求与工程两维并行，不固定轮数。同步 [ADR-0014](adr/0014-current-baseline.md)、[工作方式](workflow.md)、[架构](architecture.md)与 `AGENTS.md`。
- 收紧 16 个 Skill 的 description 使其只承担触发判断，修正设计文档中残留的 25 个 Skill / 17 自动 / 8 手动计数为当前 24 / 14 / 10。

## 2026-11-12

- 按当前 0.2.0 的 Skill、实现与元数据，将 ADR-0001 至 0013 归并为 [ADR-0014](adr/0014-current-baseline.md)；旧记录曾移入 `adr/archive/`，归档正文现已移除。
- 当前架构、工作方式、开发、Harness 与 Skill 设计统一指向新基线；融合设计、早期评估和旧计划曾移入归档，归档正文现已移除，不据此宣布计划已完成。
- 修正仍宣称只有一个手动 Skill 的判据及 OMP 安装来源限制；这次维护不改变 Skill 调用策略、hook 行为或用户安装，不创建或刷新验证 ledger。
- 修正文档扫描器不识别多条 ADR 取代关系的问题，保留单条路径写法和逐条双向校验；验证登记流程不变。

## 2026-11-11

- 先完成 Matt 主干融合设计与迁移计划（归档正文已移除）；随后用户批准本地实施。
- ADR-0012（归档正文已移除）取代旧独立安装/调用政策：25 项整包能力、按需具名组合、POD 融合 TDD、唯一 tracker 与授权内连续推进。该记录现已归并至 ADR-0014。
- 当时运行的结构、隔离安装及代表性行为检查保存在历史验证记录（归档正文已移除）；其失败、版本和未验证面仍保留，不外推到当前安装。
- 按用户后续要求原样恢复 `grilling` 与 `grill-with-docs` 的 Matt 固定版本正文及调用元数据；后者回到手动调用，前者保留问题树逐轮访谈与用户共同理解确认。同步现行入口与设计，不改其他 Skill 正文。
- 进一步按 Matt 原版内容深度重整其余 20 个对应入口及 references，补回实操方法、理由、反例、示例与模板；轻量化不再以正文或参考文件更短为目标。保留已确认融合差异和两个原版讨论入口，同步[设计判据](skill-and-harness-design.md#以-matt-原版为内容底稿)及历史来源覆盖与验证（归档正文已移除）。

## 2026-09-07

- 新增知识导航初始化与演进决策（ADR-0011，归档正文已移除），记录当时的能力边界；该决定后经 ADR-0012 更新，现与其他旧决定归并至 ADR-0014。
