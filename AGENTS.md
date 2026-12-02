# Power-Agent — Agent 指南

Power-Agent 以 Matt Pocock 的轻量工程能力为主干，融合证明驱动开发、因果诊断、核心—外围架构品味、项目知识与模型条件化护栏。现行决定统一见 [ADR-0014](docs/adr/0014-current-baseline.md)。

## 核心原则

- **目标先于流程。** 目标明确、选择可逆且已授权时直接推进到可验证的交付结果，不为了流程造 spec、tickets 或地图。手动入口由用户显式启动；进入 `grilling` 后仍按问题树逐轮确认共同理解。
- **复杂度收益匹配，核心—外围分层。** 工程品味以 [`codebase-design`](skills/codebase-design/SKILL.md) 为唯一权威：核心层严守简洁、只留本质概念与稳定契约；外围层保持扁平直接、吸收变化。只有一个实现时先假设 seam 不存在。
- **按风险分级审查。** 可自动验证的行为变更默认 Red/Green，重构留到审查阶段。`implement` 结合是否触及核心层与改动风险在 Tier 0（跳过）/ Tier 1（外围小改动轻量核对）/ Tier 2（核心或中高风险双独立 reviewer + review–fix 循环，连续 2 轮无净进展即交人决策）间选择。
- **整包组合，单一判断来源。** 23 个 Skill 整包分发，12 个允许模型调用、11 个仅手动调用，见下表。自动能力按需具名组合；手动入口不作为内部自动依赖。
- **状态与知识分开。** 执行状态只在项目选定的 tracker；仓库保存长期成立的系统知识与决定。普通项目不强制 Knowledge Bundle；采用 Bundle 时按 [OKF v0.3 轻量参考](skills/dev-docs/references/okf-bundle.md) 维护。
- **机械化胜过提示。** 确定、重复、机器可裁决的工作交给脚本、测试、linter 或 schema。
- **自治不扩张授权。** 讨论、建议、草稿不等于实施或发布；commit、push、PR、删除、权限与生产变更按具体授权执行。

## 支持边界与 GPT 条件护栏

宿主须支持普通 sub-agent 的任务传入、新上下文执行与结果收集。并行由真实依赖与写所有权决定，共享文件由单一协调者收口。

跨模型的工程品味下沉在 `codebase-design`、`implement` 与 `code-review`，**不再向所有模型注入全局常驻规则**。针对 GPT 系列模型过度防御、自行加戏、静默兜底与提前抽象的倾向，提供独立的薄护栏 [`hooks/gpt-guard.md`](hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs`、`hooks/inject.cjs` 与 `pi-extension/index.mjs` 在 `pi`、OMP、Codex、Claude Code、Cursor 上**仅检测到 GPT 模型时注入**，其他模型零污染。详见 [宿主兼容性](docs/agent-compatibility.md)。

## 知识库导航

|主题|位置|
|---|---|
|架构与能力边界|[docs/architecture.md](docs/architecture.md)|
|开发与验证入口|[docs/development.md](docs/development.md)|
|宿主安装与能力范围|[安装指南](docs/agent-compatibility.md)|
|工作方式与分级审查|[docs/workflow.md](docs/workflow.md)|
|环境与证据|[docs/harness-engineering.md](docs/harness-engineering.md)|
|Skill 维护|[docs/skill-and-harness-design.md](docs/skill-and-harness-design.md)|
|当前决定与理由|[ADR-0014](docs/adr/0014-current-baseline.md)|
|历史决定索引|[ADR 导航](docs/adr/index.md)|

## Skill 速查

|Skill|帮助模型判断什么|
|---|---|
|`implement`|实现明确任务、issue 或修复，按风险执行 Tier 0/1/2 分级审查|
|`proof-oriented-development`|编写行为测试、选择测试边界与替身、用 Red/Green 纵向切片验证或排查假绿|
|`code-review`|按需求符合性及安全、性能、可靠性、复杂度等工程维度审查变更|
|`diagnosing-bugs`|先建紧的、会变红的反馈环，用区分性证据定位根因|
|`codebase-design`|控制复杂度收益比、划分核心与外围边界，判断模块深度与 seam 价值|
|`domain-modeling`|在讨论中澄清领域术语、上下文边界并判断 ADR 三条件|
|`dev-docs`|按项目协议写入、修订和核对长期开发文档（Bundle 按需用 OKF v0.3）|
|`research`|派后台 sub-agent 用版本匹配的一手来源解决技术未知|
|`prototype`|用可丢弃的单文件逻辑原型或 UI 变体回答具体设计问题|
|`pr`|基于真实 diff 与验证证据起草 PR，明确合并风险与回退路径|
|`wizard`|为确需人工输入密钥或确认的步骤生成安全交互脚本|
|`writing-for-agents`|编写能改变 Agent 判断、简洁按需可达的指令与 Skill|
|`grilling`|手动调用；按问题树逐轮追问，直到用户确认共同理解|
|`implement-spec`|手动调用；按 tracker 任务图调度多票切片并行实现并做整体组合验收|
|`to-spec`|手动调用；将需求整理成含反过度设计边界红线的可验收 spec|
|`to-tickets`|手动调用；按垂直切片与真实依赖拆出可验收票据|
|`wayfinder`|手动调用；为充满未知的大型工作建立低分辨率决策地图|
|`triage`|手动调用；分诊外来 issue 与外部 PR，形成处理建议|
|`improve-codebase-architecture`|手动调用；从真实摩擦找值得深化的架构候选并生成离线对比报告|
|`handoff`|手动调用；创建简洁可携带的跨会话交接快照与权威状态指针|
|`retro`|手动调用；从真实会话或项目配置诊断并改进 Harness|
|`knowledge-navigation`|手动调用；基于项目实态与代表性任务设计或演进知识导航|
|`setup-power-agent`|手动调用；按项目现状最小补齐 Agent 入口、tracker 与领域指针|

## 开发与验证

修改 Skill 前先明确真实行为缺口；正文保持短段、正面动作与具体反例，不跨文件叠写通用免责条款。工具入口相对实际安装位置解析，不假定业务 cwd 含 `skills/`。

- description 改动：`python3 scripts/check-description-length.py`
- 调用方式、名称或目录改动：`bash scripts/check-invocation-consistency.sh`
- 入口、链接、锚点或脚本指针改动：`python3 scripts/check-skill-references.py`
- GPT 条件护栏、hook 或扩展改动：`node --test tests/*.test.cjs`
- 其他脚本改动：运行对应脚本测试（见 [开发指南](docs/development.md)）
