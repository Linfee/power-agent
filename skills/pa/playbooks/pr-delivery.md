# Playbook：PR delivery（提交整理与 PR 交付）

**让评审者在一分钟内看懂改动、验证依据与合并风险。**

1. **在独立工作树整理可验证提交序列**：优先从主干开独立 git worktree 推进，不夹带无关改动、临时日志或任何密钥/凭证；按 [sequence-verifiable-units.md](../principles/sequence-verifiable-units.md) 整理为小而有序的提交，按具体文件暂存（禁用 `git add -A`），必要时 rebase 到最新基准并重跑验证。
2. **交付前过一遍注释与去 AI 味检查**：执行 [comment-hygiene.md](../references/comment-hygiene.md) 与 [unslop.md](../references/unslop.md)，确认无残留调试日志、无未经证明的补丁、无未说明的抑制标记，PR 正文无空话与模型腔。
3. **撰写精炼 PR 简报**：结合 `pr` 的视觉表达思路，标题用 `type(scope): subject`（关键改动点明真实符号），正文控制在 **40 行以内**，仅保留非空小节：
   - `## Why`：要解决什么目标或故障；
   - `## What changed`：核心结构/行为变化（必要时配极简调用树、伪代码或关键 diff）；
   - `## Scope`：本次包含与明确不包含的范围；
   - `## Tradeoffs`：仅写评审者一定会追问的被拒方案与取舍；
   - `## Blast Radius`：单向门/双向门、受影响调用方与回退代价；
   - `## Verification`：真实跑过的命令与关键结果（长日志、全量轮次表和截图放独立文件或评论并附链接）。
4. **开 Ready PR 与安全边界**：
   - 在明确的 PR 交付或 Autopilot 流程中，核对目标远端、分支与基准无误后（后续关联 PR 按 base 分支堆叠），推送个人功能分支并直接创建 **ready PR**（如 `gh pr create`，不默认挂 `--draft`，除非用户要求 draft 或仅本地整理）。**开出 PR 本身不等于启动 Babysit**。
   - 若用户明确只要本地提交/草稿，或无可用远端授权，则交付本地已验提交与 PR 正文草稿。**任何情况下禁止未经明确确认强推共享分支，或在本 Playbook 中直接合并主干。**

**交付**：分支与提交摘要、PR 链接（或本地正文草稿）与验证结果摘要。
