# OKF v0.3 Bundle 轻量参考

仅供明确采用 OKF / Knowledge Bundle 的项目使用；普通项目沿用自己的文档协议，不要把普通 docs 强行迁移成 Bundle。

## 核心规则（OKF v0.3）

1. **目录即 Bundle，路径即 ID**：Bundle 是普通 Markdown 目录树，文件相对路径去 `.md` 即 Concept ID。
2. **唯一必填字段是 `type`**：每个 Concept 顶部带合法 YAML 1.2 frontmatter 且声明非空 `type`（自由字符串，无全局枚举，如 `Architecture`、`Concept`、`Guide`、`Playbook`、`Decision`、`Reference`）。没有 `type` 的普通 Markdown（如 `README.md`、`AGENTS.md`）会被消费者自动忽略，可安全共存。
3. **链接即图谱**：概念间关系直接用标准 Markdown 链接和上下文文字表达，不额外造 typed edge schema。
4. **宽松容错与保留未知键**：消费者容忍未知 `type`、缺选填字段和断链；修改文档时原样保留自定义扩展字段（v0.3 推荐 `x-` 前缀）。
5. **可选导航与日志**：目录可用 `index.md` 做导航（根 `index.md` 可自描述 `okf_version: "0.3"`、`title`、`description`）；`log.md` 完全可选。

## 按需选填的元信息家族

只填真实、可核对的字段，不填虚构值：

| 家族 | 常用字段 | 用途与语义 |
|---|---|---|
| 描述 | `title`、`description`、`tags`、`scope`、`resource` | 摘要、检索分类、适用范围或关联资源 URI |
| 溯源 | `sources` | 支撑正文的代码路径、文档或外部来源 |
| 信任与鲜度 | `generated`、`verified`、`stale_after`、`verification` | 记录生成与核验时间；**v0.3 规则**：只有时间 `>=` 最后实质修改（`generated.at`）的 `verified` 记录才提升信任级别，改动正文后需重新核验 |
| 生命周期 | `status`、`superseded_by`、`supersedes` | `active` / `deprecated` / `superseded` 及替代关系 |

## 最小示例

```yaml
---
type: Architecture
scope:
  - architecture
sources:
  - src/service.ts
---
```

## Bundle 中的 ADR 约定

何时记录 ADR 由 `domain-modeling` 判断；在 Bundle 中，ADR 使用 `type: Decision`、`status`（`proposed` / `accepted` / `superseded`）和 `verification.strategy: historical`：

```yaml
---
type: Decision
status: accepted
verification:
  strategy: historical
---
```

被新决定取代时保留历史文件，旧 ADR 设 `status: superseded` 并以相对路径写 `superseded_by`，新 ADR 以 `supersedes` 反向指回（支持单条路径或非空列表）。沿用项目已有编号，不重新编号历史。
