# 功能地图示例（Feature Map Example）

供 [Create](create.md) 初始化项目级 `verify-<app>/features/` 时对照。只写用户路径、稳定句柄、前置条件、字面命令与可观察证据，不写内部实现细节。

## 1. `features/README.md` 索引模板

```markdown
# <App> verification map

## Baseline preconditions
- 启动在 `http://127.0.0.1:4173`，使用隔离数据目录 `APP_DATA_DIR=/tmp/app-verify-$RUN_ID`。
- 预置种子数据（如 `Quarterly plan`），先跑 `<harness> doctor` 确认 URL、数据目录与构建版本。
- 严禁驱动非本次验证启动的已有实例。

## Driving & proof conventions
- 优先 ARIA 角色与可访问名称，不依赖 CSS 选择器或坐标；变更类操作须用第二次只读视图验证持久化。
- UI 证据包含 ARIA 快照与含应用标识的截图；CLI 证据包含命令、stdout/stderr 与退出码。
- Cleanup 后必须保留所有证据产物；无法触达的入口如实记录命令与未满足前提，不换路径充数。

## Features
- [Create a note](./create-note.md) — 浏览器与 CLI 创建、取消草稿、持久化复查与清理。
```

## 2. 单个功能文件示例（`features/create-note.md`）

严格保持 4 个 H2 小节及顺序：

```markdown
# Create a note

允许用户从浏览器或 CLI 创建带标题的笔记、取消未完成草稿，并在重新打开列表中确认持久化。

## Sub-features
- `create-open`：从工具栏或快捷键打开空白编辑器。
- `create-save`：保存标题与正文并持久化。
- `create-cancel`：放弃未保存草稿不写入列表。
- `create-cli`：通过 CLI 创建同结构笔记。

## How to get to it (user POV)
- 点击浏览器工具栏 `New note` 按钮。
- 焦点不在输入框时按 `n`。
- 终端执行 `notes create --title <title> --body <body>`。

## Driving it with control-notes
Preconditions:
- `control-notes doctor` 通过，且列表中不存在标题为 `Release checklist` 的笔记。

- **Open & save**：执行 `control-notes browser click --role button --name "New note"` → 填入 `Title`/`Body` → 点击 `Save note`；观察到 `Note saved` 状态与标题 `Release checklist`。
- **Confirm persistence**：返回 `All notes` 重新打开 `Release checklist`，确认标题与正文均存在。
- **Cancel draft**：新建填入 `Discard me` 后点 `Cancel`，确认 `All notes` 中无该条目。
- **CLI & proof**：执行 `control-notes cli -- notes create --title "CLI note" --body "Created from terminal" --format json`（退出码 `0`），对列表保存 ARIA 快照与截图到 `artifacts/create-note/`。

## Gotchas
- 焦点在文本框时按 `n` 只会输入字符，不会打开新编辑器。
- 标题保存时会自动 trim，断言渲染标题而非原始输入值。
- 仅看到 `Note saved` 提示不算持久化证明，必须回到列表重开验证。
```
