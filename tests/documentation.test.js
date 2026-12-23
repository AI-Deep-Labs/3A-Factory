'use strict';

// UT-008: documentation validator (FR-011, DES-TEST-003). Every rule gets a failing
// fixture built in a throwaway temp copy of the documents, never in the real repo.
// The tests prove the validator catches these patterns; they do not prove that the
// documents are true. Node 18: only node:test, fs, os and path are used.

const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const validators = require('../scripts/validation');
const { validateDocumentation, countOnDisk } = require('../scripts/validation/documentation');

const ROOT = path.resolve(__dirname, '..');
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const NOTES = `release-notes/${VERSION}.md`;
const tmpDirs = [];

function makeTree() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3a-documentation-'));
  tmpDirs.push(dir);
  for (const f of ['package.json', 'package-lock.json', 'README.md', 'AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'CHANGELOG.md']) {
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  fs.cpSync(path.join(ROOT, '.agents'), path.join(dir, '.agents'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'docs'), path.join(dir, 'docs'), {
    recursive: true,
    filter: (src) => !src.startsWith(path.join(ROOT, 'docs', 'tasks'))
  });
  fs.mkdirSync(path.join(dir, 'release-notes'));
  fs.copyFileSync(path.join(ROOT, NOTES), path.join(dir, NOTES));
  return dir;
}

function edit(dir, rel, fn) {
  const file = path.join(dir, ...rel.split('/'));
  const before = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const after = fn(before);
  assert.notEqual(after, before, `fixture edit changed nothing in ${rel}`);
  fs.writeFileSync(file, after, 'utf8');
}

function appendTo(dir, rel, text) {
  edit(dir, rel, (t) => `${t}\n${text}\n`);
}

function replaceAll(text, from, to) {
  assert.ok(text.includes(from), `fixture text "${from}" not found`);
  return text.split(from).join(to);
}

function expectFail(dir, rule, fragment) {
  const r = validateDocumentation(dir);
  assert.equal(r.ok, false, `expected failure for ${rule}`);
  assert.equal(r.token, 'DOCUMENTATION_INVALID');
  const hit = r.details.filter((d) => d.startsWith(`${rule}:`) && (!fragment || d.includes(fragment)));
  assert.ok(hit.length > 0, `no ${rule} detail containing "${fragment || ''}" in:\n${r.details.join('\n')}`);
  return r;
}

function expectPass(dir) {
  const r = validateDocumentation(dir);
  assert.equal(r.ok, true, r.details.join('\n'));
  return r;
}

afterEach(() => {
  while (tmpDirs.length) fs.rmSync(tmpDirs.pop(), { recursive: true, force: true });
});

describe('clean tree', () => {
  it('passes on the real repository', () => {
    const r = validateDocumentation(ROOT);
    assert.equal(r.ok, true, r.details.join('\n'));
    assert.equal(r.token, 'DOCUMENTATION_VALID');
  });

  it('passes on an unmodified copy in a temp directory', () => {
    expectPass(makeTree());
  });

  it('is wired into index.js, validate-all.js and package.json', () => {
    assert.equal(typeof validators.validateDocumentation, 'function');
    const all = fs.readFileSync(path.join(ROOT, 'scripts/validation/validate-all.js'), 'utf8');
    assert.match(all, /validateDocumentation/);
    assert.match(all, /'documentation'/);
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    assert.match(pkg.scripts.test, /node --test tests\/documentation\.test\.js/);
    assert.equal(pkg.scripts.test.split('&&').filter((s) => /documentation\.test/.test(s)).length, 1);
    assert.doesNotMatch(pkg.scripts.ci, /documentation\.test/);
  });

  it('the real README, AGENTS.md and disk agree on the counts', () => {
    const disk = countOnDisk(ROOT);
    assert.ok(disk.skills > 0 && disk.commands > 0 && disk.agents > 0);
    assert.equal(disk.slash, disk.commands - 1);
    const agents = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
    assert.match(agents, new RegExp(`\\(${disk.skills} skills\\)`));
  });
});

describe('DOC_VERSION', () => {
  it('fails when package.json moves to another version', () => {
    const dir = makeTree();
    edit(dir, 'package.json', (t) => t.replace(`"version": "${VERSION}"`, '"version": "9.9.9"'));
    const r = expectFail(dir, 'DOC_VERSION', 'package-lock.json');
    expectFail(dir, 'DOC_VERSION', 'README.md: badge');
    expectFail(dir, 'DOC_VERSION', 'CHANGELOG.md');
    expectFail(dir, 'DOC_VERSION', 'release-notes/9.9.9.md: missing');
    assert.ok(r.details.length >= 4);
  });

  it('fails when only package-lock.json is stale', () => {
    const dir = makeTree();
    edit(dir, 'package-lock.json', (t) => t.replace(`"version": "${VERSION}"`, '"version": "4.0.0"'));
    expectFail(dir, 'DOC_VERSION', 'package-lock.json');
  });

  it('fails when the lock root package entry is stale', () => {
    const dir = makeTree();
    const lock = JSON.parse(fs.readFileSync(path.join(dir, 'package-lock.json'), 'utf8'));
    lock.packages[''].version = '4.0.0';
    fs.writeFileSync(path.join(dir, 'package-lock.json'), JSON.stringify(lock, null, 2));
    expectFail(dir, 'DOC_VERSION', 'packages[""]');
  });

  it('fails when the README badge shows an old version (the 4.0.1 staleness)', () => {
    const dir = makeTree();
    edit(dir, 'README.md', (t) => replaceAll(t, `version-${VERSION}-blue`, 'version-4.0.1-blue'));
    expectFail(dir, 'DOC_VERSION', 'badge says 4.0.1');
  });

  it('fails when the README does not link the current release notes', () => {
    const dir = makeTree();
    edit(dir, 'README.md', (t) => replaceAll(t, `release-notes/${VERSION}.md`, 'release-notes/4.2.2.md'));
    expectFail(dir, 'DOC_VERSION', `no link to release-notes/${VERSION}.md`);
  });

  it('fails when the CHANGELOG has no entry for the current version', () => {
    const dir = makeTree();
    edit(dir, 'CHANGELOG.md', (t) => t.replace(`## [${VERSION}]`, '## [4.2.2-draft]'));
    expectFail(dir, 'DOC_VERSION', 'CHANGELOG.md: newest entry');
  });

  it('fails when the release notes file is missing', () => {
    const dir = makeTree();
    fs.rmSync(path.join(dir, NOTES));
    expectFail(dir, 'DOC_VERSION', `${NOTES}: missing`);
  });

  it('fails when the release notes name another version', () => {
    const dir = makeTree();
    edit(dir, NOTES, (t) => replaceAll(t, VERSION, '4.2.2'));
    expectFail(dir, 'DOC_VERSION', `${NOTES}: first line`);
    expectFail(dir, 'DOC_VERSION', '"**Version:**" is 4.2.2');
  });
});

describe('DOC_COUNTS', () => {
  it('fails when AGENTS.md has the old skill count (21 skills)', () => {
    const dir = makeTree();
    const disk = countOnDisk(ROOT);
    edit(dir, 'AGENTS.md', (t) => t.replace(`${disk.skills} skills`, '21 skills'));
    expectFail(dir, 'DOC_COUNTS', `AGENTS.md:`);
    expectFail(dir, 'DOC_COUNTS', `says 21 skills, disk has ${disk.skills}`);
  });

  it('fails when AGENTS.md has the old command count (8 command files)', () => {
    const dir = makeTree();
    const disk = countOnDisk(ROOT);
    edit(dir, 'AGENTS.md', (t) => t.replace(`${disk.commands} command files`, '8 command files'));
    expectFail(dir, 'DOC_COUNTS', `says 8 command files, disk has ${disk.commands}`);
  });

  it('fails when AGENTS.md does not state a number at all', () => {
    const dir = makeTree();
    edit(dir, 'AGENTS.md', (t) => t.replace(/\(\d+ skills\)/, '(all skills)'));
    expectFail(dir, 'DOC_COUNTS', 'AGENTS.md: does not state the number of skills');
  });

  it('fails when the README count is wrong', () => {
    const dir = makeTree();
    const disk = countOnDisk(ROOT);
    edit(dir, 'README.md', (t) => t.replace(`${disk.skills} skill`, '24 skill'));
    expectFail(dir, 'DOC_COUNTS', 'README.md');
  });

  it('fails when the README subagent count is wrong', () => {
    const dir = makeTree();
    const disk = countOnDisk(ROOT);
    edit(dir, 'README.md', (t) => t.replace(`${disk.agents} persona subagent`, '5 persona subagent'));
    expectFail(dir, 'DOC_COUNTS', 'says 5 subagents');
  });

  it('fails when a skill directory is added on disk and the docs are not updated', () => {
    const dir = makeTree();
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'extra-skill'));
    fs.writeFileSync(path.join(dir, '.agents', 'skills', 'extra-skill', 'SKILL.md'), '---\nname: extra-skill\n---\n');
    expectFail(dir, 'DOC_COUNTS', 'disk has');
  });

  it('fails when a command file is added on disk', () => {
    const dir = makeTree();
    fs.writeFileSync(path.join(dir, '.agents', 'commands', 'extra.md'), '# extra\n');
    expectFail(dir, 'DOC_COUNTS', 'command files');
    expectFail(dir, 'DOC_COUNTS', 'slash commands');
  });

  it('fails when a persona file is added on disk', () => {
    const dir = makeTree();
    fs.writeFileSync(path.join(dir, '.agents', 'agents', 'extra.md'), '# extra\n');
    expectFail(dir, 'DOC_COUNTS', 'subagents');
  });

  it('does not count a skill folder without SKILL.md', () => {
    const dir = makeTree();
    fs.mkdirSync(path.join(dir, '.agents', 'skills', 'empty-folder'));
    expectPass(dir);
  });
});

