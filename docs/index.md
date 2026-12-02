---
okf_version: "0.3"
title: Power-Agent Knowledge Bundle
description: Power-Agent 当前版本的架构、开发与决定入口。
freshness:
  rules:
    - type: Decision
      strategy: historical
timestamp: 2026-12-02
---

# Power-Agent Knowledge Bundle

以当前 Skill、代码和调用元数据为准，按任务选择下列材料。本仓库自身采用 OKF Bundle，普通业务项目不因此必须迁移成 Bundle。

## 当前架构与开发

- [系统架构](architecture.md)：23 项能力边界、核心—外围品味、GPT 条件护栏与状态真源。
- [工作方式](workflow.md)：授权内连续推进、Tier 0/1/2 分级审查、任务图与真实证据。
- [开发指南](development.md)：安装路径、元数据、脚本与验证入口。
- [宿主兼容性](agent-compatibility.md)：七种宿主的整包安装、GPT 条件护栏支持和验证边界。
- [Skill 设计](skill-and-harness-design.md)：行为缺口、去法务化写作与渐进披露。
- [Harness Engineering](harness-engineering.md)：环境、知识、机械化与宿主送达观察记录。
- [ADR-0014](adr/0014-current-baseline.md)：唯一现行决定基线，集中说明能力、调用、分级审查、知识与 GPT 护栏取舍。

## 历史记录

- [ADR 导航](adr/index.md)：当前仅维护 ADR-0014；ADR-0001 至 0013 已归并取代，归档正文已移除。
- 旧融合设计、评估和执行计划不再保存在仓库；需要追溯时检索 Git 历史。

## 知识维护入口

- 最小 Agent 入口、选定 tracker 和领域指针（手动调用）：[`setup-power-agent`](../skills/setup-power-agent/SKILL.md)。
- 知识导航初始化或检索路径优化（手动调用）：[`knowledge-navigation`](../skills/knowledge-navigation/SKILL.md)。
- 稳定事实、边界与集成文档的写入与核验：[`dev-docs`](../skills/dev-docs/SKILL.md)（Bundle 参考 [okf-bundle.md](../skills/dev-docs/references/okf-bundle.md)，术语与 ADR 判据消费 `domain-modeling`）。
