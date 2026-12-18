---
name: setup-power-agent
description: 按项目现状最小补齐 Agent 入口、issue tracker 配置与领域知识指针。
disable-model-invocation: true
---

# 配置项目 Agent 入口

只补影响当前 Agent 工作的真实缺口，不套模板预建空目录。缺少配置不阻塞普通实现与审查。

## 1. 盘点项目现状

动手前先查实四件事：
- **加载链与入口**：宿主实际加载哪些 `AGENTS.md` / `CLAUDE.md`？哪份是权威正文、哪份只是转引？（如 `CLAUDE.md` 转引 `AGENTS.md`，只改后者。）
- **构建、验证与 tracker**：构建、测试、检查命令在哪？是否已有项目级端到端验证脚本或本地验证 Skill（若无，记为缺口供用户后续建立）？是否已有 tracker 配置或本地任务目录？Git remote 指向哪家服务，是否为 fork？
- **领域与文档协议**：现有 glossary、`CONTEXT.md`、ADR 与文档索引在哪？是否采用 Knowledge Bundle？保留既有位置与名称，不强迫迁移。
- **真实消费者**：哪些已安装入口真正需要 tracker、分诊角色或领域指针？

把现状与缺口简明列出；只有无法从仓库确定的选择（如远端目标仓库或 tracker 后端）才问用户。

## 2. 最小入口指针

优先更新已有权威入口的相关小节，不覆盖用户原有编辑。只写实际存在且需要的短指针，不复制定义、决定或任务进度：

```markdown
## Agent 工作资料
- Issue tracker：<后端与目标>；约定见 <实际路径>。
- 分诊角色：处理外来请求时查阅 <实际路径>。
- 领域资料：涉及 <适用领域> 时读取 <术语与 ADR 路径>。
```

链接须相对入口文件可达；项目采用 Knowledge Bundle 时，生成的 `docs/agents/*.md` 按 `dev-docs` 补充合法 frontmatter（如非空 `type`），具体语义判断由 `domain-modeling` 负责，领域缺口参考 [领域指针](references/domain-docs.md)。

## 3. 配置 Tracker 与可选角色（按需）

仅在需要持久任务图或用户明确要求时写入项目配置（沿用已有路径，无约定则写 `docs/agents/issue-tracker.md`）。按实际后端选用本 Skill 安装目录内唯一对应 seed，把占位符替换为核实后的真实值：

- [GitHub](references/issue-tracker-github.md)
- [GitLab](references/issue-tracker-gitlab.md)
- [本地文件](references/issue-tracker-local.md)

仅在需要时按需生成 [triage 标签角色](references/triage-labels.md)（`docs/agents/triage-labels.md`）或 [领域资料指针](references/domain-seed.md)（`docs/agents/domain.md`）。其他服务（如 Jira / Linear）按项目实际工作流如实记录，不硬套模板。

写入配置时核实：
1. 具体目标仓库（fork 区分 upstream 与个人仓库）、查询方式与唯一的关系真源（原生父子/阻塞边或固定正文位置二选一）。
2. 本机 CLI 版本与帮助，确保写下的命令真实可执行；无法验证远端 CLI 时注明未核实。
3. 沿用现有角色与标签映射，不盲建远端标签；远端写入、初始化 Git/remote 或修改敏感配置须另行授权。

## 4. 核对完成

核对入口加载链、相对链接与 Bundle 元数据全部可达合规，汇报实际改动、已运行检查与无法核实的环境项。
