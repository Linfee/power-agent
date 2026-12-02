---
name: wizard
description: 为确需人工参与的配置、凭据获取或迁移步骤生成安全交互脚本；Agent 已获授权可自行完成的步骤不推给人。
---

# Wizard

把必须由人手动操作、输入密钥或现场确认的步骤拆成清晰可执行的交互向导。生成脚本不等于执行它，也不自动授权脚本里的外部写入。

## 1. 盘点范围与核实路径

- 从 README、示例配置、部署文件或 CI workflow 盘点需要哪些变量和手动步骤，**不要读取已有真实密钥当默认值**。
- 为每个输入明确：从哪里拿、是否秘密、用途、写入哪里（或仅打印不落盘）。
- 操作路径、控制台菜单名与公开 URL 须基于当前官方文档或实际界面核实；无法确认的界面步骤直接标出缺口请人核对，不靠猜编造按钮和链接。

## 2. 基于安全模板生成

从本 Skill 安装目录复制 [scripts/template.sh](scripts/template.sh) 到已授权目标路径，保留模板库，在 `STAGES` 区域编写 `run_wizard` 并设置准确的 `TOTAL_STAGES`。

可用 helper：`banner`、`stage`、`say`、`show_url`（仅打印公开 URL）、`confirm`（仅 `y/yes` 为确认，EOF/其余均拒绝）、`ask`、`ask_secret`、`write_env`、`finish`。

- `ask` / `ask_secret` 变量名须以 `WIZARD_VALUE_` 加大写字母、数字或下划线命名。
- 最小示例（实际交付时替换为已核实的真实 URL 与步骤）：

```bash
TOTAL_STAGES=1
run_wizard() {
  banner "获取项目标识"
  stage "查找标识"
  show_url "https://example.com/"
  say "在项目设置页复制项目标识。"
  ask WIZARD_VALUE_PROJECT_ID "项目标识："
  say "已接收标识（未写入文件）。"
  finish
}
```

- 脚本应说明允许跳过的步骤、以及中途取消/失败/EOF 时哪些动作已发生、如何安全重试；不要把 `finish` 输出等同于远端配置已生效。

## 3. 秘密与写入安全

- 密钥仅通过 `ask_secret` 在终端关闭回显后读取（取消、中断与退出时自动恢复终端），绝不回显、不写日志、不进命令行参数或进度文件。
- `write_env FILE KEY VALUE` 仅支持简单单行 dotenv 值，写入前逐项确认路径与键名并以 `0600` 原子替换；仅在明确获准写该文件时生成调用。解析已有配置绝不用 `eval` 或 `source`。
- 写入真实 `.env`、远端 CI secret 或执行不可逆迁移须在具体目标处显式确认。

## 4. 验证与交付

交付前用 `bash -n` 和无敏感数据的沙盒测试检查语法、拒绝、EOF 与中断退出；说明运行方式、需人完成的操作、沙盒未覆盖的真实服务步骤及脚本保留/清理方式。