describe('DOC_README_COMMIT', () => {
  it('fails when the old "no commit/push by default" line comes back', () => {
    const dir = makeTree();
    appendTo(dir, 'README.md', '- Không commit/push mặc định.');
    expectFail(dir, 'DOC_README_COMMIT', 'still says no commit/push by default');
  });

  it('fails when the README no longer says the release-manager commits locally', () => {
    const dir = makeTree();
    edit(dir, 'README.md', (t) => t.replace(/^.*commit local.*$/gm, '- Không có thông tin về commit.'));
    expectFail(dir, 'DOC_README_COMMIT', 'release-manager makes local commits');
  });

  it('fails when the README no longer says nothing is pushed', () => {
    const dir = makeTree();
    edit(dir, 'README.md', (t) => t.replace(/tự push hoặc merge/g, 'tự thao tác').replace(/push và merge do người dùng làm/g, 'xong'));
    expectFail(dir, 'DOC_README_COMMIT', 'nothing is pushed');
  });
});

describe('DOC_STALE_COMMIT and DOC_ROLES', () => {
  it('fails when spec-package.md lists auto-commit as a non-goal again', () => {
    const dir = makeTree();
    edit(dir, 'docs/architecture/spec-package.md', (t) => t.replace('- Auto-approve / auto-deploy.', '- Auto-approve / auto-deploy / auto-commit.'));
    expectFail(dir, 'DOC_STALE_COMMIT', 'docs/architecture/spec-package.md');
  });

  it('fails when a doc says only review marks a task done', () => {
    const dir = makeTree();
    appendTo(dir, 'docs/workflow.md', 'Lưu ý: chỉ review đánh dấu task `done`.');
    expectFail(dir, 'DOC_ROLES', 'docs/workflow.md');
  });

  it('fails when a doc says review alone marks tasks', () => {
    const dir = makeTree();
    appendTo(dir, 'docs/commands.md', 'Review alone marks tasks done.');
    expectFail(dir, 'DOC_ROLES', 'docs/commands.md');
  });
});

