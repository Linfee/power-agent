---
type: Playbook
scope:
  - skill-design
---

# Skill 与 Harness 设计指南

以 `pstack` 的「Mode + Playbooks + 渐进 Principles + 实证闭环」为主干骨架，保留 Matt 轻量需求/领域方法与 Power-Agent 的核心—外围品味和分级审查，面向现代前沿模型写成简洁、直接、宿主无关的正文。当前基线见 [ADR-0015](adr/0015-pstack-mode-baseline.md)。

## 先找行为缺口，克制防御措辞

- 新增任何文字前，先说清没有它时模型会在哪类任务做错什么。
- **不跨文件叠写通用免责**：授权边界、不编造测试输出、讨论不等于实施这类跨任务常识，不在每个 Skill 里反复重申；单个 Skill 只写自己特有的高风险动作。
- **短段、正面动作、具体反例**：避免把 4–5 个条件从句压进一个 300 字长段。优先用正向动作 + 具体反例（反例比抽象禁令有效得多），保留不同正确路径；Playbook 委派给内置模块的步骤不再重复叠加同义原则链接。
- 面向不同模型习惯的差异，不用通用 Skill 正文替某一家模型的缺陷兜底；GPT 系列模型的过度防御与加戏倾向隔离在独立的 `hooks/gpt-guard.md` 条件护栏中。

## 以 Matt 原版为内容底稿

迁入或对照 Matt Skill 时，以固定来源 `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` 的方法与 references 为底稿，按确认的工程品味与架构边界做适配。保留能教模型“怎么做、如何识别坏选择、如何证明结果”的具体方法、反例与模板，不把实操方法压缩成空洞口号；同时果断删掉无消费者模板、重复防御句和历史沉积。

## 整包组合、单真源与渐进披露

43 个 Skill 整包分发（8 自动 / 35 手动，见 [架构](architecture.md#整包组合与单真源同步)）。自动能力按需具名组合并保持单一真源；内部 24 条精简 Principles、21 条 Playbooks 与 `worker.md` 留在 `skills/pa/` 作为支持文件，不拆成几十个微型 Skill；4 个核心工程内核与 5 个重武器（`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`）以 `skills/pa/modules/<name>/MODULE.md`（及附带 `references/`、`scripts/`）为唯一真源，经 `scripts/sync-pa-modules.py` 同步到独立手动入口；`verify-harness`、`formal-verify` 与 `pa-help` 采用薄入口 + `references/` 按需披露。

主文只放进入任务必需的判断与核心流程；长参考、原则正文、反例集和细则下沉到有清晰触发条件的子目录，确定性动作交给 `scripts/`。Description 只负责高区分度触发，不塞流程、不抢相邻自动入口的词。

## 证据、机械化与清退

类型、lint、schema、测试和脚本能稳定拦截的规则不长期留在 Prompt；新增检查先在真实历史错例上证明会失败，一旦结构或工具彻底封死某类错误，主动删除对应的文字规则。静态结构检查只证明可达性与一致性，不证明自然触发或行为收益。

## 维护与对照

变更同步正文、references、脚本、索引与具名消费者，及时清理废弃文件与历史残留。需要验证精简、触发或护栏效果时，选取 5–8 个代表性失败场景在相同模型、工具、输入和验收下做前后对照，记录实际加载范围、diff 体积、轮次与结果，用运行事实裁决文字取舍。详细文本诊断判据见 [`writing-for-agents` 的按需判据](../skills/writing-for-agents/references/criteria.md)。
