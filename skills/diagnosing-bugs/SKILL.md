---
name: diagnosing-bugs
description: 调查原因未明的故障、偶发失败、性能退化或意外行为；根因已明确时直接修复。
---

# Diagnosing Bugs

先让症状可观察，再用能区分候选解释的证据锁定根因，不靠静态猜补丁。

## 1. 先建“紧的、会变红的”反馈环

没有可重复变红的信号，读再多代码都容易猜偏。先明确症状、期望行为、环境与触发条件，再按成本从低到高建立反馈环：

1. 失败测试 → 2. 对本地开发服务发 HTTP/curl → 3. 固定 fixture 的 CLI → 4. Headless browser → 5. 重放脱敏 trace → 6. 最小 harness → 7. property / fuzz / stress loop → 8. 版本或配置二分差分 → 9. 人工执行最小操作并返回脱敏观察（可按需复制 [HITL 模板](scripts/hitl-loop.template.sh)）。

把反馈环当工具打磨：跑得快、精确断言用户看到的症状、固定随机种子与时间。偶发问题先提升复现率，再追根因。

- **反馈环成立标准**：实际跑出一条在故障上变红、断言真实症状的命令；本地不可复现时，用已授权的脱敏 trace 或同口径成功/失败对照重放比较。单条日志或静态可疑点不算反馈环。
- 建不起来时说明已尝试的边界和最小缺口，不宣称已定位根因。详见 [building-feedback-loops.md](references/building-feedback-loops.md)。
- 命令行与输出中的凭证、token、cookie 与个人数据一律脱敏；认证信息只通过环境变量传入。

## 2. 竞争假设与区分性探针

- 区分“观察到的事实”与“候选解释”。围绕主要怀疑列出 3–5 个按证据和验证成本排序的可证伪假设，避免锚定第一个合理猜想（问题简单到只有一个解释时直说即可）。
- 为候选写出预测：**若 X 导致症状，则改变或观察 Y 时应出现 Z**，选择能让候选预测分叉的探针（debugger、定向观测、对照实验或二分）。
- 串联触发条件、第一处偏离、传播路径与最终症状；只有预测被实测证实且排除主要替代解释，才称为根因。细节见 [root-cause-tracing.md](references/root-cause-tracing.md)。
- 临时日志/探针打上可搜索标记并脱敏，调查结束前清理干净并停掉临时进程。

## 3. 修复与回归证明

- 永久修复落在产生偏离或拥有不变量的位置；若先做事故止损缓解，与根因修复分别验证并说明。
- 用 `proof-oriented-development` 补齐保留真实调用链、并发与组件交互的回归保护；原失败场景可安全重跑时优先复跑。
- 专题参考：性能与偶发问题需同口径分布证据，读 [performance-and-flakiness.md](references/performance-and-flakiness.md)；异步等待读 [condition-based-waiting.md](references/condition-based-waiting.md)；多层防线边界读 [defense-in-depth.md](references/defense-in-depth.md)。
- 汇报观察支持或排除了什么、实际改动与验证，以及尚未证实的假设。
