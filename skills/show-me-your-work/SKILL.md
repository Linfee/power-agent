---
name: show-me-your-work
description: 为长程或无人值守任务维护 append-only TSV 决策日志，并在交付前对照运行记录核验与独立复核。
disable-model-invocation: true
---

# Show Me Your Work（长程任务可审计决策日志）

为长程、多阶段或无人值守任务维护一份唯一权威的 append-only 决策账本（TSV），确保评审者或用户离开后再回来时，能按证据指针逐行复核整次过程。

## 日志格式与写入脚本

使用单个 TSV 文件，**每条关键决策一行，每个单元格保持单行，证据列只放指针不写长段落**。6 列依次为：

`ts`（ISO8601 UTC） · `phase`（阶段或工作流） · `decision`（一句话动作或选择） · `why`（大白话理由，不堆术语标签） · `evidence`（可定位指针：`commit SHA`、PR 号、`file:line`、产物/截图/日志路径） · `result`（结果或谓词状态：`tests green`、`reverted`、`pixel-diff 0`、`INCONCLUSIVE`、`open`）

优先使用本模块同目录下的 [log.sh](scripts/log.sh)（字段格式见 [TSV 模板](references/decision-log-template.tsv)）追加记录（首次自动写表头、自动加 UTC 时间戳、把制表符/换行折成空格，并对去除前导空白后以 `=`、`+`、`-`、`@` 开头的单元格加前导单引号防止表格软件公式注入）。**不要假定宿主已导出路径环境变量**——将下面 `<module-dir>` 替换为当前打开的 `MODULE.md`（经 `/pa` 触发时位于 `skills/pa/modules/show-me-your-work`）或 `SKILL.md`（独立调用时位于 `skills/show-me-your-work`）所在实际目录：

```bash
"<module-dir>/scripts/log.sh" <logfile> <phase> <decision> <why> <evidence> <result>
```

## 记什么、放哪里

- **只记决策点与检查点，不记流水账**：方向分叉、完成一个单元及其验证结果、方案转向或撤回及触发原因、暴露出的阻塞、修复门禁；循环迭代每轮记一行。正文用直白大白话写具体动作，去掉 AI 套话与抽象黑话。
- **默认本地工作产物，不入库**：放在工作目录 `decisions.tsv` 或 `.audit/<task-slug>.tsv`（保持 gitignored）；仅当改动重大、评审者需要完整轨迹才能信任结果时，按需随 PR 提交或附在 PR 评论中。
- **严格 Append-only**：发现先前决策错了或某行记录不实，**绝不修改或删除旧行**，而是追加一行新记录明确覆盖（supersede）旧判断。
- **跨会话接续与多 run 交错写入标记**：一次连续会话视为一个 run；接续、替换代理或新对话开启新 run。当本 run 往已有日志首次追加、或隔轮返回写入前检查末尾行发现**其间被其他 run 插入过 `phase=start` 行**时，必须先写一行 `phase=start`，注明此前非本 run 写入行的时间范围并在 `evidence` 里写明本 run 标识（如代理 ID）；`phase=start` 仅用于分段标记。

## 交付前两步核验

### 1. 对照真实记录自审日志
交付前若当前宿主可访问**当前工作区/仓库**的本会话原始运行记录（transcript；**严禁跨项目目录 glob 扫描无关工作区的私有聊天记录**），通读属于本 run 的各段 stretch（从本 run 的每条 `start` 行或首行起到下一个其他 run 的 `start` 行之间）并核对：
- 每一行是否都对应实际发生过的动作或决策；
- 每个 `evidence` 指针是否真实存在且证明了该行宣称的结论；
- 是否有改变过走向的分叉、撤回或失败尝试漏记——漏记则追加补录，错记则追加 supersede 行，不改写历史。超出本 run stretch 的旧行不负责全量审计，但若本 run 工作证明某旧行有误，同样追加 supersede 行。若当前宿主无权读取原始 transcript，如实注明并改为逐项核对 `git log` 与磁盘产物。

### 2. 独立复核决策轨迹
交付前派 1 名**未参与执行的新上下文只读审查者**（宿主支持跨模型时优先异构厂商模型，否则用独立新上下文并注明），**将决策日志与本 run 的 transcript（宿主可读时）一并交其审读**，专门排查：
- 证据薄弱或缺失的决策；
- 日志宣称通过但 transcript 中实际跳过或缺乏实证的验证步骤；
- 事后看风险高、过度提前或掩盖症状的选择；
- 人工粗略扫一眼容易漏掉的盲点。

## 交付要求

凡产出了决策日志的交付回复，末尾附加 **Attention** 小节：首行标明复核方式（`reviewed by <模型或独立只读上下文>`），随后逐条列出需人类重点关注的行号与风险点；确实无风险项则明确写 `No flags`。
