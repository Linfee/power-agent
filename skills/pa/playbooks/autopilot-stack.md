# Playbook：Autopilot stack（多 PR 自主推进至全绿待合入，不合并）

**执行 [Autopilot full](autopilot-full.md) 除最终合入之外的全部纪律：每个 PR 独立 owner 推进、独立 Swarm 实证验通，全部停在 merge-ready 交由人类审阅与合并。**

1. **划清队列与依赖形态**：无代码依赖的 PR 各自从 trunk 开独立 worktree 并行推进；存在真实代码依赖的 PR 按依赖顺序堆叠（stacked PRs），保持每个 PR 单一目标、小步可审。
2. **按 Autopilot full 推进实现、开 PR 与清障**：每个 PR 派独立 owner 按 [Feature](feature.md) / [Bug fix](bug-fix.md) 实现、过 [comment-hygiene.md](../references/comment-hygiene.md)、按 [PR delivery](pr-delivery.md) 开 ready PR 并按 [Babysit](babysit.md) 清障至 CI 与自测全绿，全程维护 [PA Show Me Your Work](../modules/pa-show-me-your-work/MODULE.md) 决策日志。
3. **独立 Swarm 实证验收**：每个 PR 报 code-ready 后，按 [PA Swarm](../modules/pa-swarm/MODULE.md) 派非作者独立验证者在精确 SHA 上实跑门禁与真实使用面验证；同等遵守防放水与防死循环规则（第 3 次被主干逼迫 rebase 时由协调者重排）。
4. **停在 merge-ready，不执行合并**：全部 PR 独立验通且 CI 全绿后停手，不调用 [Shipping](shipping.md) 合入；若后续用户确认合并整条栈，再转交 [Shipping](shipping.md) 按 `git patch-id` 核验后自底向上合入。

**交付**：按合并顺序列出每个 PR 链接、精确已验 SHA、独立 Swarm 验收结论、CI 状态、仍需人类决策的门禁项与决策日志路径。
