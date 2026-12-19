---
okf_version: "0.3"
title: Power-Agent Knowledge Bundle
description: Power-Agent V2 的架构、开发与决定入口。
freshness:
  rules:
    - type: Decision
      strategy: historical
timestamp: 2026-12-19
---

# Power-Agent Knowledge Bundle

以当前 Skill、代码和调用元数据为准，按任务选择下列材料。本仓库自身采用 OKF Bundle，普通业务项目不因此必须迁移成 Bundle。

## 当前架构与开发

- [系统架构](architecture.md)：43 项能力边界、主 Mode（24 原则 / 21 Playbook / 9 个单真源同步模块）与 GPT 条件护栏。
- [工作方式](workflow.md)：统一主 Mode `pa`、9 个单点快捷入口、8 个自动工具、Playbook × 风险正交与自主边界。
- [开发指南](development.md)：安装路径、单真源同步、元数据、脚本与验证入口。
- [宿主兼容性](agent-compatibility.md)：七种宿主的整包安装、GPT 条件护栏支持和验证边界。
- [Skill 设计](skill-and-harness-design.md)：行为缺口、单真源同步、渐进披露与机械化清退。
- [Harness Engineering](harness-engineering.md)：环境、知识、机械化与宿主送达观察记录。
- [ADR-0015](adr/0015-pstack-mode-baseline.md)：现行 V2 基线决定，说明以 pstack 为骨架融合 Power-Agent 护城河的取舍。

## 历史记录

- [ADR 导航](adr/index.md)：ADR-0015 取代 ADR-0014；更早记录检索 Git 历史。

## 知识与验证维护入口

- 使用与路由向导（手动调用）：[`pa-help`](../skills/pa-help/SKILL.md)。
- 最小 Agent 入口、选定 tracker 和领域指针（手动调用）：[`setup-power-agent`](../skills/setup-power-agent/SKILL.md)。
- 项目级端到端验证与形式化验证设施（手动调用）：[`verify-harness`](../skills/verify-harness/SKILL.md)、[`formal-verify`](../skills/formal-verify/SKILL.md)。
- 知识导航初始化或检索路径优化（手动调用）：[`knowledge-navigation`](../skills/knowledge-navigation/SKILL.md)。
- 稳定事实、边界与集成文档的写入与核验：[`dev-docs`](../skills/dev-docs/SKILL.md)（Bundle 参考 [okf-bundle.md](../skills/dev-docs/references/okf-bundle.md)，术语与 ADR 判据消费 `domain-modeling`）。
