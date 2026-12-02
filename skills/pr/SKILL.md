---
name: pr
description: 根据实际 diff 与验证证据草拟、创建或更新 pull request，讲清变更、证据与合并风险。
metadata:
  credits:
    skill: show-me
    author: Dex Horthy
    organisation: Humanlayer
    url: "https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md"
---

# Pull Request

基于目标分支与真实 diff 写一份评审者一眼能懂的 PR 说明，使用项目领域语言。默认按 **Summary / Evidence / Merge Danger** 组织，不为凑结构填无关内容。

## Summary：选最省力的视图

简明交代目的与关键变化，紧贴对应视图展示调用、状态或所有权（只选最合适的一种或两种，不堆砌）：

- **算法或规则**用伪代码：

  ```text
  on(save)
    if content unchanged: return cached result
    write content
    invalidate cache
  ```

- **执行顺序 / UI 结构 / 文件归属**：用调用树（`submitForm → createSession → persistPrompt → launchAgent`）、组件树（`<SessionPage> → <SessionToolbar> → <RunSkillButton>`）或浅文件树。
- **跨组件交互**用时序步骤，顺序必须来自真实改动。
- **现有结构变化**用贴题的 diff：

  ```diff
   on(save)
  -  write content
  +  if content unchanged: return cached result
  +  write content
  +  invalidate cache
  ```

## Evidence：只放真实观察

列出实际跑过的命令、关键输出或视觉对照，并说明条件与限制：

- **逻辑变更**：给出命令与核心输出；有前后失败/通过对照时直接列出（复用已有失败，不为凑格式改坏代码）；无前态时直接放当前验证输出。
- **视觉变更**：附上真实运行的前后截图及页面/视口/状态，不用设计稿替代运行画面。
- 如实写出未运行或无法验证的范围，不虚报测试或 CI 结果。

## Merge Danger：回退难度与影响面

- **Two-way door vs One-way door**：明确是否容易回退；涉及数据删除、不可逆 schema 迁移或外部协议破坏时标明恢复路径。
- **Blast radius**：影响哪些用户、下游消费者、数据或环境，触发条件是什么。提醒代码回滚不会自动撤销已写入的数据。

## 草稿与发布

本地草稿直接交付；push、创建或更新 PR 须有明确授权。动作前核对远端、分支、实际提交与工作树，防止带入无关改动或密钥。署名见 [CREDITS.md](CREDITS.md)。
