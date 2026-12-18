# Playbook：Perf issue（性能瓶颈定位与单次优化）

**你对测量故事负责。每一次优化必须绑定真实测量，禁止只靠读源码猜性能。**

若目标是针对单一指标做多轮持续冲刺，直接转 [Hillclimb](hillclimb.md)。

1. **建立并校验基线**：在匹配用户投诉的真实工作负载与环境下抓取基线 trace / benchmark，并逐项用 [性能测量核验单](../references/benchmark-checklist.md) 核验基线（定位当前瓶颈、确认调优口径、核对错误数与工作是否真执行）。
2. **按 7 条性能心法从廉价到昂贵排序假设**：先基于实测 trace 提出具体机制假设，按以下顺序尝试，**前一条已达标就停手**：
   1. **别做它（Don't do it）**：停掉无人消费的冗余计算，胜过把它变快。
   2. **做过别重做（Do it, but don't do it again）**：合理缓存、记忆化或复用结果。
   3. **少做一点（Do it less）**：缩小扫描范围、剪枝、索引、批量合并。
   4. **晚点再做（Do it later）**：懒加载、移出启动/首屏关键路径。
   5. **没人看时再做（Do it when they're not looking）**：预热、后台异步、空闲期处理。
   6. **并发去做（Do it concurrently）**：按 [separate-before-serializing-shared-state.md](../principles/separate-before-serializing-shared-state.md) 隔离状态后并行。
   7. **做得更便宜（Do it cheaper）**：换数据结构、算法、序列化或底层实现。
3. **小步实施并逐次实测**：跨模块边界先按 [Codebase Design](../modules/codebase-design/MODULE.md) 定清形状；按 [sequence-verifiable-units.md](../principles/sequence-verifiable-units.md) 每次只落一个假设，改完立刻抓同口径后态数据并跑功能回归测试，不叠加未测改动。
4. **同口径对比与防假赢**：交替运行基线与候选，核验 [性能测量核验单](../references/benchmark-checklist.md) 全部 7 问；未跑通或无法解释瓶颈的结果一律标为 `INCONCLUSIVE`，不宣称提速。
5. **审查与交付**：按风险档位走 [Code Review](../modules/code-review/MODULE.md)（重点看正确性、内存/连接泄漏与复杂度收益），把核心前后指标与证据路径写入交付说明或 [PR delivery](pr-delivery.md)。

**交付**：结论、基线 → 改后数值与变化幅度、每侧轮次与区间、当前瓶颈、行为回归结果与测量产物路径。
