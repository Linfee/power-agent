# Playbook：Trace forensics（离线追踪产物取证）

**你对基于既有产物的诊断负责。** 不同于对活进程插桩的 [Runtime forensics](runtime-forensics.md)，本 Playbook 面对的是**已经采集好的固定数据集**（`.cpuprofile`、`.heapsnapshot`、`.json.gz`、macOS `spindump` 等），只读分析不重跑程序。

1. **识别格式并隔离解析大文件**：超大 trace 或堆快照交由新上下文子代理处理（遵循 [guard-the-context-window.md](../principles/guard-the-context-window.md)），主线程只保留精炼结果，绝不把数百 MB 原始文件倒进主上下文。
2. **先转成可查询结构再读**：优先写小脚本把原始 trace / heap snapshot 灌进 SQLite（每条 sample、栈帧或节点一行），用 SQL 聚合查询替代肉眼翻原始 JSON。
3. **收窄到根因热点**：
   - CPU trace：查自耗时与总耗时最高的栈帧并回溯调用链；
   - Heap snapshot：沿泄漏对象追到 GC root 的保留链（retainer chain）；
   - Spindump：定位卡在 on-CPU 或阻塞的线程及其等待原因。
4. **还原源码符号**：用产物携带的符号表/sourcemap 映射回 `file:line` 与符号名；没有符号映射的栈帧不构成完整诊断——要么补齐还原，要么明说产物缺符号。
5. **区分证实与最强假设**：有改动前后配对产物时做对比 diff 确认；只有单份产物时，诚实标为「该产物支持的最强假设」而非已坐实根因。
6. 吞吐量检查点压缩为一行：`throughput checkpoint: n/a, read-only forensics`。根因明确后交由 [Bug fix](bug-fix.md) 或 [Perf issue](perf-issue.md) 实施。

**交付**：产物格式与路径、降维发现、源码映射位置，以及是否有配对产物证实。
