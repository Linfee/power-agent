# Playbook：Bug fix（科学排障与实证修复）

**你对根因与复现负责。每一行合入的代码都必须能追溯到运行证据。**

「说不定有帮助」的兜底代码不是修复，只是未经检验的假设，不得合入。**一旦证据推翻假设，立刻撤回该假设引入的所有修改。**

1. **在匹配面上亲自复现与锁定根因**：按 [Diagnosing Bugs](../modules/diagnosing-bugs/MODULE.md) 建立紧的、会变红的反馈环（单测、本地 HTTP/CLI、无头浏览器、固定 fixture 或最小 harness），列出 3–5 个竞争假设，必要时用 `why` 查回归历史，用区分性探针逐个排除直到唯一根因存活。只有目标环境确不可达时才说明具体缺口请求协助。
   - **前提熔断**：基于同一前提的 2 次修复未过同一检查时，停手并按 [attack-the-premise.md](../principles/attack-the-premise.md) 写下共同前提直接证伪。
2. **规划并实施最小治本修复**：永久修复落在首次偏离或不变量归属处。跨函数或模块边界时按 [Codebase Design](../modules/codebase-design/MODULE.md) 定形状；需要委派子代理实施时带上 [worker.md](../worker.md) 与明确改动边界，且只交付证据支撑的最小变更。
3. **在原复现面上验证并补回归保护**：重跑原复现确认由红变绿；按 [Proof-Oriented Development](../modules/proof-oriented-development/MODULE.md) 补齐保留真实调用链的回归测试（成本合理时让失败复现测试先于修复）。换面验证或「测不出」标为未通过，不可充数。
4. **按风险分级审查**：
   - Tier 1（外围局部修复）：快速自核对或单名独立 reviewer 核对；
   - Tier 2（核心层、并发、安全或数据一致性）：走 [Code Review](../modules/code-review/MODULE.md) 双独立审查 + review–fix 循环；争议高或怕漏边界时叠加 [PA Interrogate](../modules/pa-interrogate/MODULE.md)。
5. **整理交付**：按 [sequence-verifiable-units.md](../principles/sequence-verifiable-units.md) 让复现测试与修复结构清晰，审查前过一遍 [comment-hygiene.md](../references/comment-hygiene.md)；需要交付 PR 时走 [PR delivery](pr-delivery.md)。

**交付**：坏在哪里、根因机制、具体修复、原样复现从失败到通过的验证输出（UI 缺陷附前后截图）、审查档位与未验证面。