describe('DOC_FOREIGN_PATH', () => {
  for (const [file, text] of [
    ['AGENTS.md', 'Never edit `Libraries/` or `Presentation/` yourself.'],
    ['README.md', 'Ví dụ: sửa Plugins/Payments/Foo.cs'],
    ['docs/commands.md', 'Sửa tệp trong Libraries/Core.'],
    ['CLAUDE.md', 'Do not touch Presentation/Views.']
  ]) {
    it(`fails when ${file} carries an example path of another project`, () => {
      const dir = makeTree();
      appendTo(dir, file, text);
      expectFail(dir, 'DOC_FOREIGN_PATH', file);
    });
  }

  it('does not fire on words that merely end like a path', () => {
    const dir = makeTree();
    appendTo(dir, 'docs/workflow.md', 'Xem MyPlugins/ và NotLibraries/ là tên khác.');
    expectPass(dir);
  });
});

describe('DOC_PLATFORM_TOOLS', () => {
  it('fails on the AC-009 defect: invoke_subagent named as a native tool for Gemini and Claude', () => {
    const dir = makeTree();
    appendTo(dir, 'docs/architecture/v4-subagent-orchestration.md', '- **Native Sub-agents (Gemini/Claude):** Sử dụng Native Tool `invoke_subagent`.');
    expectFail(dir, 'DOC_PLATFORM_TOOLS', 'invoke_subagent');
  });

  for (const name of ['ask_question', 'edit_file', 'write_file', 'replace_file_content', 'write_to_file', 'AskUserQuestion']) {
    it(`fails when docs/approvals.md names ${name}`, () => {
      const dir = makeTree();
      appendTo(dir, 'docs/approvals.md', `Hỏi người dùng bằng tool ${name} của nền tảng.`);
      expectFail(dir, 'DOC_PLATFORM_TOOLS', name);
    });
  }

  it('fails on a backticked common tool name (`Agent`)', () => {
    const dir = makeTree();
    appendTo(dir, 'README.md', 'Giao việc bằng `Agent`.');
    expectFail(dir, 'DOC_PLATFORM_TOOLS', 'Agent');
  });

  it('does not fire on ordinary words (Agent, agent, Write as plain text)', () => {
    const dir = makeTree();
    appendTo(dir, 'docs/workflow.md', 'Agent hỏi xác nhận. Write the report. Edit the file. subagent_type là khái niệm khác.');
    expectPass(dir);
  });

  it('does not scan dated history: CHANGELOG, release notes and docs/evaluations', () => {
    const dir = makeTree();
    appendTo(dir, 'CHANGELOG.md', 'Cũ: `write_to_file`, `replace_file_content`, invoke_subagent.');
    appendTo(dir, NOTES, 'Antigravity: `edit_file`, `write_file`, `replace_file_content`, `write_to_file`.');
    appendTo(dir, 'docs/evaluations/v3-architect-evaluation.md', 'qua `invoke_subagent` tool');
    expectPass(dir);
  });

  it('does not scan the table itself (.agents/rules/agent-mode.md is not a doc here)', () => {
    const dir = makeTree();
    const hub = fs.readFileSync(path.join(dir, '.agents', 'rules', 'agent-mode.md'), 'utf8');
    assert.ok(hub.includes('invoke_subagent'));
    expectPass(dir);
  });
});

