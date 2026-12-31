# 维护流程：`/skill:maintain`

用在已有的项目。最大的风险是改坏看不见的东西，所以先拿到证据，再小步改，每一步都验证。

skill 本体：[`skills/maintain/SKILL.md`](../skills/maintain/SKILL.md)，各类任务的做法在同目录的分支文件里。

## 怎么用

```text
/skill:maintain              只做接手盘点
/skill:maintain <任务>        盘点后，按任务类型走对应步骤
```

每次运行都会先读 [`dev-workflow`](../skills/dev-workflow/SKILL.md)（调用约定、8 条原则、收尾步骤），再做下面的盘点。

## 接手盘点

| 检查项 | 完成标志 | 缺了怎么办 |
|---|---|---|
| skill 配置 | `docs/agents/issue-tracker.md` 存在 | 你运行 `/skill:setup-matt-pocock-skills` |
| 护栏 | CI 或 pre-commit 会跑 lint、类型检查和测试 | agent 补上，作为第一个任务 |
| 验证 skill | 项目里有 `verify-<app>` skill | 你运行 `/skill:create-verification-skill` |
| 反复出现的错误 | AGENTS.md 或 `CODING_STANDARDS.md` 里有"规则 → 由什么强制"的对照表 | 你运行 `/skill:correct`，不带参数 |
| 给 agent 的文档 | AGENTS.md 只有指针，判断类规则在 `CODING_STANDARDS.md` | agent 列出该移走的内容给你看 |
| 领域术语 | `GLOSSARY.md` 存在 | 你运行 `/skill:grill-with-docs 帮我整理这个仓库的领域术语` |

缺的项会附上建议的补齐顺序，和手头任务相关的排在前面。你可以跳过，先做手头的任务。

为什么查这几项：

- **护栏**：没有 CI 或 pre-commit 去跑检查，本身就是一个问题。这是 Matt 的 `retro` 的观点。
- **验证 skill**：旧项目已经能跑起来，越早有 `verify-<app>`，后面每个改动越早能在真实环境里证明。
- **反复出现的错误**：`correct` 从提交历史、revert 和 review 评论里找出错误的类别，把它们变成架构、类型、lint 或测试。仓库里已经大量存在的旧写法，只在新增时报错。

## 8 类任务

| 任务 | 分支文件 | 要点 |
|---|---|---|
| bug、报错、行为不对 | [BUG.md](../skills/maintain/BUG.md) | 用 `diagnosing-bugs` 先建能变红的复现命令；在用户出问题的同一环境里复现；每一行修改都有证据；同类问题一起修；回归测试的 commit 在修复之前 |
| 小需求 | [CHANGE.md](../skills/maintain/CHANGE.md) | 很小就直接改；需求模糊先 grill；按"这个需求一开始就存在"的样子设计；跨模块先定接口；然后 `implement` |
| 重构 | [REFACTOR.md](../skills/maintain/REFACTOR.md) | 先钉住行为，类型检查和 lint 通过不算；先减后加；内部 API 一次迁完，大范围改动用 expand–contract；读起来没变简单就回滚 |
| 高风险 | [RISKY.md](../skills/maintain/RISKY.md) | 用 `blast-radius` 找出"安全靠哪一个事实"，跑代码证明；开新会话换一家模型要第二意见，只保留跑得出来的发现；不可撤回的那一步之前停下 |
| 性能 | [PERF.md](../skills/maintain/PERF.md) | 先测基线，用 `benchmark-checklist` 审查数字；先测量再读代码；按"不做、不重复做、少做、晚做、趁用户注意不到时做、并发做、做得更便宜"的顺序找；每次只改一处 |
| 外部提的 issue | 无 | 你运行 `/skill:triage` |
| 大迁移、多个 PR | [MIGRATION.md](../skills/maintain/MIGRATION.md) | grill、to-spec、to-tickets 留在同一个会话；每个 PR 有单元、真实环境、性能三项验证；无人值守时写 `decisions.tsv` |
| 改 UI | [UI.md](../skills/maintain/UI.md) | 现有样式就是规格：先拍截图基线；只用已有的 token 和组件；每处差异都要你批准；新的 UI 模式沉淀成组件 |

