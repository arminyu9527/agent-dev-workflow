# 设计说明

这份文档解释两套流程为什么长成现在这样。要看怎么用，读 [new-project.md](new-project.md) 和 [maintain.md](maintain.md)。

## 为什么分成两套

两类项目的风险不在同一个地方：

| | 新项目 | 旧项目 |
|---|---|---|
| 最大的风险 | 方向错、地基歪：最早写下的代码会被后面所有代码照抄 | 改坏看不见的东西 |
| 规划 | 重：grill、prototype、spec、tickets | 轻：现有行为就是规格，跨多个 PR 才写计划 |
| 测试 | 从第一天起，在设计好的 seam 上做 TDD | 先钉住现有行为，再改 |
| 规则 | 第一天就开到最严 | 已有的写法不强制改，只禁止新增 |
| 验证 skill | 第一个功能完成后生成 | 接手时就生成 |

所以新项目以 Matt Pocock 的做法为主线（先对齐、先打地基），旧项目以 pstack 的做法为主线（先拿证据、小步验证）。

## 每个做法来自哪里

| 做法 | 来自 | 出处 |
|---|---|---|
| 用 grilling 一轮轮对齐，事实由 agent 查，决定由人做 | Matt | `grilling`、`grill-with-docs` |
| 共享语言写进 `GLOSSARY.md`，ADR 只记同时满足三个条件的决定 | Matt | `domain-modeling` |
| 模块少而深，接口就是测试面 | Matt | `codebase-design` |
| spec 拆成纵向切片的 ticket，标明阻塞关系 | Matt | `to-spec`、`to-tickets` |
| bug 先建一条能变红的复现命令，再提假设 | Matt | `diagnosing-bugs` |
| review 分两条线：规范和 spec | Matt | `code-review` |
| 一个阶段一个上下文，在阶段边界决定是否换会话 | Matt | `ask-matt` 的 PHASE-BOUNDARIES.md |
| 机械规则交给自动检查，判断类规则写进 `CODING_STANDARDS.md` 给 reviewer | Matt | `retro` |
| 能撤回的执行直接做，不可撤回的操作先停 | pstack | `principle-never-block-on-the-human`、`poteto-mode` 的 Autonomy |
| 能用实验回答的问题，用 prototype 回答 | pstack | `poteto-mode` 的 Non-negotiables |
| 在真实产物上证明完成，"没得出结论"算未通过 | pstack | `principle-prove-it-works` |
| 小步，每步以检查结束，commit 顺序就是证据 | pstack | `principle-sequence-verifiable-units` |
| 同一个纠正第二次出现，按架构、类型、lint、测试、文档的顺序变成结构 | pstack | `correct`、`principle-encode-lessons-in-structure` |
| 每个项目有自己的验证 skill | pstack | `create-verification-skill` |
| bug 在同一环境复现，每行修改有证据，同类问题一起修 | pstack | bug-fix playbook、`principle-fix-root-causes` |
| 重构先钉住行为、先减后加，读起来没变简单就回滚 | pstack | refactoring playbook |
| 高风险改动找出"安全靠哪一个事实"，并跑代码证明 | pstack | `blast-radius` |
| 性能先有基线，审查数字，按固定顺序找优化，冻结测量脚本 | pstack | perf-issue、hillclimb playbook，`benchmark-checklist` |
| 改 UI 时现有样式就是规格，截图基线只在批准后更新 | pstack | visual-parity playbook |

## 两家冲突的地方怎么取舍

- **要不要规划。** Matt 重规划；poteto 说"最好的 spec 是代码"。新项目还没有代码可以当 spec，所以用 Matt 的；旧项目的现有行为就是 spec，所以用 poteto 的，先把行为钉住。
- **人要不要一直在环里。** Matt 的 grilling 每轮都等人回答；pstack 默认不打断人。两家其实在同一件事上达成了一致：Matt 说事实由 agent 查、决定由人做，pstack 说产品方向来自人、执行不阻塞。合起来就是第一条原则：决策归人，执行归 agent。
- **TDD。** Matt 默认 TDD；pstack 只在测试便宜时用。新项目的 seam 是设计出来的，所以默认 TDD；旧项目先钉住行为，bug 的回归测试只在合适的 seam 上写（Matt 的 `diagnosing-bugs` 也这么要求）。
- **重构时的过渡状态。** pstack 要求一次迁完所有调用方、不留兼容层；Matt 对大范围改动用 expand–contract，保持主干一直能通过 CI。内部 API 用前者；跨很多文件、无法一步变绿的改动用后者。
- **审查。** Matt 用两条线的 code review；pstack 让多个模型对抗审查。所有改动都走 code review；高风险改动再加一份第二意见，只保留能用命令跑出来的发现。

