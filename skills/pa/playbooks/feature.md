# Playbook：Feature（功能设计与实现）

**你对设计、边界与验收负责。先定数据形状，按风险匹配审查力度。**

1. **摸清受影响子系统**：追踪调用链、既有模块、状态所有权与历史约束，明确**本次交付什么、不做什么、复用哪些现有实现**。
2. **先定数据形状与模块边界**：按 [Codebase Design](../modules/codebase-design/MODULE.md) 勾勒核心类型、状态所有权、签名与边界，先画两套本质不同的形状再选最优；优先减法与复用，不向核心层渗入外围特例。
3. **写吞吐量检查点（Throughput Checkpoint）**：单文件小改动可一行说明 `n/a: <原因>`；涉及多文件或多模块时显式核对四项（并在跨阶段边界时重写检查点）：
   - **前置阻塞项（Blocking first steps）**：哪些公共契约或基础设施必须先落稳再扇出？
   - **独立工作流（Independent workstreams）**：哪些不相交文件或层可并行？
   - **共享可变状态（Shared mutable state）**：按 [separate-before-serializing-shared-state.md](../principles/separate-before-serializing-shared-state.md) 优先拆分所有权消除共享写，仅在保护真实不变量时串行。
   - **最小安全拆分（Smallest safe decomposition）**：若单人串行最省成本，直接说明原因。
   - **扇出拓扑**：代码强耦合的单一功能/迁移交给**单一 owner** 内嵌此检查点（阻塞阶段落地后再由该 owner 内部扇出）；父级直接扇出仅用于产出独立产物的工作（审计、跨子系统调查、竞速实验）。
4. **按风险选择实现方式**：
   - 常规明确切片：直接实施或委派新上下文子代理（带 [worker.md](../worker.md)、具体文件路径、已定数据形状与验收标准），行为变更按 [Proof-Oriented Development](../modules/proof-oriented-development/MODULE.md) 走 Red/Green 纵向切片。**禁止返回「standing by / 正在等待嵌套子代理」这类空等回复**；修改上游派生文件前先回查源文件防漂移。
   - 触及核心层、高返工成本且存在多种本质不同实现形状：启用 [Arena](../modules/arena/MODULE.md) 做多候选竞争与嫁接（外围低风险 Tier 1 改动不强制 Arena）。
   - 共享底层能力改进时，同步迁移所有受影响调用方并逐一验证。
5. **在匹配的真实面上验证**：跑齐行为测试与真实使用面验证（UI 看并附真实渲染截图、CLI 跑真实命令、服务跑真实请求）；「未确定」或换面验证不算通过。
6. **审查与收口**：先过 [comment-hygiene.md](../references/comment-hygiene.md)，再按 Tier 0/1/2 执行审查（外围小功能 Tier 1；核心层/公共契约/安全并发走 [Code Review](../modules/code-review/MODULE.md) Tier 2 双独立审查 + review–fix 循环；设计有实质争议时叠加 [PA Interrogate](../modules/pa-interrogate/MODULE.md)）。
7. **整理提交与交付**：按 [sequence-verifiable-units.md](../principles/sequence-verifiable-units.md) 整理为小步可验证的提交序列；需要开 PR 时走 [PR delivery](pr-delivery.md)。

**交付**：实现了什么、关键数据结构与取舍、吞吐量检查点（如适用）、真实运行与视觉证据、审查结论与未验证面。
