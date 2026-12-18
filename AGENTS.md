# Power-Agent — Agent 指南

Power-Agent V2 以 `pstack` 的「主 Mode + Playbooks + 渐进 Principles + 显式 Worker 契约 + 实证闭环」为主干骨架，全面宿主无关化，并融合 Power-Agent 的核心—外围架构品味、Tier 0/1/2 正交风险分级、前置领域探索与 GPT 条件化护栏。现行决定统一见 [ADR-0015](docs/adr/0015-pstack-mode-baseline.md)。

## 核心原则

- **统一主 Mode + 单点快捷 + 非重叠自动入口**：功能开发、排障、重构、性能冲刺、多阶段规划与长程收敛统一由主 Mode `pa` 承接（不确定选哪个入口先问 `pa-help`）；`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review` 与 5 个重武器内置于 `skills/pa/modules/`，同时同步为独立手动快捷入口；其余 8 个无重叠工具（`why`、`domain-modeling`、`dev-docs`、`research`、`prototype`、`pr`、`wizard`、`writing-for-agents`）保持自动触发。
- **Playbook × 风险正交，核心—外围分层**：Playbook 管推进路径，核心—外围位置与 Tier 0/1/2 风险管验证与审查投入。外围小改动用 Tier 1 轻量核对；核心层、公共契约、安全或并发变更用 Tier 2 双独立审查 + review–fix 循环，并按需叠加 `arena` / `pa-interrogate`。
- **可逆工作自主推进，不可逆操作始终停手**：进入明确实施任务或 `pa` 模式后，可逆工程动作自主推进并交付可核验结果（不以「要不要做 X」打断人），交付流程直接开 ready PR，`autopilot-full` / `shipping` 经独立 Swarm 实证且守住用户门禁后合入；强推共享分支、生产部署、不可逆删数据、真实密钥/权限变更、以及越界公开外部写操作始终停手确认；纯讨论/调查/计划不擅自改代码。
- **整包组合，9 模块目录单真源同步与防冲突前缀**：43 个 Skill 整包分发（8 自动 / 35 手动）。内部 24 条精简 Principles、21 条 Playbooks 与 `worker.md` 收在 `skills/pa/` 内作为普通支持文件；4 个核心工程模块与 5 个重武器（`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`）以 `skills/pa/modules/<name>/MODULE.md`（及附带 `references/`、`scripts/`）为唯一真源，由 `scripts/sync-pa-modules.py` 同步到对应独立手动 Skill；易与宿主内置命令撞名的 `pa-swarm`、`pa-handoff` 等保留 `pa-` 前缀。
- **机械化胜过提示，教训编码进结构**：由 `reflect`（会话沉淀）、`correct`（架构→类型→lint→行为测试→文档反证消错）与 `no-prose`（文档机械化与盲测裁剪）形成演化闭环；新增检查须先在真实历史错例上变红，一旦结构封死错误立刻删除对应文字规则。
- **状态与知识分开**：持久任务状态以项目选定 tracker 为真源，仓库保存长期成立的系统知识与决定（本仓采用 [OKF v0.3 轻量参考](skills/dev-docs/references/okf-bundle.md)，普通项目不强制）。

## 支持边界与 GPT 条件护栏

宿主须支持普通 sub-agent 的任务传入、新上下文执行与结果收集。并行遵循「先分离共享状态，再考虑串行化」，派发子代理默认使用新上下文并附 `worker.md` 防加戏契约（委派书即全部门槛，基线旧错一行带过）。

