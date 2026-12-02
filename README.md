# power-agent

个人使用的工程 Skill 清单。

从多个开源 Agent Skill 项目中选择、改写和组合，沉淀成一套简洁直给、按需加载的工程 Skills：设计、实现、测试、诊断、审查、交付与文档。不是通用框架或团队规范；默认服务于个人工作流。

## 核心取舍

- **复杂度收益匹配，核心—外围分层**：核心层严守简洁、只留本质概念与稳定契约；外围层扁平直接、吸收高频变化。工程品味放在 `codebase-design` 与实现/审查入口，不做全模型常驻规则注入。
- **小任务直接做，审查按风险分级**：外围小改动用 Tier 1 轻量核对，触及核心层或中高风险变更才启动 Tier 2 双独立 reviewer + review–fix 循环（含 2 轮无净进展即交人的软上限）。
- **行为测试与因果诊断分离**：行为变更默认 Red/Green 纵向切片；根因不明先建会变红的紧反馈环，再提竞争假设。
- **模型缺陷用薄护栏隔离**：针对 GPT 系列模型过度防御、擅自加戏、静默兜底与提前抽象的倾向，提供独立的 `hooks/gpt-guard.md`，在 `pi`、OMP、Codex、Claude Code、Cursor 上**仅检测到 GPT 模型时注入**，不污染其他模型。
- **自动与手动职责清晰**：12 个高频自动能力按需触发，11 个需要人决定方向的流程仅手动启动；能自动调用不等于有权提交、推送、发布或改生产。

## 怎么用

直接描述要完成的结果。自动 Skill 按需触发，手动入口由你显式调用：

- 明确任务、issue 或修复 → `implement`（按需消费 `codebase-design`、`proof-oriented-development`、`code-review`）。
- 专门补行为测试或排查假绿 → `proof-oriented-development`。
- 原因不明的故障或性能退化 → `diagnosing-bugs`。
- 需要压力测试想法 → 手动调用 `grilling`（涉及术语或取舍时结合 `domain-modeling`）。
- 需要规格、拆票、多票调度或大型决策地图 → 手动调用 `to-spec` / `to-tickets` / `implement-spec` / `wayfinder`。
- 模块接口与架构审查 → `codebase-design` / 手动 `improve-codebase-architecture` / `prototype`。
- 交付与文档 → `code-review`、`pr`、`dev-docs`。

## Skills

23 个 Skill：12 个允许模型调用，11 个仅手动调用。

### 实现、测试与诊断

| Skill | 用途 | 调用 |
|---|---|---|
| [`implement`](skills/implement/SKILL.md) | 实现明确任务、issue 或修复，按风险执行 Tier 0/1/2 分级审查 | 自动 |
| [`proof-oriented-development`](skills/proof-oriented-development/SKILL.md) | 编写行为测试、选择测试边界与替身、用 Red/Green 纵向切片验证或排查假绿 | 自动 |
| [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md) | 先建会变红的紧反馈环，用区分性证据定位根因 | 自动 |
| [`implement-spec`](skills/implement-spec/SKILL.md) | 按 tracker 任务图调度多票切片并行实现并验收整体组合结果 | 手动 |

### 设计、规划与调查

| Skill | 用途 | 调用 |
|---|---|---|
| [`codebase-design`](skills/codebase-design/SKILL.md) | 控制复杂度收益比、划分核心与外围边界，判断模块深度与 seam 价值 | 自动 |
| [`domain-modeling`](skills/domain-modeling/SKILL.md) | 在讨论中澄清领域术语、上下文边界并判断 ADR 三条件 | 自动 |
| [`research`](skills/research/SKILL.md) | 用版本匹配的一手来源解决技术未知 | 自动 |
| [`prototype`](skills/prototype/SKILL.md) | 用单文件逻辑原型或 UI 变体回答具体设计问题 | 自动 |
| [`grilling`](skills/grilling/SKILL.md) | 按问题树逐轮追问，直到共同理解被确认 | 手动 |
| [`to-spec`](skills/to-spec/SKILL.md) | 把目标整理成含边界红线的可验收 spec | 手动 |
| [`to-tickets`](skills/to-tickets/SKILL.md) | 按垂直结果和真实依赖拆出可验收票据 | 手动 |
| [`wayfinder`](skills/wayfinder/SKILL.md) | 为充满未知的大型工作建立低分辨率决策地图 | 手动 |
| [`triage`](skills/triage/SKILL.md) | 分诊外来 issue 与外部 PR，给出处理建议 | 手动 |
| [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md) | 从真实摩擦找值得深化的架构候选，输出离线对比报告 | 手动 |

### 审查与交付

| Skill | 用途 | 调用 |
|---|---|---|
| [`code-review`](skills/code-review/SKILL.md) | 按需求符合性及安全、性能、可靠性、复杂度等维度审查变更 | 自动 |
| [`pr`](skills/pr/SKILL.md) | 根据真实 diff 和证据起草 PR，发布需要授权 | 自动 |
| [`wizard`](skills/wizard/SKILL.md) | 为确需人工输入密钥或确认的步骤生成安全脚本 | 自动 |
| [`handoff`](skills/handoff/SKILL.md) | 创建简洁可携带的跨会话交接快照与权威状态指针 | 手动 |

### 知识与元技能

| Skill | 用途 | 调用 |
|---|---|---|
| [`dev-docs`](skills/dev-docs/SKILL.md) | 写入、修订和核对长期开发文档（Bundle 按需用 OKF v0.3） | 自动 |
| [`writing-for-agents`](skills/writing-for-agents/SKILL.md) | 编写能改变 Agent 判断的 Skill、AGENTS.md 和引用材料 | 自动 |
| [`knowledge-navigation`](skills/knowledge-navigation/SKILL.md) | 基于项目实态设计或演进仓库知识导航 | 手动 |
| [`retro`](skills/retro/SKILL.md) | 从真实会话或项目材料诊断并改进 Harness | 手动 |
| [`setup-power-agent`](skills/setup-power-agent/SKILL.md) | 按项目现状最小补齐 Agent 入口、tracker 和领域指针 | 手动 |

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
python3 scripts/check-description-length.py
bash scripts/check-invocation-consistency.sh
python3 scripts/check-skill-references.py
node --test tests/*.test.cjs
```

详见 [开发指南](docs/development.md) 与 [Skill 设计指南](docs/skill-and-harness-design.md)。

## 状态

个人使用，持续调整；不承诺稳定 API 或适合所有团队。当前基线见 [ADR-0014](docs/adr/0014-current-baseline.md)。

## 来源与许可

- [Matt Pocock Skills](https://github.com/mattpocock/skills)，MIT，固定来源 `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d`。
- [superpowers](https://github.com/obra/superpowers)，Jesse Vincent，MIT。
- [Ponytail](https://github.com/DietrichGebert/ponytail/tree/96608e078b2d5ea607c5c3b8b5a54d1c1fba6846) v5.3.3，DietrichGebert，MIT（借鉴宿主扩展与安全合并机制）。
- PR 视觉表达保留 Dex Horthy / HumanLayer `show-me` 署名。
- [Open Knowledge Format (OKF)](https://okf.md) v0.3 为可选文档 Bundle 参考。
- [Harness Engineering](https://openai.com/index/harness-engineering/) 为方法参考，不作为 MIT 软件来源。

第三方许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)，许可条款见 [LICENSE](LICENSE)。
