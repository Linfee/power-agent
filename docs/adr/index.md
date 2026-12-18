---
type: Reference
---

# 架构决定

## 当前基线

[ADR-0015：以 pstack 骨架融合 Power-Agent 护城河的 V2 基线](0015-pstack-mode-baseline.md)确立当前 0.5.0 架构：43 个整包 Skill（8 自动 / 35 手动）、统一主 Mode（`pa`，含 24 条精简 Principles、21 条 Playbooks 与 9 个单真源同步目录模块）、Playbook × 风险正交分级、向原版 pstack 看齐的自主边界（`autopilot-full` / `autopilot-stack` 分立）、拆分后的演化与恢复入口（`reflect`/`correct`/`no-prose`、`pa-handoff`/`recall`）、薄入口项目验证设施（`verify-harness`/`formal-verify`），以及保留的 GPT 条件化护栏。日常维护以 ADR-0015 为准；事实与操作入口见[文档首页](../index.md)。

## 历史记录

- [ADR-0014：0.4.0 工程能力、调用与分发基线](0014-current-baseline.md)（已由 ADR-0015 取代）。
- ADR-0001 至 0013 已于早期归并移除，需要追溯时检索 Git 历史。

新决定沿用后续编号；被取代的记录不重新编号或静默改写过去的决定。
