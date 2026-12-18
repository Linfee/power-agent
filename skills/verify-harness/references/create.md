# 新建项目级验证 Skill（Create）

产出面向**冷启动新 Agent** 的 `<project-skills>/verify-<app>/SKILL.md` 与 `features/` 地图，不留任何占位符。

## 1. 先查仓库，只把观察不到的留给用户

从源码查清五件事：
- **Surface（用户面）**：Web UI、CLI/TUI、桌面端、API 服务、移动端还是库？选主面并记录其余面。
- **Run（本地启动）**：优先复用仓库已有开发命令（`package.json`、Makefile、README），记清端口、环境变量、种子数据与认证。
- **Drive（程序化驱动）**：优先复用现有 harness（Playwright/Cypress、expect/PTY、curl、调试端口），再选通用方案（浏览器/CDP、tmux/PTY、HTTP）。
- **Observe（证据采集）**：截图、终端记录、响应体、日志、退出码、数据库状态。
- **Isolate（并行隔离）**：能否多实例并跑（端口、数据目录、profile）？不能就明说，拒绝并发驱动胜过污染用户现场。

若当前检出本身无法构建或启动，先修通（或准确回报阻塞），不在坏基线上写错误配方。若因无关缺失静态目录或示例配置阻塞启动，可创建并明确标为验证脚手架，清理时移除。

## 2. 生成 `verify-<app>/SKILL.md`

包含合法 YAML frontmatter（`name: verify-<app>` 与指明应用、用户面和触发条件的 `description`）及六节：

- **Launch**：从空数据目录到达「真正可用态」（含迁移、种子数据与就绪信号，不只是端口打开）的精确命令与停止方式；短命 CLI/TUI 写清构建一次 + 每次在独立 PTY/tmux 会话驱动。
- **Doctor**：一条只读健康检查（进程存活、构建版本正确、端口归属正确、鉴权有效）；任何异常先跑 Doctor。
- **Drive**：基于本仓库真实选择器/命令的配方（优先 ARIA、data 属性、稳定路由/命令，不用坐标和 Tab 序）。
- **Evidence**：写清证据存放路径与标准——走真实用户路径（不调内部 setter 或测试后门）、捕获动作与终态及副作用（落盘、入库等）；若依赖 dry-run 必须实测确认它真正跳过了哪些外部动作。
- **Cleanup**：只清本次启动的实例与临时状态，**绝不按进程名盲杀**；清理后**证据文件必须完好留存在指定路径**。
- **Helpers**：随附脚本必须可执行，且正文写出精确调用命令。

## 3. 初始化功能地图（`features/`）

创建 `features/README.md` 索引与首批 3–5 个核心用户功能文件（从路由、命令、菜单或文档提炼，结构示例见 [feature-map-example.md](feature-map-example.md)）。每个文件严格使用四节：`Sub-features`、`How to get to it (user POV)`、`Driving it with <harness>`、`Gotchas`。若种子数据缺少必要前置条件，行程必须如实失败并记入 `Gotchas`，绝不降低行程标准凑通过。

## 4. 交付前必须端到端实跑一次

亲自按刚生成的 Skill 完整跑一遍：`Launch → Doctor → 驱动至少 1 个已映射功能 → 捕获证据 → Cleanup → 核实证据仍在指定路径`。失败就修复并跑清理（不留孤儿进程和悬空端口）后再重跑；**从未实跑过的验证 Skill 只是草稿，不算交付**。若在替代环境（如容器代替裸机）验通，逐项列出未覆盖的环境差异。
