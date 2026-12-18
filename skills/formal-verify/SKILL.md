---
name: formal-verify
description: 为并发竞态、状态机、协议或高危不变量建立或维护项目级形式化验证 Skill，用模型检查或证明器覆盖单测难达的边界。
disable-model-invocation: true
---

# Formal Verify（项目级形式化验证设施）

测试只检查人想到的用例；形式化验证在给定边界内穷举全部状态交错或全部输入。本入口为业务仓库生成或维护项目级形式化验证 Skill（如 `<project-skills>/formal-verify-<area>/`），覆盖并发竞态、重试状态机、解析器、核心不变量或 unsafe 代码。

## 路由判断

先检查目标仓库是否已存在运行模型检查器、证明器或代码级验证器的项目级形式化验证 Skill：

- **尚无对应形式化验证 Skill，或用户要求新建** → 按需完整读取并执行 [新建流程](references/create.md)。
- **已有形式化验证 Skill，或代码变更后需检查模型是否漂移** → 按需完整读取并执行 [防漂移巡检流程](references/maintain.md)。

> 可视化提示：需要展示 TLA+ 状态图或最短反例路径时，由 Agent 直接基于验证器输出绘制简洁的 Mermaid 状态图即可；若项目重度使用大型 TLA+ / Lean 4 自动化证明树渲染，可按需独立安装上游 `pstack` 的 `statechart` 工具。
