---
type: Playbook
scope:
  - development
---

# 开发指南

Power-Agent V2 是以 `pstack` 主 Mode + Playbooks + 渐进 Principles 为骨架、融合 Power-Agent 核心—外围品味与分级审查的 **43 项整包工程 Skill**，配目录级单真源同步脚本与 GPT 专属条件护栏。结构通过不等于真实宿主送达或模型遵循。

## 结构与约定

- `skills/<name>/SKILL.md` 为 43 个平铺入口（8 自动 / 35 手动）；内部 24 条精简 Principles、21 条 Playbooks、`worker.md` 与检查单收在 `skills/pa/` 目录内作为普通支持文件，不单建 Skill。
- 9 个内置模块（4 核心内核：`codebase-design`、`diagnosing-bugs`、`proof-oriented-development`、`code-review`；5 重武器：`arena`、`figure-it-out`、`show-me-your-work`、`pa-interrogate`、`pa-swarm`）以 `skills/pa/modules/<name>/MODULE.md` 及同目录 `references/`、`scripts/` 为唯一真源，由 `scripts/sync-pa-modules.py` 全量同步到对应独立手动 Skill，严禁直接手改同步目标。
- 手动入口须同时设置 frontmatter 的 `disable-model-invocation: true` 与 `agents/openai.yaml` 的 `policy.allow_implicit_invocation: false`；任何 Skill 正文不得直接依赖手动入口（帮助向导 `pa-help` 的完整路由表放在 `references/catalog.md` 按需读取）。
- `AGENTS.md` 为能力地图，`CLAUDE.md` 只转引入口；工具与参考路径相对实际安装位置解析，不假定业务 cwd 含 `skills/`。
- GPT 专属护栏唯一正文在 [`hooks/gpt-guard.md`](../hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs` 提供模型检测（`isGptModel`）与托管块操作，供 `pi-extension/index.mjs` 和 `hooks/inject.cjs` 复用。

## 选择检查

|改动|直接检查|
|---|---|
|全量本地聚合验证|`npm test`（串联下方全部静态校验、脚本与 hook 单测）|
|9 个单真源模块及其附带 `references/`、`scripts/`|`python3 scripts/sync-pa-modules.py --check`；修改同步器时跑 `python3 scripts/test-sync-pa-modules.py`|
|description|`python3 scripts/check-description-length.py`|
|名称、目录、调用方式、速查表或具名依赖|`bash scripts/check-invocation-consistency.sh`；修改检查器时跑 `bash scripts/test-check-invocation-consistency.sh`|
|入口、链接、锚点或明确脚本指针|`python3 scripts/check-skill-references.py`；修改检查器时跑 `python3 scripts/test-check-skill-references.py`|
|GPT 护栏正文、检测逻辑、hook 或 pi 扩展|`npm run test:hooks`（即 `node --test tests/*.test.cjs`）；涉及宿主行为改动时按兼容性指南实机隔离验证|
|决策日志脚本|`bash skills/pa/modules/show-me-your-work/scripts/test-log.sh` 与 `bash skills/show-me-your-work/scripts/test-log.sh`|
|Worktree 只读审计脚本|`bash skills/pa/scripts/test-worktree-audit.sh`|
|可选审查 package/workspace CLI|`bash skills/code-review/scripts/test-review-package.sh` 与 `bash skills/pa/modules/code-review/scripts/test-review-package.sh`|
|wizard 模板输入、确认与中断清理|`python3 skills/wizard/scripts/test-template.py`；`bash -n skills/wizard/scripts/template.sh`|
|plugin manifest|`claude plugin validate .`；`agy plugin validate .`（多宿主忽略项按官方文档过滤）|

`skills/` 中的本地链接必须相对安装位置解析并落在整包 `skills/` 内（可跨兄弟 Skill），不能依赖仓库根的 `docs/` 或仓库脚本；`MODULE.md` 内引用自身脚本优先使用相对 Markdown 链接（如 `[log.sh](scripts/log.sh)`），保证在模块源目录与同步目标目录双向一致解析。

## 文档与 Bundle 协议

本仓库自身 `docs/` 采用 OKF v0.3 Bundle（见 [`okf-bundle.md`](../skills/dev-docs/references/okf-bundle.md)）：Concept 有非空 `type`，ADR 为 `type: Decision` 并保留 `supersedes` / `superseded_by` 历史链，普通业务项目不强制采用 Bundle。重大分工与机制变更同步现行文档、README 与 `docs/log.md`。
