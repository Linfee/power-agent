# power-agent

个人使用的工程 Skill 体系（V2）。

以 `pstack` 的「主 Mode + Playbooks + 渐进 Principles + 显式 Worker 契约 + 实证闭环」为主干骨架并全面去 Cursor 化，融合 Matt Pocock 轻量需求/领域方法与 Power-Agent 原有的核心—外围品味、Tier 0/1/2 正交风险分级和 GPT 条件化护栏。默认服务于多宿主个人工作流。

## 核心取舍

- **统一主 Mode + 单点快捷 + 8 个无重叠自动工具**：编码、排障、重构、取证、性能冲刺、多阶段规划与长程收敛统一走主 Mode `pa`（路由 **21 条 Playbook**、按需加载 **24 条精简 Principles** 与 **9 个内置单真源模块**）；不进完整模式时可直接手敲 9 个同源快捷入口；`why` / `domain-modeling` / `dev-docs` / `research` / `prototype` / `pr` / `wizard` / `writing-for-agents` 保持自动触发；不确定选哪个入口先问 `pa-help`（只帮选给 prompt，不抢跑）。
- **Playbook × 风险正交，核心—外围分层**：Playbook 管推进路径，核心—外围位置与 Tier 0/1/2 风险管审查投入。外围小改动用 Tier 1 轻量核对；核心层、公共契约、安全或并发变更用 Tier 2 双独立审查 + review–fix 循环，按需叠加 `arena` / `pa-interrogate`。
- **自主边界向原版 `pstack` 看齐**：进入明确实施任务或 `pa` 模式后，可逆工程动作直接推进，交付流程开 ready PR，`autopilot-full` / `shipping` 在经独立 Swarm 实证且守住用户门禁后自底向上合入（只想推进到绿灯待合入用 `autopilot-stack`）；强推共享分支、生产部署、不可逆删数据、真实密钥/权限变更及越界外部发消息始终停手确认。
- **9 个目录模块单真源同步 + 防撞前缀**：24 条 Principles、21 条 Playbooks 与 `worker.md` 收在 `skills/pa/` 内作为普通支持文件；4 个核心工程模块（`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`）与 5 个重武器（`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`）均以 `skills/pa/modules/<name>/MODULE.md`（及附带 `references/`、`scripts/`）为唯一真源，由 `scripts/sync-pa-modules.py` 同步到独立手动入口；`pa-swarm`、`pa-interrogate`、`pa-handoff` 保留 `pa-` 前缀避撞内置命令。
- **模型缺陷用薄护栏隔离**：针对 GPT 系列模型过度防御、擅自加戏、静默兜底与提前抽象的倾向，提供独立的 `hooks/gpt-guard.md`，在 `pi`、OMP、Codex、Claude Code、Cursor 上**仅检测到 GPT 模型时注入**，不污染其他模型。

## 怎么用

- 不知道该用哪个 Skill → 手动调用 `pa-help`（返回唯一首选与现成 prompt）。
- 完整工程模式（21 条 Playbook：特性 / 排障 / 重构 / 活进程与离线取证 / 性能与冲刺 / 像素等价 / 多阶段计划 / 盲测 Eval / PR 交付与托管 / `autopilot-full` 与 `autopilot-stack` / 无人值守）→ 手动调用 `pa`。
- 单点调用核心工程模块或重型武器 → 手动 `codebase-design` / `diagnosing-bugs` / `proof-oriented-development` / `code-review` / `arena` / `pa-interrogate` / `pa-swarm` / `figure-it-out` / `show-me-your-work`。
- 无重叠自动工具 → 直接描述目标触发 `why` / `domain-modeling` / `research` / `prototype` / `dev-docs` / `pr` / `wizard` / `writing-for-agents`。
- 理解代码、教学与思维打磨 → 手动 `how` / `teach` / `blast-radius` / `reframe` / `sharpen` / `in-your-own-words` / `grilling`。
- 交接、恢复、播报与演化 → 手动 `pa-handoff` / `recall` / `ketchup` / `ketchup-video` / `bro` / `reflect` / `correct` / `no-prose` / `automate-me`。
- 定制个人或项目 Mode（插件安装零断链）→ 放入 `~/.agents/power-agent/mode.md` 或 `<repo>/.agents/power-agent/mode.md`（同目录可按需放 `playbooks/`、`principles/`），`/pa` 启动时自动叠加覆盖，或运行 `automate-me` 自动沉淀。
- 项目验证与仓库维护 → 手动 `verify-harness` / `formal-verify` / `typescript-best-practices` / `triage` / `improve-codebase-architecture` / `knowledge-navigation` / `setup-power-agent`。

