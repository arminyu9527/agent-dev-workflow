# 用到的全部 skill

两套流程一共用到 38 个 skill：本仓库 3 个，Matt Pocock 的 27 个，pstack 的 8 个。[`scripts/install.sh`](../scripts/install.sh) 会全部装好。

"调用方式"这一列决定 agent 怎么使用它，规则写在 [`dev-workflow`](../skills/dev-workflow/SKILL.md) 里：

| 调用方式 | 含义 |
|---|---|
| 入口 | 你手动运行的流程入口 |
| 被入口读取 | 入口每次运行时先读它 |
| agent 直接调用 | model-invoked：agent 在需要时自己加载 |
| 请用户运行 | 只能由人触发，标志着新阶段开始：agent 给出完整命令后停下，由你决定在当前会话还是新会话里运行 |
| 按路径读 | 只能由人触发的小工具：agent 在阶段内部直接读它的 SKILL.md |
| 被依赖 | 流程不直接用，其他 skill 会用到 |
| 独立使用 | 装上了，但不在这两套流程里，你可以单独用 |

[`scripts/check.mjs`](../scripts/check.mjs) 会核对这张清单、`dev-workflow` 里的分类和各 skill 正文里的引用是否一致；加 `--installed` 时还会核对本机装的版本。

## 本仓库（3 个）

| skill | 调用方式 | 在流程里 | 作用 |
|---|---|---|---|
| `new-project` | 入口 | 新项目 | 四个阶段 13 步；每次运行先根据仓库文件判断进度，再给出下一步 |
| `maintain` | 入口 | 维护旧项目 | 接手盘点，加上按任务类型分流 |
| `dev-workflow` | 被入口读取 | 两个入口都先读它 | 调用别的 skill 的约定、8 条原则、每个任务的收尾步骤 |

## Matt Pocock（27 个）

