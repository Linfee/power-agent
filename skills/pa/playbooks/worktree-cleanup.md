# Playbook：Worktree cleanup（安全审计与废弃工作树清理）

**这是少数会直接删除本地工作状态的 Playbook，没有代码审查兜底，下面的每道核查门禁就是审查本身。**

1. **先抓空间快照并跑只读审计脚本**：记录 `df -h /`，运行 [worktree-audit.sh](../scripts/worktree-audit.sh)（格式：`<pa-dir>/scripts/worktree-audit.sh [-b origin/<pr-base-branch>] [-t <workspace-transcripts-dir>] [repo-path]`）。
   - **非默认合入分支必须传 `-b origin/<branch>`**：不传 `-b` 时默认按 `origin/HEAD` 判 `MERGED`，若项目 PR 实际合入其他分支会出现误判；
   - **严禁手猜 worktree 目录名**：始终从 `git worktree list --porcelain` 枚举真源（否则会漏掉隐藏或工具托管目录）；
   - **Squash-merge 的 PR 不是 git 祖先**：`git merge-base --is-ancestor` 对 squash-merge 返回否，**须以 `PR` 列（`#N/merged`）作为真实合并信号**，而非仅看 `MERGED`。
2. **分桶只是建议，活跃/置顶会话集优先于 `safe`**：向用户或当前宿主侧栏确认仍置顶或进行中的会话集合，逐项交叉核对。审计脚本可能把用户仍置顶会话对应的 worktree 标为 `safe`，**置顶与活跃集合永远覆盖 `safe` 分桶**。
3. **删除前实证核查活跃占用**：对所有 `verify-recent-chat` 行以及任何存疑条目，派只读子代理读取当前工作区对应的 transcript（守住主上下文，严禁跨项目目录扫描）确认其是否仍在进行以及关联了哪些兄弟 worktree（Arena、PA Interrogate、PA Swarm 等并行任务常在后台使用兄弟 worktree 且不会出现在主侧栏）。拿不准时宁可保留。
4. **不可逆损失必须停手确认**：
   - `wip:N`（存在 N 处已跟踪未提交修改）：展示 `git diff --stat` 与文件列表，**停手等用户决定**（清掉干净 worktree 还能从分支找回，未提交改动删了就没了）；
   - `scratch:N`（未跟踪临时文件）：列出文件名确认无价值后再删；
   - **已合并、工作树干净且确认无人占用**的 worktree 可直接推进清理。
5. **安全清理已确认集合**：逐路径执行 `git worktree remove --force <path>`（若目录因被忽略构建产物残留则清理后再 `git worktree prune`），保留本地分支引用直到确认无需回溯；清理后重跑 `git worktree list` 与 `df -h /` 验证回收空间。
6. **可选缓存回收（按需且先确认）**：仅当磁盘仍紧张且用户要求时，再盘点构建/模拟器/包管理器缓存（如 `DerivedData`、`xcrun simctl`、`pnpm`/`uv`/`brew` 缓存），只清用户明确允许清除的项。

**交付**：清理前后 `df -h /` 回收空间、已删除的 worktree 列表，以及每个被保留 worktree 的一行理由（被哪个会话占用或存在未提交改动）。
