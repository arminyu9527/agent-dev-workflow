#!/usr/bin/env bash
# 安装 agent-dev-workflow：
#   1. 用 skills CLI 安装依赖的 skill（Matt Pocock 的 27 个、pstack 的 8 个）到 ~/.agents/skills
#   2. 把本仓库的 3 个 skill 链接（或复制）到 ~/.agents/skills
# 用法：scripts/install.sh [--copy] [--skip-deps]
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILLS_DIR="$HOME/.agents/skills"
MODE="link"
INSTALL_DEPS=1

usage() {
	cat <<'EOF'
用法：scripts/install.sh [--copy] [--skip-deps]

  --copy        复制本仓库的 skill，而不是建符号链接（默认链接，git pull 后立即生效）
  --skip-deps   只安装本仓库的 skill，跳过 Matt Pocock 和 pstack 的依赖
EOF
}

while [ $# -gt 0 ]; do
	case "$1" in
		--copy) MODE="copy"; shift ;;
		--skip-deps) INSTALL_DEPS=0; shift ;;
		-h | --help) usage; exit 0 ;;
		*) echo "未知参数：$1" >&2; usage >&2; exit 2 ;;
	esac
done

# Matt Pocock 的 promoted skill（与 mattpocock/skills 的 .claude-plugin/plugin.json 一致）。
# 不能用 -s '*'：那样会把 in-progress 和 misc 里的 skill 也装上。
MATT_SKILLS=(
	ask-matt code-review codebase-design diagnosing-bugs domain-modeling
	grill-with-docs implement implement-spec improve-codebase-architecture pr
	prototype research retro setup-matt-pocock-skills tdd to-spec to-tickets
	triage wayfinder wizard
	grill-me grilling handoff teach to-questionnaire wait-what writing-for-agents
)

# pstack 只装流程用到的 8 个。tdd 和 teach 与 Matt 的同名，不装。
PSTACK_SKILLS=(
	create-verification-skill maintain-verification-skill correct
	how why blast-radius unslop benchmark-checklist
)

OWN_SKILLS=(dev-workflow new-project maintain)

if [ "$INSTALL_DEPS" = 1 ]; then
	echo "==> 安装 Matt Pocock 的 ${#MATT_SKILLS[@]} 个 skill"
	npx -y skills@latest add mattpocock/skills -g -a pi -s "${MATT_SKILLS[@]}" -y
	echo "==> 安装 pstack 的 ${#PSTACK_SKILLS[@]} 个 skill"
	npx -y skills@latest add backnotprop/pstack -g -a pi -s "${PSTACK_SKILLS[@]}" -y
fi

echo "==> 安装本仓库的 ${#OWN_SKILLS[@]} 个 skill（$MODE）"
mkdir -p "$SKILLS_DIR"
BACKUP_DIR="$HOME/.agents/skills-backup/$(date +%Y%m%d-%H%M%S)"
for name in "${OWN_SKILLS[@]}"; do
	src="$REPO_DIR/skills/$name"
	dst="$SKILLS_DIR/$name"
	if [ -L "$dst" ]; then
		rm "$dst"
	elif [ -e "$dst" ]; then
		# 已有的同名目录挪到 skills 目录之外，避免 agent 读到两份同名 skill
		mkdir -p "$BACKUP_DIR"
		mv "$dst" "$BACKUP_DIR/"
		echo "    已把原来的 $dst 移到 $BACKUP_DIR/"
	fi
	if [ "$MODE" = link ]; then
		ln -s "$src" "$dst"
	else
		cp -R "$src" "$dst"
	fi
	echo "    $name -> $dst"
done

echo
echo "完成。检查安装结果："
echo "  node \"$REPO_DIR/scripts/check.mjs\" --installed"
