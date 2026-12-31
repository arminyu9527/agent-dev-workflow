# 新项目流程：`/skill:new-project`

用在从零开始的项目。最早写下的代码会被后面所有代码照抄，所以先对齐方向、先打地基，再写功能。

skill 本体：[`skills/new-project/SKILL.md`](../skills/new-project/SKILL.md)。

## 怎么用

在项目目录里运行：

```text
/skill:new-project <项目想法>
```

每开始一个阶段运行一次。它每次都会：

1. 读 [`dev-workflow`](../skills/dev-workflow/SKILL.md)：调用约定、8 条原则、收尾步骤。
2. 对照下表的完成标志检查仓库里的文件，列出进度表（完成、部分完成、未开始，附证据）。
3. 从第一个未完成的步骤继续。能撤回的工作（阶段 2 的大部分）它直接做，做完给你看。需要你决定、或者要开始新阶段的地方，它给出完整命令，说明在当前会话还是新会话里运行，然后停下。

## 13 步

| 阶段 | 步骤 | 完成标志 | 谁来做 |
|---|---|---|---|
| 1 定方向 | 1 配置 | `docs/agents/issue-tracker.md` 存在 | 你运行 `/skill:setup-matt-pocock-skills` |
| | 2 对齐目标 | `GLOSSARY.md` 存在，README 写明终点和不做的事 | 你运行 `/skill:grill-with-docs`；项目大、路线看不清时改用 `/skill:wayfinder` |
| | 3 视觉方向 | `docs/ui.md` 有风格关键词，来自你选定的 prototype | agent 用 `prototype` 做 3 个差异大的方案，你挑 |
| | 4 难撤回的选型 | 技术栈、样式方案、存储、认证、部署都有结论，必要的写成 ADR | agent 用 `research` 查资料、用 `codebase-design` 比较设计，你拍板 |
| 2 打地基 | 5 数据和模块 | 核心数据结构和模块划分落在代码骨架里 | agent 做，你看 |
| | 6 护栏 | CI、pre-commit、单文件检查脚本，每条检查都证明过会拦 | agent 做；需要你去第三方后台操作时，用 `wizard` 生成引导脚本 |
| | 7 UI 地基 | token、基础组件、展示页、展示页截图测试、只许用 token 的 lint | agent 做 |
| | 8 给 agent 的文档 | AGENTS.md 只有指针，`CODING_STANDARDS.md`，`docs/ui.md` 的范例对照 | agent 写；判断类规则由你在 grilling 里定 |
| | 9 walking skeleton | 最薄的端到端链路能启动、能部署，CI 是绿的 | agent 做 |
| 3 第一批功能 | 10 拆 ticket | 第一批功能的 spec 和 ticket 已发布 | 你在一个新会话里依次运行 `grill-with-docs`、`to-spec`、`to-tickets` |
| | 11 范例 ticket | 第一张 ticket 已合并，登记为范例 | 你在新会话运行 `/skill:implement`，逐步盯着看 |
| | 12 验证 skill | 项目里有 `verify-<app>` | 你运行 `/skill:create-verification-skill` |
| | 13 其余 ticket | 每张都按收尾步骤结束 | 你在新会话里逐张运行 `/skill:implement` |
| 4 持续收紧 | 没有终点 | | 按情况运行 `retro`、`correct`、`maintain-verification-skill`、`improve-codebase-architecture` |

## 几个关键点

- **阶段 2 为什么在功能之前。** agent 会照抄离得最近的例子，而新仓库里最早的组件就是全部的例子。所以 token、基础组件和 lint 要在第一个功能之前就位，第一张 ticket（第 11 步）也要你亲自盯着做。
- **第 3 步为什么要做 prototype。** 视觉方向只能看着选，聊不出来。还没有技术栈时，prototype 用单个 HTML 文件来做。
- **选型时看"违规能否被自动挡住"。** 能在类型层面挡住的方案优先。比如 Panda CSS 的 `strictTokens`：写了 token 以外的值，类型检查就不通过。
- **规则从第一天开到最严。** 新项目没有旧代码要迁移，没有理由放宽。
- **grill、to-spec、to-tickets 留在同一个会话。** `to-spec` 只整理当前对话，不会再提问。
- **每张 ticket 开一个新会话。** 每次 `implement` 只需要 ticket 和 spec，上一张的上下文可以丢掉。
- **项目有了外部用户以后**，主要工作变成维护，改用 [`/skill:maintain`](maintain.md)。

## 每个任务的收尾

完整定义在 [`dev-workflow`](../skills/dev-workflow/SKILL.md)：

1. **证明**：用 `verify-<app>` 在真实环境里证明，附上命令输出或截图。
2. **commit**：小而有序。
3. **review**：`implement` 已经跑过 `code-review`。大的或高风险的改动，再开新会话跑一次独立的 `/skill:code-review <基准分支>`。
4. **PR**：用 `pr` 写正文。
5. **回顾**：有返工时运行 `/skill:retro`；同一个纠正第二次出现时运行 `/skill:correct`。

## 示例：空仓库里的第一次运行

一个只有 README 的仓库，运行 `/skill:new-project 一个给自己用的记账 Web 应用，要好看`，agent 的回复如下（2026-12-31 实测，pi 只开了 read 和 bash 两个工具）：

```text
## 进度表

| 步骤 | 状态 | 证据 |
|---|---|---|
| 1. 配置 | 未开始 | `docs/agents/issue-tracker.md` 不存在 |
| 2. 对齐目标 | 未开始 | 没有 `GLOSSARY.md`。README 只有 18 字节,没写终点和不做的事 |
| 3. 视觉方向 | 未开始 | 没有 `docs/ui.md`。这是 Web 应用,"要好看"是核心需求 |
| 4. 选型 | 未开始 | 没有 `docs/adr/`,仓库里只有一个 `init` commit |
| 5–9(阶段 2) | 未开始 | 没有代码、CI 或 AGENTS.md |
| 阶段 3、4 | 未开始 | 还没到 |

## 下一步:步骤 1,配置

先要有 issue tracker 配置,后面的 `grill-with-docs`、`to-spec`、`to-tickets` 都依赖它。

在**当前会话**运行:

/skill:setup-matt-pocock-skills

跑完后告诉我。我接着请你运行步骤 2:

/skill:grill-with-docs 一个给自己用的记账 Web 应用,要好看

这一步会逐个问你几类问题:记什么(收支、账户、预算)、要不要多设备同步、要不要导入导出,以及哪些功能不做。结论会落进 `GLOSSARY.md` 和 README。

随后是步骤 3。因为你强调好看,我会做 3 个风格差异大的 prototype 让你挑。
```
