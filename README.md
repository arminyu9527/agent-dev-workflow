# agent-dev-workflow

English | [简体中文](README.zh-CN.md)

Two development workflows for coding agents, written as Agent Skills. They combine the strengths of Matt Pocock's [skills](https://github.com/mattpocock/skills) and poteto's [pstack](https://github.com/backnotprop/pstack):

| Entry point | Use it for | Biggest risk | Approach |
|---|---|---|---|
| `/skill:new-project` | Projects that start from scratch | A wrong direction or a shaky foundation: every later line of code copies the earliest code | Align first and lay the foundation, then build features (mostly Matt) |
| `/skill:maintain` | Existing projects | Breaking things you can't see | Get evidence first, then change in small, verified steps (mostly pstack) |

Both entry points share one set of conventions, principles, and close-out steps: [`skills/dev-workflow`](skills/dev-workflow/SKILL.md).

Written and tested on [pi](https://github.com/earendil-works/pi). The skills install into `~/.agents/skills`, which Codex, OpenCode, and other agents also read. The skill files and the detailed docs under `docs/` are written in Chinese.

> If you are an agent, read [AGENTS.md](AGENTS.md) first.

## Quick start

Requires git and Node.js 18 or later.

```bash
git clone https://github.com/arminyu9527/agent-dev-workflow.git ~/Projects/agent-dev-workflow
cd ~/Projects/agent-dev-workflow
./scripts/install.sh                  # installs 35 dependency skills, then links this repo's 3 skills into ~/.agents/skills
node scripts/check.mjs --installed    # checks the installation
```

Then open your agent in a project directory:

```text
/skill:new-project a personal expense-tracking web app      # new project: run once at the start of each phase
/skill:maintain                                              # existing project: onboarding audit only
/skill:maintain the post list doesn't refresh after I switch categories   # existing project: audit, then the steps for this task type
```

Each run works out the current progress from the files in the repository, so you can pick up where you left off in a new session. When a step needs you, the agent gives you the full command, says whether to run it in the current session or a new one, and stops.

## The two workflows at a glance

**New project** (details in [docs/new-project.md](docs/new-project.md))

```text
Phase 1  Direction       setup → align on goals → visual direction (prototype) → hard-to-reverse choices (ADRs)
Phase 2  Foundation      data and modules → guardrails (CI, pre-commit, lint) → UI foundation → docs for agents → walking skeleton
Phase 3  First features  split into tickets → example ticket (you watch closely) → verification skill → remaining tickets
Phase 4  Tighten         retro, correct, keep the verification skill current, architecture review
```

**Maintain an existing project** (details in [docs/maintain.md](docs/maintain.md))

```text
Onboarding audit  skill setup, guardrails, verification skill, recurring mistakes, docs for agents, domain glossary
Task routing      bug | small change | refactor | high risk | performance | external issue | large migration | UI change
Close-out         prove → commit → review → PR → retro
```

## Documentation

The docs under `docs/` are in Chinese.

| Doc | Contents |
|---|---|
| [docs/install.md](docs/install.md) | Install, check, update, uninstall, and use with other harnesses |
| [docs/skills.md](docs/skills.md) | All 38 skills: source, how each one is invoked, which step uses it, what it does |
| [docs/new-project.md](docs/new-project.md) | The new-project workflow: completion markers for all 13 steps, who does each step, an example run |
| [docs/maintain.md](docs/maintain.md) | The maintenance workflow: audit items, how each of the 8 task types is handled, example runs |
| [docs/design.md](docs/design.md) | Why it works this way: what comes from Matt, what comes from pstack, and the known gaps |
| [AGENTS.md](AGENTS.md) | Rules for agents that modify this repository |

## Repository layout

```text
skills/
  dev-workflow/     shared conventions, 8 principles, close-out steps
  new-project/      the new-project entry point
  maintain/         the maintenance entry point, plus one file per task type (BUG.md, REFACTOR.md, and so on)
docs/               explanations for humans (Chinese)
scripts/
  install.sh        installs the dependency skills and this repo's skills
  check.mjs         checks that the skills, the docs, and the local installation agree
```

## Credits

- [Matt Pocock's skills](https://github.com/mattpocock/skills): grilling, a shared language (`GLOSSARY.md`), deep modules, specs and tickets, two-axis code review, retros, and how to write documents for agents.
- [pstack](https://github.com/backnotprop/pstack) by poteto (the original lives in [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack)): verifying against the real artifact, encoding lessons in structure, verification skills, blast-radius analysis, vetting performance numbers, and the playbooks for bug fixes, refactors, and performance work.

This repository contains only its own skills and docs. `install.sh` installs the dependency skills from upstream.

## License

[MIT](LICENSE)