来源：[mattpocock/skills](https://github.com/mattpocock/skills)，写这份文档时的版本是 `558baad`。实际安装的版本记录在 `~/.agents/.skill-lock.json`。

| skill | 调用方式 | 在流程里 | 作用 |
|---|---|---|---|
| `setup-matt-pocock-skills` | 请用户运行 | 新项目第 1 步；维护盘点的"skill 配置" | 配置 issue tracker、triage 标签和领域文档的位置，写进 `docs/agents/` |
| `grill-with-docs` | 请用户运行 | 新项目第 2、10 步和新需求；维护的小需求、大迁移、整理术语 | 一轮轮提问对齐需求，同时更新 `GLOSSARY.md` 和 ADR |
| `wayfinder` | 请用户运行 | 新项目第 2 步（项目大、路线看不清时） | 把一个会话装不下的工作拆成决策 ticket 地图，一次解决一张 |
| `to-spec` | 请用户运行 | 新项目第 10 步和新需求；维护的大迁移 | 把当前对话整理成 spec，发到 issue tracker，不再提问 |
| `to-tickets` | 请用户运行 | 同上 | 把 spec 拆成纵向切片的 ticket，标明阻塞关系 |
| `implement` | 请用户运行 | 新项目第 11、13 步；维护的小需求、大迁移 | 按 spec 或 ticket 实现：先调用 `tdd`，最后 commit 并跑 `code-review` |
| `triage` | 请用户运行 | 维护：外部提的 issue | 用状态标签管理 issue，先验证报告，再写给 agent 的任务说明 |
| `retro` | 请用户运行 | 收尾的"回顾" | 回顾一次会话，建议怎么改进 agent 的环境：检查、规范、文档指针 |
| `improve-codebase-architecture` | 请用户运行 | 新项目阶段 4；维护定期运行，以及 bug 找不到合适测试位置时 | 找出可以加深的浅模块，生成 HTML 报告，再挑一个讨论 |
| `grilling` | agent 直接调用 | 新项目第 8 步（定判断类规则） | 一轮轮提问的基础 skill：每轮问完所有前提已定的问题，附推荐答案 |
| `domain-modeling` | agent 直接调用 | `grill-with-docs` 内部使用 | 维护 `GLOSSARY.md` 和 ADR |
| `codebase-design` | agent 直接调用 | 新项目第 4、5 步；维护的小需求 | 深模块的词汇（module、interface、seam 等）和 Design It Twice |
| `prototype` | agent 直接调用 | 新项目第 3 步和新需求 | 用一次性原型回答设计问题；UI 问题做多个可切换的方案 |
| `research` | agent 直接调用 | 新项目第 4 步 | 查一手资料，写成带引用的 Markdown |
| `wizard` | agent 直接调用 | 新项目第 6 步 | 生成交互式 bash 向导，带你完成第三方后台的手动操作 |
| `tdd` | agent 直接调用 | `implement` 内部使用 | red-green 循环，只在约定的 seam 上写测试 |
| `diagnosing-bugs` | agent 直接调用 | 维护：bug | 先建一条能稳定变红的复现命令，再假设、插桩、修复 |
| `code-review` | agent 直接调用 | 收尾的"review" | 两条线分开审：是否符合仓库规范，是否实现了 spec |
| `pr` | agent 直接调用 | 收尾的"PR" | PR 正文：最小的可视化摘要、改动前后的证据、合并风险 |
| `writing-for-agents` | agent 直接调用 | 新项目第 8 步 | 写 skill、AGENTS.md 这类给 agent 读的文档的方法 |
| `ask-matt` | 独立使用 | 不在流程里 | Matt 全部 skill 的路由，问"现在该用哪个" |
| `grill-me` | 独立使用 | 不在流程里 | 不在代码仓库里时用的 grilling，不写文件 |
| `implement-spec` | 独立使用 | 不在流程里 | 用子 agent 并行实现整个 spec；pi 没有子 agent，会退化成顺序执行 |
| `handoff` | 独立使用 | 不在流程里 | 换 harness、换目录或交给同事时，写一份交接文档 |
| `teach` | 独立使用 | 不在流程里 | 跨多个会话学习一个主题 |
| `to-questionnaire` | 独立使用 | 不在流程里 | 把只有别人能回答的问题写成问卷 |
| `wait-what` | 独立使用 | 不在流程里 | 没看懂上一条消息时，让 agent 换成简单的话重讲 |

## pstack（8 个）

来源：[backnotprop/pstack](https://github.com/backnotprop/pstack)，它是 [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) 里 pstack 的镜像，改写成了不依赖 Cursor 的版本。写这份文档时对应上游 0.15.51。

| skill | 调用方式 | 在流程里 | 作用 |
|---|---|---|---|
| `create-verification-skill` | 请用户运行 | 新项目第 12 步；维护盘点的"验证 skill" | 为项目生成 `verify-<app>`：启动、自检、操作、留证据、清理，外加功能清单 |
| `maintain-verification-skill` | 请用户运行 | 用户能看到的行为变了以后 | 让 `verify-<app>` 的功能清单跟上代码 |
| `correct` | 请用户运行 | 同一个纠正第二次出现时；维护盘点的"反复出现的错误" | 从历史里找出反复出现的错误，按架构、类型、lint、测试、文档的顺序把它变成检查 |
| `how` | 按路径读 | 维护：改动落在不熟悉的区域 | 讲清一个子系统怎么运作 |
| `why` | 按路径读 | 同上 | 从 commit 和 PR 讨论里找出为什么这样设计 |
| `blast-radius` | 按路径读 | 维护：高风险改动 | 找出"改动安全靠的是哪一个事实"，写脚本调用真实代码证明它 |
| `benchmark-checklist` | 按路径读 | 维护：性能 | 用七个问题审查一个性能数字 |
| `unslop` | 被依赖 | `blast-radius` 用它整理文字 | 去掉文字里的 AI 腔 |

## 没有安装的 pstack skill

- `tdd`、`teach`：和 Matt 的同名，装上会互相覆盖。这两套流程用 Matt 的版本。
- `poteto-mode` 和 24 个 `principle-*`：`poteto-mode` 的路由依赖 Cursor 和子 agent。原则里对这两套流程有用的部分，已经提炼进 `dev-workflow` 的 8 条原则和 `maintain` 的分支文件。
- `arena`、`swarm`、`interrogate`：需要子 agent 和多家模型同时跑。"第二意见"改成了你开新会话、换一家模型来做，见 [`maintain/RISKY.md`](../skills/maintain/RISKY.md)。`blast-radius` 第 6 步提到的 arena 因此会跳过。
- `show-me-your-work`：它的决策日志（只追加的 `decisions.tsv`）已经写进了 [`PERF.md`](../skills/maintain/PERF.md) 和 [`MIGRATION.md`](../skills/maintain/MIGRATION.md)。
- 其余（`ketchup`、`recall`、`reflect`、`automate-me`、`statechart` 等）不在这两套流程里，需要时可以单独装：`npx skills add backnotprop/pstack -g -a pi -s <名字>`。