## Skills

共 **43 个 Skill**：8 个允许模型调用（用户亦可手动调用），35 个仅手动调用。

### 主模式、向导与 9 个单真源同步模块

| Skill | 用途 | 调用 |
|---|---|---|
| [`pa`](skills/pa/SKILL.md) | 主工程模式：路由 21 条 Playbook、按需加载 24 条原则、内置核心模块与正交风险分级 | 手动 |
| [`pa-help`](skills/pa-help/SKILL.md) | 帮助与路由向导：按情境挑选唯一合适入口并给出现成 prompt，不擅自开工 | 手动 |
| [`codebase-design`](skills/codebase-design/SKILL.md) | 单真源快捷：先定数据形状与两套候选形状、控制复杂度收益比、核心—外围分层 | 手动 |
| [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md) | 单真源快捷：紧反馈环、区分性证据、前提证伪与猜想回滚定位根因 | 手动 |
| [`proof-oriented-development`](skills/proof-oriented-development/SKILL.md) | 单真源快捷：行为测试、边界与替身选择、Red/Green 纵向切片与假绿排查 | 手动 |
| [`code-review`](skills/code-review/SKILL.md) | 单真源快捷：需求与工程双维代码审查（附 `review-package` CLI） | 手动 |
| [`arena`](skills/arena/SKILL.md) | 单真源快捷：并行派多候选解竞争高风险任务，经独立评审选基底、手工嫁接与实测 | 手动 |
| [`pa-interrogate`](skills/pa-interrogate/SKILL.md) | 单真源快捷：运行态对抗审查，只保留真实运行命令证明破坏意图的缺陷 | 手动 |
| [`pa-swarm`](skills/pa-swarm/SKILL.md) | 单真源快捷：并行扇出切片调查、批量核验或同题竞速，严格按证据汇总 | 手动 |
| [`figure-it-out`](skills/figure-it-out/SKILL.md) | 单真源快捷：无现成流程时先为复杂跨模块工作设计可审计实验工作流再逐单元推进 | 手动 |
| [`show-me-your-work`](skills/show-me-your-work/SKILL.md) | 单真源快捷：长程或无人值守任务的 append-only TSV 决策日志（附 `log.sh` 与复核） | 手动 |

### 无重叠自动工具（8 个）

| Skill | 用途 | 调用 |
|---|---|---|
| [`why`](skills/why/SKILL.md) | 从提交历史、PR 讨论与决策记录回答设计动机与阈值来源，不看代码猜理由 | 自动 |
| [`domain-modeling`](skills/domain-modeling/SKILL.md) | 在讨论中澄清领域术语、上下文边界并判断 ADR 三条件 | 自动 |
| [`dev-docs`](skills/dev-docs/SKILL.md) | 写入、修订和核对长期开发文档（Bundle 按需用 OKF v0.3） | 自动 |
| [`research`](skills/research/SKILL.md) | 用版本匹配的一手来源解决技术未知 | 自动 |
| [`prototype`](skills/prototype/SKILL.md) | 用可丢弃的逻辑原型、UI 变体或最小实验脚本回答具体分叉问题 | 自动 |
| [`pr`](skills/pr/SKILL.md) | 根据真实 diff 和证据起草或创建 40 行内精炼 PR 简报 | 自动 |
| [`wizard`](skills/wizard/SKILL.md) | 为确需人工输入密钥或确认的步骤生成安全脚本 | 自动 |
| [`writing-for-agents`](skills/writing-for-agents/SKILL.md) | 编写能改变 Agent 判断的 Skill、AGENTS.md 和引用材料 | 自动 |

### 深查、教学、验证与思维打磨