改动落在不熟悉的区域时，agent 会先读 `how` 和 `why`：弄清它怎么运作、为什么这样设计，再动手。

## 收尾

和新项目一样，按 [`dev-workflow`](../skills/dev-workflow/SKILL.md) 的"每个任务的收尾"：证明、commit、review、PR、回顾。任务改变了用户能看到的行为时，再运行 `/skill:maintain-verification-skill`，让验证 skill 的功能清单跟上。

## 示例 1：只做盘点

在一个 Next.js 博客里运行 `/skill:maintain`，agent 的回复如下（2026-12-31 实测，pi 只开了 read 和 bash 两个工具，没有改动任何文件）：

```text
盘点结果（没有给具体任务，所以到此为止）：

| 检查项 | 状态 | 证据 |
|---|---|---|
| skill 配置 | 缺 | `docs/agents/issue-tracker.md` 不存在 |
| 护栏 | 缺 | 没有 `.github/workflows`、`.husky` 或 `.git/hooks/pre-commit`。`package.json` 有 `lint`（oxlint）、`typecheck`、`test`（playwright）脚本，但没有任何东西自动运行它们 |
| 验证 skill | 缺 | 项目里没有 `.agents/skills` 或 `.pi/skills`，也没有 `verify-*` |
| 反复出现的错误对照表 | 缺 | `CODING_STANDARDS.md` 不存在，我也没检查 `AGENTS.md` 里有没有对照表 |
| 给 agent 的文档 | 部分 | `AGENTS.md` 存在，里面只有 Next.js 的提示块。没有 `CODING_STANDARDS.md` 来放判断类规则 |
| 领域术语 | 有 | `GLOSSARY.md` 存在 |

建议的补充顺序：
1. 护栏。先加 CI 或 pre-commit，运行 `lint`、`typecheck` 和 `test`。这一步我可以直接做。
2. skill 配置。在当前会话运行 `/skill:setup-matt-pocock-skills`。
3. 验证 skill。运行 `/skill:create-verification-skill`。
4. 错误对照表。运行 `/skill:correct`，不带参数，它会从提交历史里找反复出现的错误。

你可以跳过其中任何一项。想让我先补护栏，或者直接给我一个任务，告诉我就行。
```

## 示例 2：带一个 bug

同一个博客，运行 `/skill:maintain 首页切换分类后文章列表不刷新`。agent 依次读了 `dev-workflow/SKILL.md`、`maintain/BUG.md` 和 `maintain/UI.md`（这是 UI 上的 bug，所以两个分支文件都读了）。盘点表和示例 1 相同，下面是盘点之后的部分：

```text
任务分类：bug

首页切换分类后文章列表不刷新，是行为不对。这个 bug 在 UI 上，所以我同时参考 UI.md。

接下来的步骤

1. 先读 diagnosing-bugs 的 SKILL.md，按它的阶段走。
2. 读 AGENTS.md 要求的 node_modules/next/dist/docs/ 里相关的指南，再读代码。
3. 读相关代码和测试：CategoryFilter.tsx、CategoryDoors.tsx、PostBrowser.tsx、app/page.tsx、tests/home.spec.ts
4. 在真实页面上复现。项目里没有 verify-*，所以用 Playwright 加载首页、切换分类，再检查文章列表有没有变。
5. 给出能变红的复现，也就是一条失败的 Playwright 测试。同时拍 UI 截图基线。
6. 确定根因，并提出假设。每个假设都要有日志或复现证据；证据推翻假设时，撤回相关改动。
7. 搜出同样模式的其他地方，一起修。
8. 先 commit 失败的回归测试，再 commit 修复。
9. 修复后重跑复现，并把前后截图给你看。
10. 收尾：证明、commit、code-review、pr。如果有返工，请你运行 /skill:retro。
11. 因为改变了用户能看到的行为，最后请你运行 /skill:maintain-verification-skill。
```

这次测试在提示里要求它"只做盘点和分类，然后停下"，所以它没有开始修。正常使用时，它会接着从第 1 步做下去，到需要你运行命令或做决定的地方再停。
