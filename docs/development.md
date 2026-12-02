---
type: Playbook
scope:
  - development
---

# 开发指南

Power-Agent 是以 Matt 轻量方法为主干的 23 项整包工程 Skill，配可选确定性脚本与 GPT 专属条件护栏。结构通过不等于真实宿主送达或模型遵循。

## 结构与约定

- `skills/<name>/SKILL.md` 为 23 个平铺入口（12 自动 / 11 手动），`references/` 放按需参考，`scripts/` 放确定性脚本。
- 手动入口须同时设置 frontmatter 的 `disable-model-invocation: true` 与 `agents/openai.yaml` 的 `policy.allow_implicit_invocation: false`；自动能力具名依赖只能指向自动入口。
- `AGENTS.md` 为能力地图，`CLAUDE.md` 只转引入口；工具与参考路径相对实际安装位置解析，不假定业务 cwd 含 `skills/`。
- 通用工程品味维护在 [`skills/codebase-design/SKILL.md`](../skills/codebase-design/SKILL.md)，不再生成或同步 `rules/` 常驻文件。
- GPT 专属护栏唯一正文在 [`hooks/gpt-guard.md`](../hooks/gpt-guard.md)，由 `hooks/gpt-guard.cjs` 提供模型检测（`isGptModel`）与托管块操作，供 `pi-extension/index.mjs` 和 `hooks/inject.cjs`（Claude Code / Codex / Cursor / Factory）复用。

## 选择检查

|改动|直接检查|
|---|---|
|description|`python3 scripts/check-description-length.py`|
|名称、目录、调用方式、速查表或具名依赖|`bash scripts/check-invocation-consistency.sh`；修改检查器时跑 `bash scripts/test-check-invocation-consistency.sh`|
|入口、链接、锚点或明确脚本指针|`python3 scripts/check-skill-references.py`；修改检查器时跑 `python3 scripts/test-check-skill-references.py`|
|GPT 护栏正文、检测逻辑、hook 或 pi 扩展|`node --test tests/*.test.cjs`；涉及宿主行为改动时按兼容性指南实机隔离验证|
|可选审查 package/workspace CLI|`bash skills/implement/scripts/test-review-package.sh`|
|wizard 模板输入、确认与中断清理|`python3 skills/wizard/scripts/test-template.py`；`bash -n skills/wizard/scripts/template.sh`|
|plugin manifest|`claude plugin validate . --strict`；`agy plugin validate .`（多宿主忽略项按官方文档过滤）|

`skills/` 中的本地链接必须相对安装位置解析并落在整包 `skills/` 内（可跨兄弟 Skill），不能依赖仓库根的 `docs/` 或仓库脚本；裸 `scripts/...` 指针只从所属 Skill 查找。

## 文档与 Bundle 协议

本仓库自身 `docs/` 采用 OKF v0.3 Bundle（见 [`okf-bundle.md`](../skills/dev-docs/references/okf-bundle.md)）：Concept 有非空 `type`，ADR 为 `type: Decision` 并保留 `supersedes` / `superseded_by` 历史链，普通业务项目不强制采用 Bundle。重大分工与机制变更同步现行文档、README 与 `docs/log.md`。