describe('DOC_RELEASE_NOTES', () => {
  const cases = [
    ['the upgrade section', (t) => t.replace(/^#+ .*nâng cấp.*$/gim, '## Phần khác'), 'an upgrade section'],
    ['the upgrade command', (t) => replaceAll(t, `3a-factory@${VERSION}`, '3a-factory'), 'the upgrade command'],
    ['the ROLLBACK WARNING paragraph', (t) => replaceAll(t, 'ROLLBACK WARNING', 'Ghi chú'), 'ROLLBACK WARNING'],
    ['the --force reset of spec_config.json in the rollback paragraph', (t) => replaceAll(replaceAll(t, 'spec_config.json', 'cấu hình'), '--force', '-f'), 'rollback detail'],
    ['the raw.md note', (t) => replaceAll(t, 'raw.md', 'yêu cầu thô'), 'raw.md is committed'],
    ['the way to avoid committing the package (gitignore, docs_root)', (t) => replaceAll(replaceAll(t, 'gitignore', 'tệp ignore'), 'docs_root', 'thư mục ngoài'), 'raw.md is committed'],
    ['COMMIT_BLOCKED', (t) => replaceAll(t, 'COMMIT_BLOCKED', 'lỗi commit'), 'COMMIT_BLOCKED'],
    ['the ST-005 limit', (t) => replaceAll(t, 'ST-005', 'ST-xxx'), 'ST-005'],
    ['the Node 18 mention', (t) => replaceAll(t, 'Node 18', 'Node cũ'), 'ST-005'],
    ['the installer preserved behaviour', (t) => replaceAll(t, 'preserved', 'ok'), 'preserved']
  ];
  for (const [label, fn, fragment] of cases) {
    it(`fails when the release notes lose ${label}`, () => {
      const dir = makeTree();
      edit(dir, NOTES, fn);
      expectFail(dir, 'DOC_RELEASE_NOTES', fragment);
    });
  }

  it('passes the real release notes', () => {
    const r = validateDocumentation(ROOT);
    assert.deepEqual(r.details.filter((d) => d.startsWith('DOC_RELEASE_NOTES')), []);
  });
});

describe('details format', () => {
  it('each detail starts with a rule id and names a file', () => {
    const dir = makeTree();
    edit(dir, 'README.md', (t) => replaceAll(t, `version-${VERSION}-blue`, 'version-1.0.0-blue'));
    const r = validateDocumentation(dir);
    for (const d of r.details) assert.match(d, /^DOC_[A-Z_]+: [^:]+/);
  });
});
