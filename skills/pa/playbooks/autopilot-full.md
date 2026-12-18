# Playbook：Autopilot full（多 PR 自主推进至独立验收与合入）

**你对最终验收、主干质量与整体秩序负责，不直接替每个 PR 写代码。每个 PR 一名独立 owner 从实现推进到合入，且任何 PR 只有经过未写代码的独立 Swarm 实证后才能合入。**

如果用户要求停在待合入（不合并主干），或只想先拉出整条绿灯栈供审阅，改走 [Autopilot stack](autopilot-stack.md)。

1. **先守住用户门禁（Operator gates）**：明确划清本次授权覆盖的队列范围；队列之外、用户点名自审或需要人工审批的 PR 停在 merge-ready。只要求出计划不算启动许可。
2. **每个 PR 派一名独立 owner（默认各自从 trunk 开独立 worktree 并行，仅在 `autopilot-stack` 存在真实依赖时才堆叠）**：
   - **分阶段报备（`code-ready` → `merge-ready`）**：尽早开 PR 让 CI 与扫描并行跑；在提交前先过 [unslop.md](../references/unslop.md) 与 [comment-hygiene.md](../references/comment-hygiene.md) 再 rebase 到当前主干，跑完触及路径检查后汇报 `code-ready` head（随后自证、CI 与 [Babysit](babysit.md) 全绿后汇报 `merge-ready`）。**修补轮保持在当前基准上修复**，除非主干冲突、破坏 CI 或改了同一批文件，避免每次小修都 rebase 重启 CI。
   - **假设任意会话可能中断**：全程维护 [Show Me Your Work](../modules/show-me-your-work/MODULE.md) 决策日志，记录每个子代理 ID、状态、分支、预期超时阈值（`stuck-after`）与最近已推送 SHA；每完成一个可验单元即落盘推送。仅对自己的分支使用 `--force-with-lease=<branch>:<last-pushed-sha>`（锚定日志中最近已推送或接手时的 SHA）；**一旦发现远端存在非自己产生的推送，立刻停手并向协调者（Root）汇报**，绝不覆盖他人提交。
3. **独立 Swarm 验收（不信任作者自报）**：当 PR 报 `code-ready` 后，按 [PA Swarm](../modules/pa-swarm/MODULE.md) 派未参与实现的独立验证者在该精确 SHA 上重跑门禁、在真实使用面验证核心行为并核对 diff。后续仅做 rebase、解冲突或小修时降为单名独立验证者，纯措辞改动可豁免；新增行为、重设或大改必须重跑完整 Swarm。**缺少真实使用面（Live）验证或未核查 `merge-ready` 收据前，验收不算 clean**。
   - 阻塞准则：只因当前 HEAD 实跑失败、用户会碰到的缺陷或本 PR 弄错的文档阻塞；基线早就存在的问题一行带过，不因此卡死。
4. **合入前主干影响 4 分支决策树（绿 CI 绝不单独授权合并）**：独立验收通过后、实际合入前，先 fetch 最新主干并判断影响：
   - 存在冲突、主干与 PR 改了同一业务文件、或主干改变了触发检查的规则 → rebase 到最新主干、等新 head CI 全绿再合；
   - 双方仅同时改了**锁文件（lockfile）** → 在合并结果上跑 frozen install 且 PR 改动的包解析版本与当前 head 一致则免 rebase 直接合；安装失败则 rebase 修复；
   - 主干改了 PR 的调用方或被调用依赖/版本 → 在合并结果上重跑本 PR 检查，通过则合；
   - 以上皆否 → 按 [Shipping](shipping.md) 合入并核实 `state=MERGED` 终态。若主干变动迫使同一 PR 超过 merge prep 进入第 3 次 rebase，暂停交协调者重新排程避免互撞。
5. **Root 层定期巡检、防放水与立即停手**：
   - 任何放宽检查门禁（提高阈值、加白名单）必须由验证者给出依据并经协调者复核会签；**被禁用或 soft-fail 的检查必须移除**（绝不留假门禁）；严禁绕过托管平台强制人工审批。
   - 长跑期间按周期巡检直到无委派任务残留：每轮巡检从主干重读本 Playbook 防压缩漂移；按真实副作用（新提交、新日志行、CI 变更）探活到最底层子代理，**区分 drift（记录漏报，让 owner 补记）与 stall（报错、无法起轮或超过 `stuck-after` 无新副作用，直接替换）**，等待人类/协调者回复不算卡死；本轮有面向用户的变化才做播报，无变化保持静默。
   - 收到用户暂停指令立刻向所有 owner 下达零写入停手，回报当前状态。

**交付**：每个 PR 的状态与独立验收结论、已合入清单与实查终态、会签放宽记录、待用户拍板的门禁项、挂起后续项与决策日志路径。
