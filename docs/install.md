# 安装

## 前提

- git，以及 Node.js 18 以上（`npx` 用来运行 [skills CLI](https://skills.sh)，`node` 用来运行检查脚本）。
- 一个从 `~/.agents/skills` 读 skill 的 agent。本仓库在 [pi](https://github.com/earendil-works/pi) 上编写和测试；Codex、OpenCode 也读这个目录。

## 用 install.sh 安装（推荐）

```bash
git clone https://github.com/arminyu9527/agent-dev-workflow.git ~/Projects/agent-dev-workflow
cd ~/Projects/agent-dev-workflow
./scripts/install.sh
```

脚本做三件事：

1. 用 skills CLI 安装 Matt Pocock 的 27 个 skill（只装 promoted 的那一套，不装 in-progress 和 misc）。
2. 用 skills CLI 安装 pstack 的 8 个 skill：`create-verification-skill`、`maintain-verification-skill`、`correct`、`how`、`why`、`blast-radius`、`unslop`、`benchmark-checklist`。
3. 把本仓库的 `dev-workflow`、`new-project`、`maintain` 链接到 `~/.agents/skills`。符号链接指向仓库，`git pull` 之后马上生效。

前两步装的 skill 是复制进去的，版本记录在 `~/.agents/.skill-lock.json`。完整清单和每个 skill 的作用见 [skills.md](skills.md)。

参数：

| 参数 | 作用 |
|---|---|
| `--copy` | 复制本仓库的 skill，而不是建符号链接 |
| `--skip-deps` | 只装本仓库的 3 个 skill，跳过前两步 |

如果 `~/.agents/skills` 里已经有同名的普通目录（比如以前手动放进去的 `maintain`），脚本会把它挪到 `~/.agents/skills-backup/<时间>/`，再建链接。挪到 skills 目录之外，是为了避免 agent 读到两份同名的 skill。

## 检查

```bash
node scripts/check.mjs --installed
```

不带参数时，它检查仓库本身：frontmatter、相对链接、`dev-workflow` 的分类和 [skills.md](skills.md) 清单是否一致。加 `--installed` 时，它还检查本机：

- 清单里的 38 个 skill 都在 `~/.agents/skills`（可以用 `--skills-dir <目录>` 指定别的目录）。
- 每个 skill 装的版本，调用方式和流程预期一致。比如 `tdd` 必须是 Matt 的 model-invoked 版本，而不是 pstack 的同名 skill。
- 本仓库的 3 个 skill 链接到了这个仓库；如果是复制安装，内容和仓库一致。

## 第一次使用

在项目目录里打开 pi：

```text
/skill:new-project <项目想法>
/skill:maintain [任务]
```

如果安装时 pi 已经开着，先运行 `/reload`，让它重新发现 skill。

## 更新

```bash
cd ~/Projects/agent-dev-workflow && git pull   # 本仓库的 skill：符号链接安装的，拉下来就生效
npx skills check -g                             # 查看依赖的 skill 有没有更新
npx skills update -g                            # 更新依赖的 skill
node scripts/check.mjs --installed              # 更新后再检查一遍
```

用 `--copy` 安装的，`git pull` 之后要重新运行 `./scripts/install.sh --skip-deps --copy`。

`npx skills check -g` 会提示上游还有很多"新 skill"，并建议加 `--discover` 安装。不要加：它会把 Matt 的 in-progress skill 和 pstack 的其余 skill 全部装上，其中 pstack 的 `tdd`、`teach` 和 Matt 的同名。需要某个 skill 时，用 `npx skills add <仓库> -g -a pi -s <名字>` 单独装。

## 卸载

```bash
rm ~/.agents/skills/dev-workflow ~/.agents/skills/new-project ~/.agents/skills/maintain
npx skills remove -g create-verification-skill maintain-verification-skill correct how why blast-radius unslop benchmark-checklist
```

Matt 的 skill 可以单独使用，按需决定要不要卸载。

## 在其他 harness 里使用

- 3 个 skill 用相对路径 `../<name>/SKILL.md` 找彼此和依赖，所以它们和依赖的 skill 必须装在同一个目录里。
- 换 harness 时，把 `install.sh` 里的 `-a pi` 换成那个 harness 在 skills CLI 里的名字，再把本仓库的 3 个目录链接到它的 skill 目录。
- 这两套流程按"没有子 agent"来写：需要干净上下文的步骤，都是请你开新会话。harness 有子 agent 时，这些步骤照样能用。

## 常见问题

- **`/skill:maintain` 找不到**：确认 `~/.agents/skills/maintain/SKILL.md` 存在，然后在 pi 里运行 `/reload`。
- **pi 提示 skill 重名**：pi 只保留先发现的那个。运行 `node scripts/check.mjs --installed`，它会指出装错版本的 skill。
- **入口让我运行的 skill 不存在**：说明依赖没装全，运行 `./scripts/install.sh`。