通用工程品味下沉在 `skills/pa/`（含内置核心模块与原则卡），**不向所有模型注入全局常驻规则**。针对 GPT 系列模型过度防御、擅自加戏、静默兜底与提前抽象的倾向，提供独立薄护栏 [`hooks/gpt-guard.md`](hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs`、`hooks/inject.cjs` 与 `pi-extension/index.mjs` 在 `pi`、OMP、Codex、Claude Code、Cursor 上**仅检测到 GPT 模型时注入**，其他模型零污染。详见 [宿主兼容性](docs/agent-compatibility.md)。

## 知识库导航

|主题|位置|
|---|---|
|架构与能力边界|[docs/architecture.md](docs/architecture.md)|
|开发与验证入口|[docs/development.md](docs/development.md)|
|宿主安装与能力范围|[安装指南](docs/agent-compatibility.md)|
|工作方式与分级审查|[docs/workflow.md](docs/workflow.md)|
|环境与证据|[docs/harness-engineering.md](docs/harness-engineering.md)|
|Skill 维护|[docs/skill-and-harness-design.md](docs/skill-and-harness-design.md)|
|当前决定与理由|[ADR-0015](docs/adr/0015-pstack-mode-baseline.md)|
|历史决定索引|[ADR 导航](docs/adr/index.md)|

## Skill 速查

|Skill|帮助模型判断什么|
|---|---|
|`why`|从提交历史、PR 讨论与决策记录回答设计动机与阈值来源，不看现行代码编造理由|
|`domain-modeling`|在讨论中澄清领域术语、上下文边界并判断 ADR 三条件|
|`dev-docs`|按项目协议写入、修订和核对长期开发文档（Bundle 按需用 OKF v0.3）|
|`research`|派后台 sub-agent 用版本匹配的一手来源解决技术未知|
|`prototype`|用可丢弃的单文件逻辑原型、UI 变体或最小实验脚本回答具体分叉问题|
|`pr`|基于真实 diff 与验证证据起草或创建 40 行内精炼 PR 简报，明确合并风险|
|`wizard`|为确需人工输入密钥或确认的步骤生成安全交互脚本|
|`writing-for-agents`|编写能改变 Agent 判断、简洁按需可达的指令、Skill 与单真源模块|
|`pa`|手动调用；主工程模式：路由 21 条 Playbook、按需加载 24 条原则、内置核心模块与正交风险分级|
|`pa-help`|手动调用；Power-Agent 帮助向导：按情境挑选唯一入口并给出现成 prompt，不擅自开工|
|`codebase-design`|手动调用；单真源快捷入口：先定数据形状与两套候选形状、控制复杂度收益比、划分核心与外围并分离共享状态|
|`diagnosing-bugs`|手动调用；单真源快捷入口：先建紧的、会变红的反馈环，用区分性证据、前提证伪与猜想回滚定位根因|
|`proof-oriented-development`|手动调用；单真源快捷入口：编写行为测试、选择测试边界与替身、用 Red/Green 纵向切片验证或排查假绿|
|`code-review`|手动调用；单真源快捷入口：按需求符合性及安全、性能、可靠性、复杂度等维度审查变更（附 `review-package` CLI）|
|`arena`|手动调用；并行派多候选解竞争高风险任务，经独立评审选基底、手工嫁接并实测验证|
|`pa-interrogate`|手动调用；运行态对抗审查：只保留真实运行命令证明破坏意图的缺陷|
|`pa-swarm`|手动调用；并行扇出切片调查、批量核验或同题竞速，严格按证据汇总|
|`figure-it-out`|手动调用；无现成流程时先为复杂跨模块工作设计可审计实验工作流再逐单元推进|
|`show-me-your-work`|手动调用；为长程或无人值守任务维护 append-only TSV 决策日志并做核验与复核|
|`how`|手动调用；派只读 subagent 探索陌生子系统并回收架构心智模型，不污染主上下文|
|`teach`|手动调用；整合架构探索与历史动机，用平实定义和渐进组装图按节奏讲透子系统|
|`blast-radius`|手动调用；排查 diff 之外的隐蔽破坏面，并用实跑脚本证明核心安全前提|
|`in-your-own-words`|手动调用；快捷对齐：动手前用自己的话复述目标、问题与边界|
|`reframe`|手动调用；补齐行业专家术语、借用邻近领域解法并指出类比边界，重写需求描述|
|`sharpen`|手动调用；从顶级专家视角挖深一手材料、方法工具与外部验真标准，重写 prompt|
|`ketchup`|手动调用；大白话与视觉图速报自上次消息后的变化，并列出所有待人类拍板的事项|
|`ketchup-video`|手动调用；用带底部字幕的无声幻灯片短视频汇报近期变化，下方列出待人类拍板的事项|
|`bro`|手动调用；快捷宏：把上一条回复去行话，用直白简短的人话重新说一遍|
|`technical-writing`|手动调用；Diátaxis 四分法、Google 风格与 STE 无歧义分层技术写作标准|
|`typescript-best-practices`|手动调用；TypeScript 强类型实战清单（判别联合、品牌类型、构造式建模与 Schema 派生）|
|`verify-harness`|手动调用；为业务仓库新建或巡检项目级端到端验证 Skill 与功能地图|
|`formal-verify`|手动调用；为并发竞态、状态机与核心不变量新建或巡检项目级形式化验证 Skill|
|`pa-handoff`|手动调用；离开会话或换宿主前主动创建简洁可携带的交接快照与权威指针|
|`recall`|手动调用；开始或接续工作前从近 7 天会话、Git/PR/Issue 共享记录与实时态重建工作胶囊|
|`reflect`|手动调用；挖掘会话记录中的持久工程经验并路由到具体 Skill 的可执行改动|
|`correct`|手动调用；按架构→类型→lint→行为测试→文档阶梯消除仓库重复错误并历史反证|
|`no-prose`|手动调用；审计 Agent 文档字节，把可强制条款机械化后删文并用盲测消融裁剪幸存文字|
|`automate-me`|手动调用；多切片挖掘近 2–4 周本地会话记录中的高频习惯，增量反哺更新个人 Mode Skill|
|`grilling`|手动调用；按问题树逐轮追问，直到用户确认共同理解|
|`triage`|手动调用；分诊外来 issue 与外部 PR，形成处理建议|
|`improve-codebase-architecture`|手动调用；从真实摩擦找值得深化的架构候选并生成离线对比报告|
|`knowledge-navigation`|手动调用；基于项目实态与代表性任务设计或演进知识导航|
|`setup-power-agent`|手动调用；按项目现状最小补齐 Agent 入口、tracker、领域指针与验证缺口盘点|

## 开发与验证

修改 Skill 前先明确真实行为缺口；正文保持短段、正面动作与具体反例，不跨文件叠写通用免责条款。工具入口相对实际安装位置解析，不假定业务 cwd 含 `skills/`。

- 9 个内置模块单真源改动：`python3 scripts/sync-pa-modules.py` 与 `python3 scripts/sync-pa-modules.py --check`
- description 改动：`python3 scripts/check-description-length.py`
- 调用方式、名称或目录改动：`bash scripts/check-invocation-consistency.sh`
- 入口、链接、锚点或脚本指针改动：`python3 scripts/check-skill-references.py`
- GPT 条件护栏、hook 或扩展改动：`node --test tests/*.test.cjs`
- 其他脚本改动：运行对应脚本测试（见 [开发指南](docs/development.md)）
