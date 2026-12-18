# Playbook：Refactoring（保持行为契约的结构重构）

**你对外部契约负责。结构改变，外部行为绝对不变。**

若重构途中暴露出真实 bug 或缺失功能，将其剥离——先在锚定的行为契约下完成结构整理，再单开修复或功能变更。跨多子系统的大规模重写转交 [PA Figure It Out](../modules/pa-figure-it-out/MODULE.md)。

1. **先钉死行为契约（Pin）**：重构前先摸清现有行为，若缺乏行为测试，先补 characterization test、快照或等价性校验脚本。类型检查和 lint 通过不是行为锚定。
2. **先定目标形状与减法路径**：按 [Codebase Design](../modules/codebase-design/MODULE.md) 与 [redesign-from-first-principles.md](../principles/redesign-from-first-principles.md) 确认重构确实能消除重复分支、隐藏状态或非法状态；如果现有代码虽平淡但清晰局部，不要为了「好看」强行重构。先删死代码、折叠单调用方透传层、清理冗余校验与孤儿引用，再用最小改动抵达目标形状；缺乏收益的顺手清理一律撤回。
3. **小步保绿迁移与彻底切换**：每一步保持行为锚定全绿；涉及内部 API 重塑时按 [migrate-callers-then-delete-legacy-apis.md](../principles/migrate-callers-then-delete-legacy-apis.md) 在同波次迁完所有调用方并删旧接口，不留兼容垫片与双轨路径；重命名后逐项抽查字符串、配置与文档引用。机械大批量替换可带 [worker.md](../worker.md) 委派子代理执行。
4. **证明行为等价与阅读负担下降**：在真实产物上验证无回归（较大重构跑旧新输出 diff 或真实路径冒烟测试）；按 [minimize-reader-load.md](../principles/minimize-reader-load.md) 复核改动后的调用链与认知税——如果整体阅读负担没有下降，直接撤回重构。
5. **审查与收口**：按 Tier 1/2 走 [Code Review](../modules/code-review/MODULE.md) 并过 [comment-hygiene.md](../references/comment-hygiene.md)，提交按「先减法 → 再重塑 → 收尾清理」分步保持每步可绿；需要 PR 时走 [PR delivery](pr-delivery.md)。

**交付**：改变了什么结构、用什么锚定了行为、等价性证据、阅读负担变化、留用了什么与撤回了什么。
