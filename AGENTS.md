# AGENTS.md

本仓库是两套 agent 开发流程：`skills/` 下的 3 个 Agent Skills，加上 `docs/` 下给人看的说明。总览见 [README.zh-CN.md](README.zh-CN.md)（中文）或 [README.md](README.md)（英文）。

## 改动之后

- 运行 `node scripts/check.mjs`，必须通过。它检查 frontmatter、`agents/openai.yaml`、相对链接、破折号，以及下面这条一致性。
- 一致性：`skills/dev-workflow/SKILL.md` 里三类 skill 的列表、[docs/skills.md](docs/skills.md) 的清单、各 skill 正文里的引用，三者要对得上。新增或删除对某个 skill 的引用时，三处一起改。
- 同步说明文档：改了 `new-project` 就同步 [docs/new-project.md](docs/new-project.md)，改了 `maintain` 或它的分支文件就同步 [docs/maintain.md](docs/maintain.md)，改了依赖的 skill 就同步 [docs/skills.md](docs/skills.md) 和 `scripts/install.sh`。
- README 有两份：默认的英文 `README.md` 和中文 `README.zh-CN.md`。改一份就同步另一份；check 会比对两份的二级标题数和相对链接。
- 改了 skill 之后，用 `pi -p --no-session --tools read,bash "/skill:<name>"` 在一个真实仓库里跑一遍，确认它按预期判断进度、给出下一步。

## 写法

- 写 skill 时遵循 Matt 的 `writing-for-agents` skill：每一步都有完成标志；只在某个分支用到的内容放进单独的文件；用正面的说法写要做什么。
- 本仓库的 skill 都只能由用户触发：frontmatter 里有 `disable-model-invocation: true`，同目录有 `agents/openai.yaml`（`policy.allow_implicit_invocation: false`）。
- 调用其他 skill 只用 `dev-workflow` 定义的三种说法："调用 skill `X`"、"请用户运行 `/skill:X`"、读同级目录的 `../<name>/SKILL.md`。
- 用逗号、冒号或句号断句，不写破折号。