| Skill | 用途 | 调用 |
|---|---|---|
| [`how`](skills/how/SKILL.md) | 派只读 subagent 探索陌生子系统并回收架构心智模型，不污染主上下文 | 手动 |
| [`teach`](skills/teach/SKILL.md) | 整合架构探索与历史动机，用平实定义和渐进组装图按节奏讲透子系统 | 手动 |
| [`blast-radius`](skills/blast-radius/SKILL.md) | 查出 diff 之外的隐蔽破坏面，并用真实运行脚本证明核心安全前提 | 手动 |
| [`typescript-best-practices`](skills/typescript-best-practices/SKILL.md) | TypeScript 强类型实战清单与模式示例（判别联合、品牌类型、构造式建模） | 手动 |
| [`verify-harness`](skills/verify-harness/SKILL.md) | 为业务仓库新建或巡检项目级端到端验证 Skill 与功能地图 | 手动 |
| [`formal-verify`](skills/formal-verify/SKILL.md) | 为并发竞态、状态机与核心不变量新建或巡检项目级形式化验证 Skill | 手动 |
| [`in-your-own-words`](skills/in-your-own-words/SKILL.md) | 快捷对齐：动手前用自己的话复述目标、问题与边界 | 手动 |
| [`reframe`](skills/reframe/SKILL.md) | 补齐行业专家术语、借用邻近领域解法并指出类比边界，重写需求描述 | 手动 |
| [`sharpen`](skills/sharpen/SKILL.md) | 从顶级专家视角挖深一手材料、方法工具与外部验真标准，重写 prompt | 手动 |
| [`grilling`](skills/grilling/SKILL.md) | 按问题树逐轮追问，直到共同理解被确认 | 手动 |

### 播报、写作、交接、演化与仓库维护

| Skill | 用途 | 调用 |
|---|---|---|
| [`ketchup`](skills/ketchup/SKILL.md) | 大白话与视觉图速报自上次消息后的变化，并列出所有待人类拍板的事项 | 手动 |
| [`ketchup-video`](skills/ketchup-video/SKILL.md) | 用带底部字幕的无声幻灯片短视频汇报近期变化，下方列出待人类拍板的事项 | 手动 |
| [`bro`](skills/bro/SKILL.md) | 快捷宏：把上一条回复去行话，用直白简短的人话重新说一遍 | 手动 |
| [`technical-writing`](skills/technical-writing/SKILL.md) | Diátaxis 四分法、Google 风格与 STE 无歧义分层技术写作标准 | 手动 |
| [`pa-handoff`](skills/pa-handoff/SKILL.md) | 离开会话或换宿主前主动创建简洁可携带的交接快照与权威指针 | 手动 |
| [`recall`](skills/recall/SKILL.md) | 开始或接续工作前从近 7 天会话、Git/PR/Issue 共享记录与实时态重建工作胶囊 | 手动 |
| [`reflect`](skills/reflect/SKILL.md) | 挖掘会话记录中的持久工程经验并路由到具体 Skill 的可执行改动 | 手动 |
| [`correct`](skills/correct/SKILL.md) | 按架构→类型→lint→行为测试→文档阶梯消除仓库重复错误并历史反证 | 手动 |
| [`no-prose`](skills/no-prose/SKILL.md) | 审计 Agent 文档字节，把可强制条款机械化后删文并用盲测消融裁剪幸存文字 | 手动 |
| [`automate-me`](skills/automate-me/SKILL.md) | 多切片挖掘近 2–4 周本地会话记录中的高频习惯，增量反哺更新个人 Mode Skill | 手动 |
| [`triage`](skills/triage/SKILL.md) | 分诊外来 issue 与外部 PR，给出处理建议 | 手动 |
| [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md) | 从真实摩擦找值得深化的架构候选，输出离线对比报告 | 手动 |
| [`knowledge-navigation`](skills/knowledge-navigation/SKILL.md) | 基于项目实态设计或演进仓库知识导航 | 手动 |
| [`setup-power-agent`](skills/setup-power-agent/SKILL.md) | 按项目现状最小补齐 Agent 入口、tracker、领域指针与验证缺口盘点 | 手动 |

## 安装

