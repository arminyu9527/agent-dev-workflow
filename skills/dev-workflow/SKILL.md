---
name: dev-workflow
description: new-project 和 maintain 共用的约定、原则和收尾步骤。由这两个 skill 读取，一般不需要单独运行。
license: MIT
disable-model-invocation: true
---

# 开发流程共用约定

`new-project` 和 `maintain` 共用本文件：怎么调用别的 skill、共用原则、每个任务怎么收尾。本文件里的相对路径都以本 skill 所在的目录为起点；几个 skill 装在同一个目录下，互为同级。

## 调用别的 skill

- **调用 skill `X`**：用 Skill 工具加载 X；没有 Skill 工具的 harness（比如 pi）就读 X 的 SKILL.md 并照做。只用于这些 model-invoked 的 skill：`grilling`、`domain-modeling`、`codebase-design`、`prototype`、`research`、`wizard`、`tdd`、`diagnosing-bugs`、`code-review`、`pr`、`writing-for-agents`。
- **请用户运行 `/skill:X`**：X 只能由人触发，而且它标志着一个新阶段的开始。说明为什么现在运行它、建议在当前会话还是新会话里运行，给出完整命令，然后停下等用户。用于 `setup-matt-pocock-skills`、`grill-with-docs`、`wayfinder`、`to-spec`、`to-tickets`、`implement`、`triage`、`retro`、`improve-codebase-architecture`、`create-verification-skill`、`maintain-verification-skill`、`correct`。
- **工具型 skill**：`how`、`why`、`blast-radius`、`benchmark-checklist` 也只能手动触发，但它们是阶段内部的工具。需要时直接读同级目录里的 `../<name>/SKILL.md` 并照做。
- **新会话**：pi 没有子 agent。需要干净上下文的步骤（独立 review、换一家模型要第二意见），请用户开新会话来做。

## 原则

1. **决策归人，执行归 agent。** 需求、范围、风格和难撤回的选择交给用户；能撤回的执行直接做，做完给用户看。部署、删数据、force-push 共享分支、对外发消息之前停下，等用户确认。
2. **能用实验回答的问题，用 prototype 回答。** 只有偏好和产品取舍才问用户。
3. **先有检查手段，再改。** bug 先有能变红的复现命令，重构先钉住现有行为，性能先有基线，UI 先有截图基线。
4. **在真实产物上证明完成。** 跑起来看、截图、读真实的值。"没得出结论"和"测错了地方"都算未通过。
5. **小步。** 每一步以一次检查结束，再开始下一步。commit 顺序本身就是证据：失败的测试在修复之前，删除在重塑之前。
6. **同一个纠正出现第二次，就把它变成结构。** 强度从高到低：架构、类型、报错写明修法的 lint、测试、文档。机械规则进自动检查；判断类规则进 `CODING_STANDARDS.md`，给 reviewer 读。
7. **一个阶段一个上下文。** 阶段内保持在同一个会话里；需要干净的上下文时开新会话。`to-spec` 只整理当前对话，所以它要和前面的 grilling 在同一个会话里运行。
8. **给 agent 的文档少而准。** AGENTS.md 只放指针；GLOSSARY.md 只放领域术语；ADR 只记同时满足三个条件的决定：难撤回、出人意料、有真实的取舍。

## 每个任务的收尾

1. **证明。** 用项目里的 `verify-<app>` skill 在真实环境里证明；还没有它时，用端到端测试或把应用跑起来截图。回复里附上证据：命令和输出、截图路径。
2. **commit。** 小而有序。
3. **review。** 没经过 `implement` 的改动，调用 skill `code-review`。大的或高风险的改动，再请用户开新会话运行 `/skill:code-review <基准分支>`，得到一份独立的 review。
4. **PR。** 调用 skill `pr`。
5. **回顾。** 这次有返工、被纠正或走了弯路时，请用户在当前会话运行 `/skill:retro`；同一个纠正已经是第二次出现，改为请用户运行 `/skill:correct <这类错误>`。
