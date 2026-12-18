# Playbook：Hillclimb（单一指标持续循环冲刺）

**你对指标口径与实验纯度负责。监督并审查每次尝试，严格执行「单变量改动 → 实测 → 保留或彻底撤回」。**

核心铁律：**绝不叠加未验证的改动，绝不靠读源码宣称提速**（见 [prove-it-works.md](../principles/prove-it-works.md)）。一次性性能修复走 [Perf issue](perf-issue.md)，持续多轮冲刺才走本 Playbook。

1. **锚定真实负载与停止条件**：摸清目标架构与决定指标的真实负载维度（数据规模、历史长度、状态、并发），挑出能复现用户痛点的用例（复现不出先修复现，别空转）。定死唯一指标、优化方向与**可检验停止谓词**（目标 + 最小尝试下限，例如「较基线提升 ≥ 50% 且至少完成 8 轮实验」，避免撞大运提前收手）。
2. **搭建并冻结测量 Harness**：按 [build-the-lever.md](../principles/build-the-lever.md) 与 [explain-the-number.md](../principles/explain-the-number.md) 写出一条可重复运行的测量命令，先用不同难度负载验证它具备区分度，再逐项过 [性能测量核验单](../references/benchmark-checklist.md)（务必输出错误数与实际工作量计数），用足够轮次的中位数消除噪声。**冻结 Harness**，记录基线数字并确保功能回归门禁全绿。
3. **开启决策日志**：按 [Show Me Your Work](../modules/show-me-your-work/MODULE.md) 建一份本地不入库的 `decisions.tsv`，每轮实验用 `log.sh` 追加一行并严格映射到 6 列 schema（`phase=hillclimb`、`decision=假设与改动摘要`、`why=具体瓶颈机制依据`、`evidence=基线→改后指标、回归结果与提交/产物指针`、`result=kept 或 reverted`），每轮开跑前先回读日志避免原地打转。
4. **提出有机制依据的假设**：每条假设必须指出具体瓶颈机制（「把 X 移出首屏启动路径」而非「随便加个缓存」），性能类假设参考 [Perf issue](perf-issue.md) 的 7 条心法顺序排优先级（借用排序，不借用其单次停止规则）。
5. **循环迭代（每轮一个假设）**：
   - 将紧范围修改交给新上下文子代理（带 [worker.md](../worker.md)），主上下文负责审 diff 与把关；多个互不冲突的假设可按 [separate-before-serializing-shared-state.md](../principles/separate-before-serializing-shared-state.md) 在独立工作树并行。
   - 用冻结的 Harness 实测前后对比，并跑功能回归门禁。
   - 仅当指标变化**明显超过波动噪声且回归全绿**时保留，否则整轮改动**全部撤回**（「也许有帮助」一律不留）。
   - 每保留一轮就按落地顺序堆叠落一个按文件暂存的干净小提交（见 [sequence-verifiable-units.md](../principles/sequence-verifiable-units.md)），无论保留还是撤回都记日志一行。
6. **突破第一个平台期与无人值守边界**：连续多轮被拒时，切换假设类别、组合接近成功的思路、重新做 profile 或尝试结构级改造。若以无人值守模式持续冲刺，**只借用 [Autonomous run](autonomous-run.md) 的迭代唤醒机制，绝不借用其停止规则**（本 Playbook 允许按边际性价比停止）。**正确性与简洁度高于数字**：破坏行为的提速必须撤回；保持数字不变的简化按 [laziness-protocol.md](../principles/laziness-protocol.md) 值得保留。
7. **达标收口**：满足停止谓词，或剩余方案性价比明显不值复杂度时停止；绝不放宽谓词凑达标，也不放着廉价高潜假设不试就提前退出。需要交付 PR 时按 [PR delivery](pr-delivery.md) 整理保留提交。

**交付**：目标指标与停止条件、基线 → 终态数值与变化百分比、总轮次（保留 vs 撤回）、每项保留改动一句话摘要、决策日志路径、若继续冲刺的下一条最佳思路。
