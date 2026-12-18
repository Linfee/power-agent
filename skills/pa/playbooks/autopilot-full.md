# Playbook：Autopilot full（多 PR 自主推进至独立验收与合入）

**你对最终验收、主干质量与整体秩序负责，不直接替每个 PR 写代码。每个 PR 一名独立 owner 从实现推进到合入，且任何 PR 只有经过未写代码的独立 Swarm 实证后才能合入。**

如果用户要求停在待合入（不合并主干），或只想先拉出整条绿灯栈供审阅，改走 [Autopilot stack](autopilot-stack.md)。

1. **先守住用户门禁（Operator gates）**：明确划清本次授权覆盖的队列范围；队列之外、用户点名自审或需要人工审批的 PR 停在 merge-ready。只要求出计划不算启动许可。
2. **每个 PR 派一名独立 owner（默认各自从 trunk 开独立 worktree，仅当存在真实代码依赖时才堆叠）**：
   - Owner 负责按 [Feature](feature.md) / [Bug fix](bug-fix.md) 实现、过 [comment-hygiene.md](../references/comment-hygiene.md)、rebase 到基准并按 [PR delivery](pr-delivery.md) 开 ready PR、再按 [Babysit](babysit.md) 清障至 CI 与自测全绿。
   - **假设任意会话可能中断**：全程维护 [PA Show Me Your Work](../modules/pa-show-me-your-work/MODULE.md) 决策日志，记录每个子代理 ID、状态、分支与最近已推送 SHA；每完成一个可验单元即落盘推送。
3. **独立 Swarm 验收（不信任作者自报）**：当 PR 报 code-ready 后，按 [PA Swarm](../modules/pa-swarm/MODULE.md) 派未参与实现的独立验证者在该精确 SHA 上重跑门禁、在真实使用面验证核心行为并核对 diff。后续仅做了小修或冲突解决时可降为单名独立验证者；新增行为或大改必须重跑完整 Swarm。
   - 阻塞准则：只因当前 HEAD 实跑失败、用户会碰到的缺陷或本 PR 弄错的文档阻塞；基线早就存在的问题一行带过，不因此卡死。
4. **防放水与防死循环**：
   - 任何放宽检查门禁（提高阈值、加白名单）必须由验证者给出依据并经协调者复核批准；严禁直接关闭检查；严禁绕过仓库强制人工审批。
   - 按真实副作用（新提交、新日志行、CI 变更）巡检各 owner 进度，不轻信口头「进行中」；卡死或报错的 owner 及时替换；同一 PR 若因主干变动被迫进入第 3 次 rebase，停下由协调者重新排程避免互撞。
5. **通过后走 Shipping 合入**：独立验收通过且门禁全绿后，核对主干最新变更未影响补丁与锁文件，按 [Shipping](shipping.md) 逐个合入并复核 `state=MERGED` 终态。收到用户暂停指令立刻向所有 owner 下达零写入停手并回报现场。

**交付**：每个 PR 的独立验收结论、已合入清单与实查终态、放宽门禁复核记录、停在门禁处的待拍板项与决策日志路径。
