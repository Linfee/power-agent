# Playbook：Runtime forensics（运行态活进程取证）

**你对诊断结论负责。向正在运行的活进程插桩取证，不靠读源码纸上谈兵。** 本 Playbook 只产出带出处的诊断结论，不直接动手修复。

1. **在匹配面上抓取真实运行信号**：针对现象采对应活证据——CPU 空转抓 CPU profile，内存泄漏抓 heap snapshot，UI 异常或卡顿抓浏览器/CDP trace。没有真实运行产物不算进入诊断。
2. **降维锁定「冒烟的枪」**：把大体积 profile 或快照交给新上下文子代理分析（遵循 [guard-the-context-window.md](../principles/guard-the-context-window.md)），主线程只回收关键发现：热路径函数、泄漏对象到 GC root 的引用链、或无输入却空转的循环。
3. **热验证机制**：通过运行态探针、调试器/CDP eval 或不重启热插桩低成本证实假设，确信因果链成立。
4. **精确映射回源码**：给出真正分配、调度或死循环的 `file:line` 与符号名。
5. 吞吐量检查点压缩为一行：`throughput checkpoint: n/a, read-only forensics`。

**交付**：抓到的信号与产物路径、降维后的关键发现、如何实证机制、精确源码位置。除非用户要求，不直接改业务代码；根因坐实后转交 [Bug fix](bug-fix.md) 或 [Perf issue](perf-issue.md)。
