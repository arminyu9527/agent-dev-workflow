---
name: new-project
description: 新项目的 agent 开发流程。每开始一个阶段就运行一次：它先判断项目进度，再给出下一步。
argument-hint: "项目想法或当前问题（可空）"
license: MIT
disable-model-invocation: true
---

# 新项目

新项目最大的风险是方向错、地基歪：最早写下的代码会被后面所有代码照抄。所以按顺序走四个阶段：定方向、打地基、第一批功能、持续收紧。

先读 [dev-workflow](../dev-workflow/SKILL.md)，里面有调用别的 skill 的约定、共用原则和每个任务的收尾步骤。

## 第一步：判断进度

用户会在不同会话里反复运行本 skill，所以每次都从仓库的实际状态出发：逐条检查下面各步的"完成标志"，列一张进度表（步骤、状态、证据），然后从第一个未完成的步骤继续。

完成标准：每一步都标为完成、部分完成或未开始，并附证据（文件路径、命令输出）。

## 阶段 1：定方向

1. **配置。** 完成标志：`docs/agents/issue-tracker.md` 存在。否则请用户运行 `/skill:setup-matt-pocock-skills`。
2. **对齐目标。** 完成标志：`GLOSSARY.md` 存在，README 写明了项目的终点和不做的事。否则请用户运行 `/skill:grill-with-docs <项目想法>`；grilling 结束后，把终点和不做的事写进 README。项目大到一个会话装不下、路线还看不清时，改为请用户运行 `/skill:wayfinder <项目想法>`。
3. **视觉方向**（有 UI 的项目）。完成标志：`docs/ui.md` 里有一个风格关键词，并注明它来自用户选定的 prototype。否则调用 skill `prototype`：做 3 个结构和风格差异都大的方案，填上接近真实的内容，让用户挑；还没有技术栈时，用单个 HTML 文件（依赖从 CDN 引入）来做。挑定后，用一个现成的风格名（如 neo-brutalism、Swiss style）命名它，写进 `docs/ui.md`。
4. **难撤回的选型。** 完成标志：技术栈、样式方案、数据存储、认证、部署各有结论；满足 ADR 三个条件的写进 `docs/adr/`。需要查官方文档、比较方案时，调用 skill `research`。把"违规能否被自动挡住"当成选型标准，能在类型层面挡住的优先（例如 Panda CSS 的 `strictTokens`）。没有先例的架构决定，调用 skill `codebase-design`，按它的 Design It Twice 做 2 到 3 个设计再比较。

## 阶段 2：打地基

这个阶段只做地基。这些都是可撤回的执行：直接做，每步做完给用户看结果。

5. **核心数据和模块。** 先给核心数据结构命名，再划分模块：模块少而深，接口就是测试面（调用 skill `codebase-design`）。完成标志：数据结构和模块划分落在代码骨架里，用户看过。
6. **护栏。** 完成标志：CI 跑 lint、类型检查和测试；pre-commit 跑同样的快速检查；`package.json`（或等价位置）里有一个秒级的单文件检查脚本，AGENTS.md 用一行指向它；每条检查都在一次故意的违规上失败过，证明它真的会拦。规则从第一天就开到最严。需要用户在第三方后台手动操作（创建 token、配置 CI secret，包括后面部署要用的）时，调用 skill `wizard` 生成引导脚本。
7. **UI 地基**（有 UI 的项目）。完成标志：颜色、间距、圆角、阴影、字号都是固定档位的 token，取值来自用户选定的 prototype；有基础组件；有一个只在开发环境可见的展示页，列出每个组件在每种状态、亮暗两套主题下的样子；展示页有截图测试，作为第一批基线；lint 禁止 token 以外的值和内联样式，报错写明该改用什么。
8. **给 agent 的文档。** 完成标志：AGENTS.md 只有几行指针（指向 `docs/ui.md` 和检查脚本）；`CODING_STANDARDS.md` 放判断类规则；`docs/ui.md` 有风格关键词和"做什么照哪个文件写"的范例对照。判断类规则由用户决定：调用 skill `grilling`，一轮轮问清楚。动笔之前调用 skill `writing-for-agents`。
9. **walking skeleton。** 完成标志：一条最薄的端到端链路能启动、能部署，CI 是绿的。

## 阶段 3：第一批功能

10. **拆 ticket。** 完成标志：第一批功能的 spec 和 ticket 已发布到 issue tracker。否则请用户开一个新会话，依次运行 `/skill:grill-with-docs <第一批功能>`、`/skill:to-spec`、`/skill:to-tickets`，三步留在同一个会话里。
11. **范例 ticket。** 第一张 ticket 会被后面所有代码照抄。请用户在新会话运行 `/skill:implement <ticket>`，并提醒用户这一张要逐步盯着看。完成标志：它已合并，并登记进 `docs/ui.md` 的范例对照。
12. **验证 skill。** 完成标志：项目里有 `verify-<app>` skill。否则请用户运行 `/skill:create-verification-skill`。
13. **其余 ticket。** 每张都请用户在新会话运行 `/skill:implement <ticket>`，按 dev-workflow 的"每个任务的收尾"结束。

## 阶段 4：持续收紧

这个阶段没有终点。每次运行时检查：

- 最近有返工或重复的纠正：请用户运行 `/skill:retro` 或 `/skill:correct`。
- 加了或改了用户能看到的功能：请用户运行 `/skill:maintain-verification-skill`。
- 距上次架构检查已经过了好几个功能：请用户运行 `/skill:improve-codebase-architecture`。
- 新需求：请用户运行 `/skill:grill-with-docs <需求>`。需要好几个会话才做得完的，接着在同一会话运行 `/skill:to-spec` 和 `/skill:to-tickets`；UI 拿不准时调用 skill `prototype`；然后请用户运行 `/skill:implement`。

项目有了外部用户、主要工作变成维护之后，改用 `/skill:maintain`。

## 回复

进度表；下一步做什么、为什么；如果下一步要用户运行命令，给出完整命令，并说明在当前会话还是新会话里运行。
