'use strict';

// UT-006: instruction consistency validator. Every rule gets a failing fixture
// built in a throwaway temp copy of the instruction files, never in the real repo.

const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const validators = require('../scripts/validation');
const {
  validateInstructionConsistency,
  DISTINCTIVE_TOOLS
} = require('../scripts/validation/instruction-consistency');

const ROOT = path.resolve(__dirname, '..');
const tmpDirs = [];

function makeTree() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3a-consistency-'));
  tmpDirs.push(dir);
  for (const f of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md']) {
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  fs.cpSync(path.join(ROOT, '.agents'), path.join(dir, '.agents'), { recursive: true });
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

function run(dir) {
  return validateInstructionConsistency(dir);
}

function expectFail(dir, rule, fragment) {
  const r = run(dir);
  assert.equal(r.ok, false, `expected failure for ${rule}`);
  assert.equal(r.token, 'INSTRUCTION_CONSISTENCY_FAILED');
  const hit = r.details.filter((d) => d.startsWith(`${rule}:`) && (!fragment || d.includes(fragment)));
  assert.ok(hit.length > 0, `no ${rule} detail containing "${fragment || ''}" in:\n${r.details.join('\n')}`);
  return r;
}

function expectPass(dir) {
  const r = run(dir);
  assert.equal(r.ok, true, r.details.join('\n'));
  return r;
}

afterEach(() => {
  while (tmpDirs.length) fs.rmSync(tmpDirs.pop(), { recursive: true, force: true });
});

describe('clean tree', () => {
  it('passes on the real repository', () => {
    const r = validateInstructionConsistency(ROOT);
    assert.equal(r.ok, true, r.details.join('\n'));
    assert.equal(r.token, 'INSTRUCTION_CONSISTENCY_PASSED');
  });

  it('passes on an unmodified copy in a temp directory', () => {
    expectPass(makeTree());
  });

  it('is wired into index.js and validate-all.js', () => {
    assert.equal(typeof validators.validateInstructionConsistency, 'function');
    const all = fs.readFileSync(path.join(ROOT, 'scripts/validation/validate-all.js'), 'utf8');
    assert.match(all, /instruction-consistency/);
    assert.match(all, /validateInstructionConsistency/);
  });
});

describe('platform tool names (AC-009)', () => {
  for (const name of DISTINCTIVE_TOOLS) {
    it(`catches ${name} outside the table`, () => {
      const dir = makeTree();
      appendTo(dir, '.agents/skills/develop/SKILL.md', `Use ${name} to do it.`);
      expectFail(dir, 'PLATFORM_TOOLS', name);
    });
  }

  it('catches each tool name in a context file too', () => {
    const dir = makeTree();
    appendTo(dir, 'CLAUDE.md', 'Delegate with `invoke_subagent`.');
    expectFail(dir, 'PLATFORM_TOOLS', 'CLAUDE.md');
  });

  it('catches all four Antigravity edit names outside the table, even inside the hub file', () => {
    const dir = makeTree();
    appendTo(dir, '.agents/rules/agent-mode.md', 'Prefer edit_file and write_file, or replace_file_content and write_to_file.');
    const r = run(dir);
    for (const n of ['edit_file', 'write_file', 'replace_file_content', 'write_to_file']) {
      assert.ok(r.details.some((d) => d.includes(`"${n}"`)), `${n} not caught`);
    }
  });

  for (const name of ['Agent', 'Edit', 'Write']) {
    it(`catches backticked \`${name}\` outside the table`, () => {
      const dir = makeTree();
      appendTo(dir, '.agents/skills/qa/SKILL.md', `Call \`${name}\` now.`);
      expectFail(dir, 'PLATFORM_TOOLS', name);
    });
  }

  it('does not flag plain common words, bold Agent, or Write `raw.md`', () => {
    const dir = makeTree();
    appendTo(
      dir,
      '.agents/skills/qa/SKILL.md',
      ['**Agent** mode stays on.', 'Write `raw.md` first, then Edit the notes.', 'The Agent writes. Write access is limited.', 'Run `Agent Smith` and `Edit file`.'].join('\n')
    );
    expectPass(dir);
  });

  it('does not flag the table itself (both Antigravity families)', () => {
    const hub = fs.readFileSync(path.join(ROOT, AGENT_MODE_REL), 'utf8');
    for (const n of ['edit_file', 'write_file', 'replace_file_content', 'write_to_file', 'invoke_subagent', 'ask_question', 'AskUserQuestion']) {
      assert.ok(hub.includes(n), `${n} should be in the real table`);
    }
    expectPass(makeTree());
  });

  it('fails when a marker is missing or duplicated', () => {
    const a = makeTree();
    edit(a, AGENT_MODE_REL, (t) => t.replace('<!-- platform-tools:start -->', ''));
    expectFail(a, 'PLATFORM_TOOLS', 'exactly one');
    const b = makeTree();
    appendTo(b, AGENT_MODE_REL, '<!-- platform-tools:end -->');
    expectFail(b, 'PLATFORM_TOOLS', 'exactly one');
  });

  it('fails when a table cell loses a name from DES-API-001', () => {
    const dir = makeTree();
    edit(dir, AGENT_MODE_REL, (t) => t.replace(', `write_to_file` (CLI docs)', ' (CLI docs)'));
    expectFail(dir, 'PLATFORM_TOOLS', 'Antigravity cell');
  });

  it('fails when a name sits in the wrong column', () => {
    const dir = makeTree();
    edit(dir, AGENT_MODE_REL, (t) => t.replace('| Delegate | `Agent` |', '| Delegate | `invoke_subagent` |'));
    expectFail(dir, 'PLATFORM_TOOLS', 'Claude Code cell');
  });

  it('fails when the last column names a tool', () => {
    const dir = makeTree();
    edit(dir, AGENT_MODE_REL, (t) => t.replace('use the platform\'s existing subagent mechanism', '`spawn_agent`'));
    expectFail(dir, 'PLATFORM_TOOLS', 'last column');
  });
});

const AGENT_MODE_REL = '.agents/rules/agent-mode.md';

describe('role wording (AC-008, BR-001 via § 5.10)', () => {
  const bad = [
    ['ONLY_REVIEW_MAY_MARK', 'Only `review` may mark a task done.'],
    ['REVIEW_ALONE_MARKS', 'Review alone marks tasks as done.'],
    ['REVIEWER_MARKS_DONE_OR_MANIFEST', 'The reviewer marks the task done after reading.'],
    ['REVIEWER_MARKS_DONE_OR_MANIFEST', 'Reviewer writes manifest.yaml with the result.'],
    ['NON_PM_WRITES_MANIFEST', 'The developer updates manifest.yaml when finished.'],
    ['NON_PM_WRITES_MANIFEST', 'release-manager writes manifest.yaml after commit.'],
    ['NON_RM_COMMITS', 'The PM runs the commit after review.'],
    ['NON_RM_COMMITS', 'developer makes a git commit per task.'],
    ['PM_COMMITS', 'PM commits the package at the end.'],
    ['ROLE_PUSHES_OR_MERGES', 'release-manager pushes the branch.'],
    ['ROLE_PUSHES_OR_MERGES', 'The PM may merge the branch.'],
    ['MARK_TASK_DONE_BY_OTHER', 'The developer marks the task done.']
  ];
  for (const [rule, sentence] of bad) {
    it(`catches: ${sentence}`, () => {
      const dir = makeTree();
      appendTo(dir, '.agents/skills/develop/SKILL.md', sentence);
      expectFail(dir, 'ROLES', rule);
    });
  }

  it('catches the two known-bad phrases even in a table cell', () => {
    const dir = makeTree();
    appendTo(dir, '.agents/commands/deploy.md', '| x | only review may mark done |');
    const r = run(dir);
    assert.ok(r.details.some((d) => d.includes('ONLY_REVIEW_MAY_MARK_DONE')));
  });

  it('does not flag legitimate prohibitions and the real § 5.10 wording', () => {
    const dir = makeTree();
    appendTo(
      dir,
      '.agents/skills/develop/SKILL.md',
      [
        'The reviewer must not mark a task done and never writes manifest.yaml.',
        'Do not let the developer update manifest.yaml; PM writes it.',
        'Reviewer returns `PASSED` or `FAILED`; PM marks the task done.',
        'The PM does not push or merge.'
      ].join('\n')
    );
    expectPass(dir);
  });

  it('catches tasks.<TASK_ID>.status without the tasks.md explanation', () => {
    const dir = makeTree();
    appendTo(dir, '.agents/skills/develop/SKILL.md', '\n\nSet `tasks.<TASK_ID>.status` to done.\n\nNext paragraph.\n');
    expectFail(dir, 'ROLES', 'tasks.<TASK_ID>.status');
  });

  it('catches a lost § 5.10 row in the contract', () => {
    const dir = makeTree();
    edit(dir, '.agents/contracts/spec-package.md', (t) => t.replace('`PASSED` or `FAILED` with findings', 'a verdict with findings'));
    expectFail(dir, 'ROLES', '§ 5.10 table');
  });

  it('catches a project-manager command that copies the routing table back', () => {
    const dir = makeTree();
    appendTo(dir, '.agents/commands/project-manager.md', '| Package state | Condition | Next skill | Subagent |\n|---|---|---|---|');
    expectFail(dir, 'ROLES', 'copy of the PM routing table');
  });
});

describe('artifact lists (AC-006)', () => {
  it('catches discovery.md under a Mandatory list', () => {
    const dir = makeTree();
    edit(dir, '.agents/skills/design/SKILL.md', (t) => t.replace('Mandatory:\n', 'Mandatory:\n- `discovery.md`\n'));
    expectFail(dir, 'ARTIFACTS', 'Mandatory');
  });

  it('catches discovery.md described as required or as a blocker', () => {
    const a = makeTree();
    appendTo(a, '.agents/skills/spec/SKILL.md', '`discovery.md` is required before design.');
    expectFail(a, 'ARTIFACTS', 'required or blocking');
    const b = makeTree();
    appendTo(b, '.agents/skills/analyze/SKILL.md', 'A missing discovery.md is a blocker for analysis.');
    expectFail(b, 'ARTIFACTS', 'required or blocking');
  });

  it('does not flag the existing optional wording', () => {
    const dir = makeTree();
    appendTo(dir, '.agents/skills/spec/SKILL.md', '`discovery.md` is optional; a missing file is never a blocker.');
    expectPass(dir);
  });

  it('catches a contract Required/Optional row that disagrees', () => {
    const a = makeTree();
    edit(a, '.agents/contracts/spec-package.md', (t) => t.replace('| Optional | `discovery`, `spec_review` |', '| Optional | `spec_review` |'));
    expectFail(a, 'ARTIFACTS', 'Optional artifact keys');
    const b = makeTree();
    edit(b, '.agents/contracts/spec-package.md', (t) => t.replace('| Required | `raw`, `analysis`,', '| Required | `raw`, `discovery`, `analysis`,'));
    expectFail(b, 'ARTIFACTS', 'Required artifact keys');
  });

  it('catches discovery.md losing its optional mark in the contract tree', () => {
    const dir = makeTree();
    edit(dir, '.agents/contracts/spec-package.md', (t) => t.replace('discovery.md          (optional)', 'discovery.md'));
    expectFail(dir, 'ARTIFACTS', 'package structure');
  });

  it('catches a schema whose required list includes discovery', () => {
    const dir = makeTree();
    edit(dir, '.agents/schemas/spec-package-manifest.schema.json', (t) => {
      const s = JSON.parse(t);
      s.properties.artifacts.required.push('discovery');
      return JSON.stringify(s, null, 2);
    });
    expectFail(dir, 'ARTIFACTS', 'artifacts.required');
  });

  it('catches a schema with an extra or missing artifact property', () => {
    const dir = makeTree();
    edit(dir, '.agents/schemas/spec-package-manifest.schema.json', (t) => {
      const s = JSON.parse(t);
      delete s.properties.artifacts.properties.spec_review;
      return JSON.stringify(s, null, 2);
    });
    expectFail(dir, 'ARTIFACTS', 'artifacts.properties');
  });

  it('catches a manifest template with a missing artifact key', () => {
    const dir = makeTree();
    edit(dir, '.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml', (t) => t.replace(/ {2}spec_review: spec-review\.md\r?\n/, ''));
    expectFail(dir, 'ARTIFACTS', 'SPEC-PACKAGE-MANIFEST-template');
  });

  it('reports a missing optional note as an advisory note, not a failure', () => {
    const r = validateInstructionConsistency(ROOT);
    assert.equal(r.ok, true);
    assert.ok(Array.isArray(r.notes));
  });
});

describe('skill to subagent map (AC-010)', () => {
  const SUB = '.agents/configs/subagents.json';
  function editMap(dir, fn) {
    edit(dir, SUB, (t) => {
      const m = JSON.parse(t);
      fn(m);
      return JSON.stringify(m, null, 2);
    });
  }

  it('catches spec dropped from every subagent', () => {
    const dir = makeTree();
    editMap(dir, (m) => {
      m.architect.mapped_skills = m.architect.mapped_skills.filter((s) => s !== 'spec');
    });
    const r = run(dir);
    assert.equal(r.ok, false);
    assert.ok(r.details.some((d) => d.includes('"spec" has no subagent')));
  });

  it('catches a skill assigned to two subagents', () => {
    const dir = makeTree();
    editMap(dir, (m) => m.developer.mapped_skills.push('spec'));
    expectFail(dir, 'SUBAGENTS', 'more than one subagent');
  });

  it('catches a mapped skill that does not exist', () => {
    const dir = makeTree();
    editMap(dir, (m) => m.developer.mapped_skills.push('ghost-skill'));
    expectFail(dir, 'SUBAGENTS', 'ghost-skill');
  });

  it('catches a missing persona file', () => {
    const dir = makeTree();
    editMap(dir, (m) => {
      m.qa_engineer.persona_path = '.agents/agents/nobody.md';
    });
    expectFail(dir, 'SUBAGENTS', 'persona_path');
  });

  it('catches a route row naming an unknown subagent', () => {
    const dir = makeTree();
    edit(dir, '.agents/skills/project-manager/SKILL.md', (t) => t.replace('| `spec-review` | `reviewer` |', '| `spec-review` | `auditor` |'));
    expectFail(dir, 'SUBAGENTS', 'auditor');
  });

  it('catches a routed skill that the named subagent does not own', () => {
    const dir = makeTree();
    edit(dir, '.agents/skills/project-manager/SKILL.md', (t) => t.replace('| `spec` | `architect` |', '| `spec` | `developer` |'));
    expectFail(dir, 'SUBAGENTS', 'does not map it there');
  });

  it('catches a skill folder with no owner and not in the PM does-not-route list', () => {
    const dir = makeTree();
    fs.mkdirSync(path.join(dir, '.agents/skills/orphan'));
    fs.writeFileSync(path.join(dir, '.agents/skills/orphan/SKILL.md'), '---\nname: orphan\ndescription: x\n---\n', 'utf8');
    expectFail(dir, 'SUBAGENTS', 'orphan');
  });

  it('catches a skill both owned and listed as not routed', () => {
    const dir = makeTree();
    editMap(dir, (m) => m.developer.mapped_skills.push('handoff'));
    expectFail(dir, 'SUBAGENTS', 'handoff');
  });

  it('catches a PM routing table with the spec row removed', () => {
    const dir = makeTree();
    edit(dir, '.agents/skills/project-manager/SKILL.md', (t) =>
      t
        .split('\n')
        .filter((l) => !/^\| `analyzed`, `specifying` \| `requirements.md` is `ready`/.test(l))
        .join('\n')
    );
    expectFail(dir, 'SUBAGENTS', 'never routes "spec"');
  });
});

describe('destructive git advice (BR-001, AC-012)', () => {
  it('catches reset --hard, git clean, git add -A and discard outside a prohibition', () => {
    for (const [text, id] of [
      ['Run `git reset --hard` to start over.', 'reset --hard'],
      ['Run git clean -fd to tidy up.', 'git clean'],
      ['Stage with git add -A first.', 'git add -A'],
      ['You can discard the local edits.', 'discard']
    ]) {
      const dir = makeTree();
      appendTo(dir, '.agents/skills/develop/SKILL.md', text);
      expectFail(dir, 'DESTRUCTIVE_GIT', id);
    }
  });

  it('allows the same text on a Never or Do not line', () => {
    const dir = makeTree();
    appendTo(
      dir,
      '.agents/skills/develop/SKILL.md',
      ['Never run `git reset --hard` or git clean.', 'Do not use git add -A and do not discard changes.'].join('\n')
    );
    expectPass(dir);
  });
});

describe('fixtures stay out of the real repository', () => {
  it('the real tree is still clean after the fixtures ran', () => {
    expectPass(ROOT);
    assert.equal(tmpDirs.length, 0, 'earlier fixtures should be cleaned');
  });

  it('removes its temp directories', () => {
    const dir = makeTree();
    assert.ok(fs.existsSync(dir));
    tmpDirs.splice(tmpDirs.indexOf(dir), 1);
    fs.rmSync(dir, { recursive: true, force: true });
    assert.equal(fs.existsSync(dir), false);
  });
});

describe('path resolution block (FR-009, FR-013)', () => {
  const PATH_START = '<!-- path-resolution:start -->';
  const PATH_END = '<!-- path-resolution:end -->';

  function canonicalBlock(dir) {
    const contract = fs
      .readFileSync(path.join(dir, '.agents/contracts/spec-package.md'), 'utf8')
      .replace(/\r\n/g, '\n');
    const start = contract.indexOf(PATH_START);
    const end = contract.indexOf(PATH_END) + PATH_END.length;
    assert.ok(start !== -1 && end !== -1, 'contract must carry the canonical block');
    return contract.slice(start, end);
  }

  it('desyncing the canonical block in one skill fails (nghĩa vụ chứng minh 2)', () => {
    const dir = makeTree();
    edit(dir, '.agents/skills/develop/SKILL.md', (t) =>
      t.replace(
        'Follow contract § 5.9. Every skill that carries this block carries it byte-for-byte; do not reword it here.',
        'Follow contract § 5.9 (see above). Every skill that carries this block carries it byte-for-byte; do not reword it here.'
      )
    );
    expectFail(dir, 'PATH_RESOLUTION', 'develop/SKILL.md');
  });

  it('deleting the block entirely from one of the 22 skills fails', () => {
    const dir = makeTree();
    edit(dir, '.agents/skills/qa/SKILL.md', (t) => {
      const start = t.indexOf(PATH_START);
      const end = t.indexOf(PATH_END) + PATH_END.length;
      assert.ok(start !== -1 && end !== -1, 'qa/SKILL.md must carry the block before it can be deleted');
      return t.slice(0, start) + t.slice(end);
    });
    expectFail(dir, 'PATH_RESOLUTION', 'qa/SKILL.md');
  });

  it('adding the block to a skill outside the 22-list (caveman) fails', () => {
    const dir = makeTree();
    const block = canonicalBlock(dir);
    appendTo(dir, '.agents/skills/caveman/SKILL.md', block);
    expectFail(dir, 'PATH_RESOLUTION', 'caveman/SKILL.md');
  });

  it('removing a token from the § 5.8 ownership matrix fails (FAILURE_TOKEN)', () => {
    const dir = makeTree();
    edit(dir, '.agents/contracts/spec-package.md', (t) =>
      t.replace('| `PROJECTS_NOT_SET` | user / platform engineer |\n', '')
    );
    expectFail(dir, 'FAILURE_TOKEN', 'PROJECTS_NOT_SET');
  });

  it('UT-011: removing "Remove trailing slash" from the block inside the contract fails PATH_RESOLUTION (bước 0)', () => {
    const dir = makeTree();
    edit(dir, '.agents/contracts/spec-package.md', (t) =>
      t.split('Remove trailing slash').join('(trailing slash kept as-is)')
    );
    expectFail(dir, 'PATH_RESOLUTION', 'Remove trailing slash');
  });

  it('UT-011: removing "create it recursively if not exists" from the block inside the contract fails PATH_RESOLUTION (bước 0)', () => {
    const dir = makeTree();
    edit(dir, '.agents/contracts/spec-package.md', (t) =>
      t.split('create it recursively if not exists').join('(leave it to the user to create)')
    );
    expectFail(dir, 'PATH_RESOLUTION', 'create it recursively');
  });

  it('UT-012: a hardcoded docs/tasks/REQ- line outside the block in a skill with no allowlist entry (design) fails; triage and handoff stay clean unmodified', () => {
    const dir = makeTree();
    appendTo(dir, '.agents/skills/design/SKILL.md', 'See `docs/tasks/REQ-000001-example/design.md` for context.');
    const r = expectFail(dir, 'PATH_RESOLUTION', 'hardcoded package path outside the canonical block');
    assert.ok(
      r.details.some((d) => d.startsWith('PATH_RESOLUTION:') && d.includes('design/SKILL.md')),
      'failure must point at design/SKILL.md'
    );
    assert.ok(
      !r.details.some((d) => d.includes('triage/SKILL.md') || d.includes('handoff/SKILL.md')),
      'triage and handoff must stay clean with their own unmodified content'
    );
  });

  it('a clean tree passes', () => {
    expectPass(makeTree());
  });
});
