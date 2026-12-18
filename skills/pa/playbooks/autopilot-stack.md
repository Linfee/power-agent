# Playbook：Autopilot stack（多 PR 自主推进至全绿待合入，不合并）

**执行 [Autopilot full](autopilot-full.md) 除最终合入之外的全部纪律：每个 PR 独立 owner 推进、独立 Swarm 实证验通，全部停在 merge-ready 交由人类审阅与合并。**

1. **划清队列与依赖形态（仅存在真实代码依赖时才堆叠）**：无代码依赖的 PR 各自从 trunk 开独立 worktree 并行推进；存在真实代码依赖的 PR 按依赖顺序堆叠（stacked PRs，base 指向父 PR 分支），保持每个 PR 单一目标、小步可审。
2. **按 Autopilot full 推进实现、开 PR、清障与级联 restack**：每个 PR 派独立 owner 按 [Feature](feature.md) / [Bug fix](bug-fix.md) 实现、过 [unslop.md](../references/unslop.md) 与 [comment-hygiene.md](../references/comment-hygiene.md)、按 [PR delivery](pr-delivery.md) 开 ready PR 并按 [Babysit](babysit.md) 清障至 CI 与自测全绿，全程维护 [Show Me Your Work](../modules/show-me-your-work/MODULE.md) 决策日志。栈根 rebase 到主干，上层 PR rebase 到父 PR 分支；下层 PR 产生新 head 时级联 restack 上层 PR，若 restack 未改变上层 PR 的 `git patch-id` 则其验收结论延续。
3. **独立 Swarm 实证验收**：每个 PR 报 `code-ready` 后，按 [PA Swarm](../modules/pa-swarm/MODULE.md) 派非作者独立验证者在精确 SHA 上实跑门禁与真实使用面验证；同等遵守防放水、Root 巡检与第 3 次 rebase 停手重排规则；**每轮巡检都必须显式重申本文件的「禁止合入」红线**。
4. **停在 merge-ready 并冻结推送**：全部 PR 独立验通且 CI 全绿后停手交回人类，不调用 [Shipping](shipping.md) 合入；**交接后未经用户明确指令，任何 owner 不得再向分支推送**。若后续用户确认合并整条栈，再转交 [Shipping](shipping.md) 按 `git patch-id` 核验后自底向上合入。

**交付**：按合并顺序列出每个 PR 链接、精确已验 SHA、独立 Swarm 验收结论、CI 状态、仍需人类决策的门禁项与决策日志路径。