整包安装，不承诺单个 Skill 独立运行。各宿主的安装步骤、GPT 条件护栏支持与验证边界见 [宿主兼容性](docs/agent-compatibility.md)。

### pi

```bash
pi install git:github.com/Linfee/power-agent
# 项目范围安装；--approve 确认信任该项目
pi install git:github.com/Linfee/power-agent --local --approve
```

通过 `pi-extension/index.mjs` 在 `before_agent_start` 动态检测 `ctx.model`：命中 GPT 时注入护栏，切回非 GPT 时自动移除。

### OMP

```bash
omp plugin install github:Linfee/power-agent
omp plugin list
```

与 `pi` 共享同一扩展，按每轮活跃模型动态切换 GPT 护栏。

### Codex

```bash
codex plugin marketplace add Linfee/power-agent
codex plugin add power-agent@power-agent
```

`hooks/codex.json` 通过 `SessionStart` / `SubagentStart` 读取 `stdin` 中的模型字段并条件注入 GPT 护栏。非托管 hook 须在 `/hooks` 审核并信任；IDE 扩展不支持插件。

### Claude Code

```bash
claude plugin marketplace add https://github.com/Linfee/power-agent
claude plugin install power-agent@power-agent --scope user
# 或作为项目共享配置
claude plugin install power-agent@power-agent --scope project
```

`hooks/hooks.json` 在 `SessionStart` 读取 `stdin.model`：普通 Claude 会话返回 `{}`（零上下文开销），仅经自定义网关运行 GPT 模型时注入护栏。

### Cursor

个人安装走 Cursor Marketplace；团队/企业可在 **Dashboard → Plugins & MCPs → Import from Repo** 导入本仓库。插件通过 `hooks/cursor.json` 按 `model` 字段条件注入 GPT 护栏，不再使用静态 `.mdc` 全局规则。注意部分 Cursor 版本存在 `disable-model-invocation: true` Skill 从命令菜单消失的上游问题。

### Antigravity

```bash
agy plugin install https://github.com/Linfee/power-agent
agy plugin list --json
```

纯 Skill 插件（`.antigravity-plugin/plugin.json` + `skills/`），不注入全局常驻规则。

### Factory / Droid

```bash
droid plugin marketplace add https://github.com/Linfee/power-agent
droid plugin install power-agent@power-agent --scope user
```

共享 `hooks/hooks.json`（仅 GPT 模型注入）；实际运行尚未在真实账户环境验证。

## 开发与验证

```bash
python3 scripts/sync-pa-modules.py --check
python3 scripts/check-description-length.py
bash scripts/check-invocation-consistency.sh
python3 scripts/check-skill-references.py
node --test tests/*.test.cjs
```

详见 [开发指南](docs/development.md) 与 [Skill 设计指南](docs/skill-and-harness-design.md)。

## 状态

个人使用，持续调整；不承诺稳定 API 或适合所有团队。当前基线见 [ADR-0015](docs/adr/0015-pstack-mode-baseline.md)。

## 来源与许可

- [pstack](https://github.com/cursor/plugins/tree/main/pstack) v0.15.51（固定来源 `21fd23b108e61ccfbc99f48a07a3168dbec8e052`），Lauren Tan，MIT（主 Mode + 21 Playbooks + 24 Principles + Worker 契约与实证工作流骨架，全面去 Cursor 化改写；不含 3.3 MB 外部 `statechart` 编译器子项目）。
- [Matt Pocock Skills](https://github.com/mattpocock/skills)，MIT，固定来源 `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d`。
- [superpowers](https://github.com/obra/superpowers)，Jesse Vincent，MIT。
- [Ponytail](https://github.com/DietrichGebert/ponytail/tree/96608e078b2d5ea607c5c3b8b5a54d1c1fba6846) v5.3.3，DietrichGebert，MIT（借鉴宿主扩展与安全合并机制）。
- PR 视觉表达保留 Dex Horthy / HumanLayer `show-me` 署名。
- [Open Knowledge Format (OKF)](https://okf.md) v0.3 为可选文档 Bundle 参考。
- [Harness Engineering](https://openai.com/index/harness-engineering/) 为方法参考，不作为 MIT 软件来源。

第三方许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)，许可条款见 [LICENSE](LICENSE)。