## skill 的三种调用方式

`dev-workflow` 把要用到的 skill 分成三类：

- **agent 直接调用**（model-invoked）：`tdd`、`code-review` 这类，agent 需要时自己加载。
- **请用户运行**：`grill-with-docs`、`implement` 这类只能由人触发，而且它们都标志着新阶段开始。阶段边界正是决定"继续、清空还是开新会话"的地方，这个决定留给你。Matt 的规则也要求：只能由人触发的 skill，不能被其他 skill 调用。
- **按路径读**：pstack 的 `how`、`why`、`blast-radius`、`benchmark-checklist` 也只能由人触发，但它们是阶段内部的小工具，不涉及换会话的决定。为了不让你一个个手敲，agent 直接读它们的 SKILL.md。这是 pstack 自己的 `poteto-mode` 用的办法。

## 共用内容为什么做成一个 skill

两个入口共用的约定和原则放在 `skills/dev-workflow`，而不是一个普通文件：

- skills CLI 只会安装 skill 目录。做成 skill，`npx skills add` 能把它和两个入口一起装上、一起更新，版本不会错开。
- 入口用同级路径 `../dev-workflow/SKILL.md` 找它。不管是符号链接安装还是复制安装，这个路径都成立。
- 它只能由用户触发，所以平时不占 agent 的上下文。

## 入口为什么每次都重新判断进度

入口不记录"上次做到哪"，每次都从仓库里的实际文件推出当前进度。这样换会话、换机器、换 agent 都能接着走，中途手动做了某一步也不会乱。这对应 pstack 的 `principle-make-operations-idempotent`：从现有状态推导下一步，而不是依赖上一次运行的记忆。

每一步都有"完成标志"，既用来判断进度，也给 agent 一个清楚的停止条件，这是 Matt 的 `writing-for-agents` 强调的。

## 针对 pi 的调整

- **pi 没有子 agent。** Matt 和 pstack 有很多步骤要在干净的上下文里做，比如独立 review、第二意见。这两套流程统一改成"请你开新会话"。
- **pi 没有 Skill 工具。** "调用 skill X"在 pi 里就是读 X 的 SKILL.md。
- **pstack 的 Cursor 专属功能都不依赖**：cloud agent、`/loop`、Custom Mode、`cursor-team-kit`。

## 已知缺口

1. **写代码时即时报错的 pi 扩展还没有。** 计划用三个钩子：`tool_result` 在每次改完文件后跑 lint，`agent_before_settle` 在结束前跑全量检查，`tool_call` 拦住对 lint 配置和截图基线的修改。现在靠单文件检查脚本、pre-commit 和 CI。
2. **没有装 arena。** `blast-radius` 第 6 步跳过，第二意见改为你手动换模型来做。
3. **`implement-spec` 在 pi 里不能并行**，所以流程里用的是逐张 ticket 运行 `implement`。
4. **只在 pi 上测过。**

## 验证记录

2026-12-31，用 `pi -p --no-session --tools read,bash` 在真实仓库里运行两个入口：

- `/skill:new-project` 在一个只有 README 的空仓库里：13 步全部判为未开始，给出第 1 步的命令和第 2 步的预告。
- `/skill:maintain` 在一个 Next.js 博客里：正确盘点出缺 skill 配置、缺 CI、缺验证 skill、缺规则对照表，已有 `GLOSSARY.md`；没有给任务，所以盘点完就停，没有改动任何文件。

`scripts/check.mjs` 在一份故意改坏的副本上，查出了全部 5 类问题：链接失效、破折号、清单和分类不一致、引用了不存在的 skill、用"调用 skill"去调只能由用户触发的 skill。

安装脚本：从 GitHub 克隆到一个干净的 HOME，运行 `./scripts/install.sh`，38 个 skill 全部装好，`check.mjs --installed` 通过；`--copy` 模式同样通过。
