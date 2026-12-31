---
name: maintain
description: 维护已有项目的 agent 开发流程：先做接手盘点，再按任务类型（bug、小需求、重构、高风险改动、性能、外部 issue、大迁移、改 UI）走对应步骤。
argument-hint: "要做的任务（可空：只做盘点）"
license: MIT
disable-model-invocation: true
---

# 维护旧项目

旧项目最大的风险是改坏看不见的东西。所以先拿到证据，再小步改，每一步都验证。

先读 [dev-workflow](../dev-workflow/SKILL.md)，里面有调用别的 skill 的约定、共用原则和每个任务的收尾步骤。

## 第一步：接手盘点

每次运行都快速过一遍下表。

| 检查项 | 完成标志 | 缺了怎么办 |
|---|---|---|
| skill 配置 | `docs/agents/issue-tracker.md` 存在 | 请用户运行 `/skill:setup-matt-pocock-skills` |
| 护栏 | CI 或 pre-commit 会跑 lint、类型检查和测试 | 补上它，作为第一个任务 |
| 验证 skill | 项目里有 `verify-<app>` skill | 请用户运行 `/skill:create-verification-skill` |
| 反复出现的错误 | AGENTS.md 或 `CODING_STANDARDS.md` 里有"规则 → 由什么强制"的对照表 | 请用户运行 `/skill:correct`（不带参数，它会从提交历史里找） |
| 给 agent 的文档 | AGENTS.md 只有指针，判断类规则在 `CODING_STANDARDS.md` | 列出该移走的内容，给用户看 |
| 领域术语 | `GLOSSARY.md` 存在 | 请用户运行 `/skill:grill-with-docs 帮我整理这个仓库的领域术语` |

完成标准：每一项都标为"有"或"缺"，并附证据（文件路径、命令输出）。缺的项给出建议的补齐顺序，和手头任务相关的排在前面；用户可以跳过，先做手头的任务。

## 第二步：给任务分类

用户没给任务：盘点完就停。给了任务：判断它属于哪一类，读对应的文件照做。

| 任务 | 读 |
|---|---|
| bug、报错、行为不对 | [BUG.md](BUG.md) |
| 小需求、小改动 | [CHANGE.md](CHANGE.md) |
| 重构：结构变、行为不变 | [REFACTOR.md](REFACTOR.md) |
| 高风险：难撤回、影响面大、没人看得懂的代码 | 先读 [RISKY.md](RISKY.md)，再按任务本身的类别继续 |
| 慢、性能指标 | [PERF.md](PERF.md) |
| 外部提的 issue | 请用户运行 `/skill:triage` |
| 大迁移、要拆成多个 PR | [MIGRATION.md](MIGRATION.md) |
| 改 UI | 按任务本身的类别走，同时读 [UI.md](UI.md) |

改动落在不熟悉的区域时，先读工具型 skill `../how/SKILL.md` 和 `../why/SKILL.md` 并照做：弄清它怎么运作、为什么这样设计，再动手。

## 第三步：收尾

按 dev-workflow 的"每个任务的收尾"结束。任务改变了用户能看到的行为时，再请用户运行 `/skill:maintain-verification-skill`。

## 回复

盘点表（每项标"有"或"缺"，附证据）；任务类别和理由；做了什么、证据；如果下一步要用户运行命令，给出完整命令，并说明在当前会话还是新会话里运行。
