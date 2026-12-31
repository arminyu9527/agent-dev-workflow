#!/usr/bin/env node
// 检查本仓库的 skill 和文档是否一致。
// 用法：node scripts/check.mjs [--installed] [--skills-dir <目录>]
//   --installed   再检查本机安装：docs/skills.md 列出的每个 skill 都已安装，且调用方式和流程预期一致
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const checkInstalled = args.includes('--installed');
const dirFlag = args.indexOf('--skills-dir');
const skillsDir = dirFlag >= 0 ? resolve(args[dirFlag + 1]) : join(homedir(), '.agents', 'skills');

const errors = [];
const fail = (message) => errors.push(message);
const read = (path) => readFileSync(path, 'utf8');
const rel = (path) => relative(root, path);

function walk(dir, out = []) {
	for (const name of readdirSync(dir)) {
		if (name === '.git' || name === 'node_modules') continue;
		const path = join(dir, name);
		if (statSync(path).isDirectory()) walk(path, out);
		else if (name.endsWith('.md')) out.push(path);
	}
	return out;
}

function frontmatter(text) {
	const match = text.match(/^---\n([\s\S]*?)\n---\n/);
	if (!match) return null;
	const fields = {};
	for (const line of match[1].split('\n')) {
		const kv = line.match(/^([a-z-]+):\s*(.*)$/);
		if (kv) fields[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
	}
	return fields;
}

const mdFiles = walk(root);
const ownSkills = readdirSync(join(root, 'skills')).filter((name) => existsSync(join(root, 'skills', name, 'SKILL.md')));

// 1. 本仓库的 skill：frontmatter 和 Codex 的 openai.yaml
for (const name of ownSkills) {
	const dir = join(root, 'skills', name);
	const fm = frontmatter(read(join(dir, 'SKILL.md')));
	if (!fm) {
		fail(`skills/${name}/SKILL.md：缺少 frontmatter`);
		continue;
	}
	if (fm.name !== name) fail(`skills/${name}/SKILL.md：name 是 "${fm.name}"，要和目录名 "${name}" 一致`);
	if (!fm.description || fm.description.length > 1024) fail(`skills/${name}/SKILL.md：description 为空或超过 1024 个字符`);
	if (fm['disable-model-invocation'] !== 'true') fail(`skills/${name}/SKILL.md：本仓库的 skill 都只能由用户触发，需要 disable-model-invocation: true`);
	const yaml = join(dir, 'agents', 'openai.yaml');
	if (!existsSync(yaml) || !/allow_implicit_invocation:\s*false/.test(read(yaml))) {
		fail(`skills/${name}/agents/openai.yaml：缺少 policy.allow_implicit_invocation: false`);
	}
}

// 2. 所有 markdown：相对链接能打开，不含破折号
for (const file of mdFiles) {
	const text = read(file);
	if (text.includes('\u2014')) fail(`${rel(file)}：含破折号（U+2014），改用逗号、冒号或句号`);
	for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
		if (/^(https?:|mailto:|#)/.test(target)) continue;
		if (!existsSync(resolve(dirname(file), target.split('#')[0]))) fail(`${rel(file)}：链接指向不存在的文件 ${target}`);
	}
}

// 3. dev-workflow 里的三类 skill，和 docs/skills.md 的清单一致
const shared = read(join(root, 'skills', 'dev-workflow', 'SKILL.md'));
function namesOnLine(marker) {
	const line = shared.split('\n').find((l) => l.includes(marker));
	if (!line) {
		fail(`skills/dev-workflow/SKILL.md：找不到以 ${marker} 开头的那一条`);
		return [];
	}
	return [...line.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]);
}
const classes = {
	'agent 直接调用': namesOnLine('**调用 skill `X`**'),
	'请用户运行': namesOnLine('**请用户运行 `/skill:X`**'),
	'按路径读': namesOnLine('**工具型 skill**'),
};

const TYPES = ['入口', '被入口读取', 'agent 直接调用', '请用户运行', '按路径读', '被依赖', '独立使用'];
const inventory = new Map();
for (const line of read(join(root, 'docs', 'skills.md')).split('\n')) {
	const row = line.match(/^\|\s*`([a-z0-9-]+)`\s*\|\s*([^|]+?)\s*\|/);
	if (!row) continue;
	if (inventory.has(row[1])) fail(`docs/skills.md：${row[1]} 出现了两次`);
	inventory.set(row[1], row[2]);
	if (!TYPES.includes(row[2])) fail(`docs/skills.md：${row[1]} 的调用方式 "${row[2]}" 不在词表里（${TYPES.join('、')}）`);
}
for (const [type, names] of Object.entries(classes)) {
	for (const name of names) {
		if (!inventory.has(name)) fail(`docs/skills.md：缺少 ${name}（dev-workflow 把它列为"${type}"）`);
		else if (inventory.get(name) !== type) fail(`docs/skills.md：${name} 的调用方式写的是"${inventory.get(name)}"，dev-workflow 里是"${type}"`);
	}
}
for (const [name, type] of inventory) {
	if (classes[type] && !classes[type].includes(name)) fail(`skills/dev-workflow/SKILL.md："${type}"那一条缺少 ${name}（docs/skills.md 里有它）`);
}
for (const name of ownSkills) if (!inventory.has(name)) fail(`docs/skills.md：缺少本仓库的 ${name}`);

// 4. skill 正文里引用的 skill 都有记录，调用方式用对
for (const file of mdFiles.filter((f) => rel(f).startsWith('skills/'))) {
	const text = read(file);
	for (const [, name] of text.matchAll(/调用 skill `([a-z0-9-]+)`/g)) {
		if (!classes['agent 直接调用'].includes(name)) fail(`${rel(file)}："调用 skill \`${name}\`" 只能用于 model-invoked 的 skill，${name} 不在 dev-workflow 的那一条里`);
	}
	for (const [, name] of text.matchAll(/\/skill:([a-z0-9-]+)/g)) {
		if (!inventory.has(name)) fail(`${rel(file)}：提到了 /skill:${name}，但 docs/skills.md 里没有它`);
	}
	for (const [, name] of text.matchAll(/\.\.\/([a-z0-9-]+)\/SKILL\.md/g)) {
		if (!ownSkills.includes(name) && !classes['按路径读'].includes(name)) fail(`${rel(file)}：按路径读 ${name}，但它不在 dev-workflow 的工具型 skill 里`);
	}
}

// 5. 本机安装（--installed）
if (checkInstalled) {
	for (const [name, type] of inventory) {
		const dir = join(skillsDir, name);
		if (!existsSync(join(dir, 'SKILL.md'))) {
			fail(`未安装：${name}（应在 ${dir}）`);
			continue;
		}
		const userOnly = (frontmatter(read(join(dir, 'SKILL.md'))) ?? {})['disable-model-invocation'] === 'true';
		if (type === 'agent 直接调用' && userOnly) fail(`${name}：装的是只能由用户触发的版本，流程需要 model-invoked 的版本，可能装成了同名的其他 skill`);
		if (type !== 'agent 直接调用' && !userOnly) fail(`${name}：装的是 model-invoked 的版本，流程预期它只能由用户触发`);
	}
	for (const name of ownSkills) {
		const dir = join(skillsDir, name);
		if (!existsSync(dir)) continue;
		const source = join(root, 'skills', name);
		if (lstatSync(dir).isSymbolicLink()) {
			if (realpathSync(dir) !== realpathSync(source)) fail(`${dir} 链接到了别处，不是本仓库的 skills/${name}`);
		} else if (read(join(dir, 'SKILL.md')) !== read(join(source, 'SKILL.md'))) {
			fail(`${dir} 是旧副本，和本仓库不一致：重新运行 scripts/install.sh`);
		}
	}
}

// 6. 中英文 README 同步：都存在、互相链接、二级标题数相同、指向的相对链接相同
const [enPath, zhPath] = ['README.md', 'README.zh-CN.md'].map((name) => join(root, name));
if (!existsSync(enPath) || !existsSync(zhPath)) {
	fail('README.md 和 README.zh-CN.md 必须都存在');
} else {
	const [en, zh] = [read(enPath), read(zhPath)];
	if (!en.includes('](README.zh-CN.md)')) fail('README.md：缺少指向 README.zh-CN.md 的语言切换链接');
	if (!zh.includes('](README.md)')) fail('README.zh-CN.md：缺少指向 README.md 的语言切换链接');
	const headings = (text) => (text.match(/^## /gm) ?? []).length;
	if (headings(en) !== headings(zh)) fail(`README.md 有 ${headings(en)} 个二级标题，README.zh-CN.md 有 ${headings(zh)} 个，两份要同步`);
	const links = (text) =>
		new Set(
			[...text.matchAll(/\]\(([^)\s#]+)[^)]*\)/g)]
				.map((m) => m[1])
				.filter((target) => !/^(https?:|mailto:)/.test(target) && !target.startsWith('README')),
		);
	const [enLinks, zhLinks] = [links(en), links(zh)];
	const onlyOne = [...enLinks].filter((l) => !zhLinks.has(l)).concat([...zhLinks].filter((l) => !enLinks.has(l)));
	if (onlyOne.length) fail(`README.md 和 README.zh-CN.md 的相对链接不一致：${onlyOne.join('、')}`);
}

if (errors.length) {
	for (const message of errors) console.error(`✗ ${message}`);
	console.error(`\n${errors.length} 个问题`);
	process.exit(1);
}
console.log(`✓ 仓库检查通过：${ownSkills.length} 个 skill，${mdFiles.length} 个 markdown 文件，清单里 ${inventory.size} 个 skill`);
if (checkInstalled) console.log(`✓ 本机安装完整：${skillsDir}`);
