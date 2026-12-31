# agent-dev-workflow

[English](README.md) | 简体中文

两套给 coding agent 用的开发流程，用 Agent Skills 格式写成，取 Matt Pocock 的 [skills](https://github.com/mattpocock/skills) 和 poteto 的 [pstack](https://github.com/backnotprop/pstack) 两家之长：

| 入口 | 用在哪 | 最大的风险 | 主线思路 |
|---|---|---|---|
| `/skill:new-project` | 从零开始的项目 | 方向错、地基歪，最早的代码会被后面所有代码照抄 | 先对齐、先打地基，再写功能（Matt 为主） |
| `/skill:maintain` | 已有的项目 | 改坏看不见的东西 | 先拿证据，再小步改，每步验证（pstack 为主） |

两个入口共用一份约定、原则和收尾步骤：[`skills/dev-workflow`](skills/dev-workflow/SKILL.md)。

在 [pi](https://github.com/earendil-works/pi) 上编写和测试。skill 装在 `~/.agents/skills`，Codex、OpenCode 等读同一个目录的 agent 也能用。

> 如果你是 agent：先读 [AGENTS.md](AGENTS.md)。

## 快速开始

需要 git 和 Node.js 18 以上。

```bash
git clone https://github.com/arminyu9527/agent-dev-workflow.git ~/Projects/agent-dev-workflow
cd ~/Projects/agent-dev-workflow
./scripts/install.sh                  # 装 35 个依赖 skill，再把本仓库的 3 个 skill 链接进 ~/.agents/skills
node scripts/check.mjs --installed    # 检查装得对不对
```

然后在项目目录里打开 agent：

```text
/skill:new-project 一个给自己用的记账 Web 应用     # 新项目：每开始一个阶段运行一次
/skill:maintain                                    # 旧项目：只做接手盘点
/skill:maintain 首页切换分类后列表不刷新            # 旧项目：盘点后按任务类型走对应步骤
```

入口每次都从仓库里的实际文件判断进度，所以换了会话也能接着走。到了需要你决定的地方，它会给出完整命令，并说明在当前会话还是新会话里运行，然后停下等你。

## 两套流程一览

**新项目**（详见 [docs/new-project.md](docs/new-project.md)）

```text
阶段 1 定方向    配置 → 对齐目标 → 视觉方向（prototype）→ 难撤回的选型（ADR）
阶段 2 打地基    数据和模块 → 护栏（CI、pre-commit、lint）→ UI 地基 → 给 agent 的文档 → walking skeleton
阶段 3 第一批功能 拆 ticket → 范例 ticket（你盯着做）→ 验证 skill → 其余 ticket
阶段 4 持续收紧  retro、correct、维护验证 skill、架构检查
```

**维护旧项目**（详见 [docs/maintain.md](docs/maintain.md)）

```text
接手盘点    skill 配置、护栏、验证 skill、反复出现的错误、给 agent 的文档、领域术语
任务分类    bug | 小需求 | 重构 | 高风险 | 性能 | 外部 issue | 大迁移 | 改 UI
收尾        证明 → commit → review → PR → 回顾
```

## 文档

| 文档 | 内容 |
|---|---|
| [docs/install.md](docs/install.md) | 安装、检查、更新、卸载，以及在其他 harness 里使用 |
| [docs/skills.md](docs/skills.md) | 用到的全部 38 个 skill：来源、调用方式、在哪一步用、作用 |
| [docs/new-project.md](docs/new-project.md) | 新项目流程：13 步的完成标志、谁来做、示例 |
| [docs/maintain.md](docs/maintain.md) | 维护流程：盘点项、8 类任务的做法、示例 |
| [docs/design.md](docs/design.md) | 为什么这样设计：哪些来自 Matt、哪些来自 pstack，以及已知的缺口 |
| [AGENTS.md](AGENTS.md) | 修改本仓库时要遵守的规则 |

## 仓库结构

```text
skills/
  dev-workflow/     共用约定、8 条原则、每个任务的收尾
  new-project/      新项目入口
  maintain/         维护入口，以及 8 类任务的分支文件（BUG.md、REFACTOR.md 等）
docs/               给人看的说明
scripts/
  install.sh        安装依赖和本仓库的 skill
  check.mjs         检查 skill、文档和本机安装是否一致
```

## 致谢

- [Matt Pocock 的 skills](https://github.com/mattpocock/skills)：grilling、共享语言（GLOSSARY.md）、深模块、spec 和 ticket、两条线的 code review、retro，以及写给 agent 的文档的方法。
- [pstack](https://github.com/backnotprop/pstack)（poteto，原版在 [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack)）：在真实产物上验证、把教训变成结构、验证 skill、影响范围分析、性能数字审查，以及 bug 修复、重构、性能的做法。

本仓库只包含自己写的 skill 和文档，依赖的 skill 由 `install.sh` 从上游安装。

## 许可证

[MIT](LICENSE)
