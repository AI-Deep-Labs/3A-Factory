'use strict';

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function install(cwd, extraArgs = [], env = {}) {
  return execFileSync(
    process.execPath,
    ['scripts/install.js', '--cwd', cwd, ...extraArgs, '--json'],
    { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } }
  );
}

/** Simulate npm/npx lifecycle: no --cwd; target comes from INIT_CWD (like real postinstall). */
function installAsNpmLifecycle(initCwd, lifecycle = 'postinstall', extraArgs = [], env = {}) {
  return execFileSync(process.execPath, ['scripts/install.js', ...extraArgs, '--json'], {
    cwd: ROOT,
    encoding: 'utf8',
    env: {
      ...process.env,
      ...env,
      npm_lifecycle_event: lifecycle,
      INIT_CWD: initCwd
    }
  });
}

function listAgentMarkers(dir) {
  return {
    shared: fs.existsSync(path.join(dir, 'AGENTS.md')),
    gemini: fs.existsSync(path.join(dir, 'GEMINI.md')),
    claude: fs.existsSync(path.join(dir, 'CLAUDE.md')),
    geminiDir: fs.existsSync(path.join(dir, '.gemini')),
    claudeDir: fs.existsSync(path.join(dir, '.claude')),
    cursorDir: fs.existsSync(path.join(dir, '.cursor'))
  };
}

describe('installer smoke', () => {
  before(() => {
    execFileSync(process.execPath, ['scripts/build.js'], { cwd: ROOT, stdio: 'pipe' });
  });

  for (const agent of ['claude', 'gemini', 'cursor']) {
    it(`installs ${agent}`, () => {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `3a-${agent}-`));
      const out = install(tmp, [`--agent=${agent}`, '--apply']);
      const report = JSON.parse(out);
      assert.equal(report.result, 'INSTALL_PASSED');
      assert.ok(fs.existsSync(path.join(tmp, 'AGENTS.md')));
      assert.ok(fs.existsSync(path.join(tmp, '.agents/contracts/spec-package.md')));
      assert.ok(fs.existsSync(path.join(tmp, '.agents/schemas/spec-package-manifest.schema.json')));
      assert.ok(fs.existsSync(path.join(tmp, '.agents/rules/agent-mode.md')));
      const agentMode = fs.readFileSync(path.join(tmp, '.agents/rules/agent-mode.md'), 'utf8');
      assert.match(agentMode, /No Internal Planning Mode/);
      assert.match(agentMode, /No Hidden Artifacts/);
      assert.match(agentMode, /When these rules apply/);
      assert.match(agentMode, /When these rules do NOT apply/);
      const agentsMd = fs.readFileSync(path.join(tmp, 'AGENTS.md'), 'utf8');
      assert.match(agentsMd, /\.agents\/rules\/agent-mode\.md/);
      assert.match(agentsMd, /Intent gate/);
      assert.ok(!fs.existsSync(path.join(tmp, 'docs', 'tasks')));
      assert.ok(!fs.existsSync(path.join(tmp, '.specs')));
      assert.ok(!fs.existsSync(path.join(tmp, '.3a-factory')));
      assert.ok(fs.existsSync(path.join(tmp, 'docs')));
      assert.ok(!fs.existsSync(path.join(tmp, 'docs/decisions')));
      assert.ok(!fs.existsSync(path.join(tmp, 'docs/misc')));
      if (agent === 'claude') {
        const claudeMd = fs.readFileSync(path.join(tmp, 'CLAUDE.md'), 'utf8');
        assert.match(claudeMd, /\.agents\/rules\/agent-mode\.md/);
        assert.ok(fs.existsSync(path.join(tmp, '.claude/skills/develop/SKILL.md')));
        assert.ok(!fs.existsSync(path.join(tmp, '.claude/skills/plan')));
        const pmClaude = fs.readFileSync(path.join(tmp, '.claude/commands/project-manager.md'), 'utf8');
        assert.match(pmClaude, /MANDATORY PM MODE/);
        assert.match(pmClaude, /Session orchestration/);
        const onboardingClaude = fs.readFileSync(path.join(tmp, '.claude/commands/onboarding.md'), 'utf8');
        assert.match(onboardingClaude, /# Onboarding/);
      }
      if (agent === 'gemini') {
        const geminiMd = fs.readFileSync(path.join(tmp, 'GEMINI.md'), 'utf8');
        assert.match(geminiMd, /\.agents\/rules\/agent-mode\.md/);
        assert.ok(fs.existsSync(path.join(tmp, '.gemini/commands/project-manager.toml')));
        assert.ok(fs.existsSync(path.join(tmp, '.agents/skills/converge/SKILL.md')));
        assert.ok(!fs.existsSync(path.join(tmp, '.gemini/skills')));
        const toml = fs.readFileSync(path.join(tmp, '.gemini/commands/onboarding.toml'), 'utf8');
        assert.match(toml, /^description = "/);
        assert.match(toml, /# Onboarding/);
        const pmGemini = fs.readFileSync(path.join(tmp, '.gemini/commands/project-manager.toml'), 'utf8');
        assert.match(pmGemini, /MANDATORY PM MODE/);
      }
      if (agent === 'cursor') {
        const workflow = fs.readFileSync(path.join(tmp, '.cursor/rules/ai-workflow.mdc'), 'utf8');
        assert.match(workflow, /\.agents\/rules\/agent-mode\.md/);
        assert.ok(fs.existsSync(path.join(tmp, '.cursor/rules/ai-workflow.mdc')));
        assert.ok(fs.existsSync(path.join(tmp, '.cursor/rules/project-manager.mdc')));
        assert.ok(fs.existsSync(path.join(tmp, '.agents/skills/tasks/SKILL.md')));
        assert.ok(!fs.existsSync(path.join(tmp, '.cursor/skills')));
        assert.ok(!fs.existsSync(path.join(tmp, '.cursor/commands')));
        const rule = fs.readFileSync(path.join(tmp, '.cursor/rules/onboarding.mdc'), 'utf8');
        assert.match(rule, /description: "/);
        assert.match(rule, /globs: \*/);
        assert.match(rule, /alwaysApply: false/);
        assert.match(rule, /# Onboarding/);
        assert.doesNotMatch(rule, /^name: onboarding$/m);
        const pmRule = fs.readFileSync(path.join(tmp, '.cursor/rules/project-manager.mdc'), 'utf8');
        assert.match(pmRule, /MANDATORY PM MODE/);
        assert.match(pmRule, /Slash invocation \(mandatory\)/);
        const shared = fs.readFileSync(path.join(tmp, '.agents/skills/triage/SKILL.md'), 'utf8');
        assert.match(shared, /^---\r?\nname: triage\r?\n/);
        assert.match(shared, /argument-hint:/);
        const pmSkill = fs.readFileSync(path.join(tmp, '.agents/skills/project-manager/SKILL.md'), 'utf8');
        assert.match(pmSkill, /AUTO-ACTIVATE/);
        assert.match(pmSkill, /DO NOT activate/);
        assert.match(pmSkill, /### Intent gate/);
        assert.doesNotMatch(pmSkill, /^disable-model-invocation:\s*true$/m);
      }
    });
  }

  it('second install is idempotent (unchanged)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-idem-'));
    install(tmp, ['--agent=cursor', '--apply']);
    const out2 = install(tmp, ['--agent=cursor', '--apply']);
    const report = JSON.parse(out2);
    assert.equal(report.result, 'INSTALL_PASSED');
    assert.ok(report.unchangedFiles.length > 0);
    assert.equal(report.updatedFiles.length, 0);
    assert.equal(report.installedFiles.length, 0);
  });

  it('detects conflict without --force', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-conflict-'));
    install(tmp, ['--agent=claude', '--apply']);
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# customized\n', 'utf8');
    let report;
    try {
      install(tmp, ['--agent=claude', '--apply']);
      assert.fail('expected conflict exit');
    } catch (err) {
      report = JSON.parse(String(err.stdout || ''));
    }
    assert.equal(report.result, 'INSTALL_CONFLICT');
    assert.ok(report.conflicts.includes('AGENTS.md'));
  });

  it('force creates backup', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-force-'));
    install(tmp, ['--agent=claude', '--apply']);
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# customized\n', 'utf8');
    const out = install(tmp, ['--agent=claude', '--apply', '--force']);
    const report = JSON.parse(out);
    assert.equal(report.result, 'INSTALL_PASSED');
    assert.ok(report.backups.length >= 1);
  });

  it('rejects invalid target', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-bad-'));
    assert.throws(() => install(tmp, ['--agent=nope']));
  });

  it('dry-run does not write files', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-dry-'));
    const out = install(tmp, ['--agent=cursor', '--dry-run']);
    const report = JSON.parse(out);
    assert.equal(report.result, 'INSTALL_DRY_RUN');
    assert.ok(!fs.existsSync(path.join(tmp, 'AGENTS.md')));
  });
});

describe('installer npx/postinstall regression', () => {
  before(() => {
    execFileSync(process.execPath, ['scripts/build.js'], { cwd: ROOT, stdio: 'pipe' });
  });

  it('skips scaffolding during npm postinstall with INIT_CWD (no --agent)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-life-post-'));
    const out = installAsNpmLifecycle(tmp, 'postinstall');
    const report = JSON.parse(out);
    assert.equal(report.result, 'INSTALL_SKIPPED_LIFECYCLE');
    assert.equal(report.lifecycle, 'postinstall');
    assert.deepEqual(listAgentMarkers(tmp), {
      shared: false,
      gemini: false,
      claude: false,
      geminiDir: false,
      claudeDir: false,
      cursorDir: false
    });
  });

  it('npx simulation: postinstall must not install all agents; CLI --agent=gemini installs only gemini', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-npx-sim-'));

    // Step 1: npm/npx package install lifecycle (historically defaulted to all agents into INIT_CWD)
    const lifeOut = installAsNpmLifecycle(tmp, 'postinstall');
    assert.equal(JSON.parse(lifeOut).result, 'INSTALL_SKIPPED_LIFECYCLE');
    assert.deepEqual(listAgentMarkers(tmp), {
      shared: false,
      gemini: false,
      claude: false,
      geminiDir: false,
      claudeDir: false,
      cursorDir: false
    });

    // Step 2: bin/CLI with user flag (what npx runs after install)
    const cliOut = install(tmp, ['--agent=gemini', '--apply']);
    assert.equal(JSON.parse(cliOut).result, 'INSTALL_PASSED');
    const m = listAgentMarkers(tmp);
    assert.equal(m.shared, true);
    assert.equal(m.gemini, true);
    assert.equal(m.geminiDir, true);
    assert.equal(m.claude, false);
    assert.equal(m.claudeDir, false);
    assert.equal(m.cursorDir, false);
  });

  it('regression: postinstall after gemini-only install must not add claude/cursor', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-reg-post-'));
    install(tmp, ['--agent=gemini', '--apply']);
    assert.equal(listAgentMarkers(tmp).claudeDir, false);
    assert.equal(listAgentMarkers(tmp).cursorDir, false);

    const lifeOut = installAsNpmLifecycle(tmp, 'postinstall');
    assert.equal(JSON.parse(lifeOut).result, 'INSTALL_SKIPPED_LIFECYCLE');

    const m = listAgentMarkers(tmp);
    assert.equal(m.gemini, true);
    assert.equal(m.geminiDir, true);
    assert.equal(m.claude, false);
    assert.equal(m.claudeDir, false);
    assert.equal(m.cursorDir, false);
  });

  it('lifecycle skip ignores npm_config_agent=all (must not scaffold via postinstall)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-cfg-agent-'));
    const out = installAsNpmLifecycle(tmp, 'postinstall', [], {
      npm_config_agent: 'all'
    });
    assert.equal(JSON.parse(out).result, 'INSTALL_SKIPPED_LIFECYCLE');
    assert.deepEqual(listAgentMarkers(tmp), {
      shared: false,
      gemini: false,
      claude: false,
      geminiDir: false,
      claudeDir: false,
      cursorDir: false
    });
  });

  it('explicit CLI without lifecycle still defaults to all agents', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-default-all-'));
    const out = install(tmp, ['--apply']);
    const report = JSON.parse(out);
    assert.equal(report.result, 'INSTALL_PASSED');
    const m = listAgentMarkers(tmp);
    assert.equal(m.shared, true);
    assert.equal(m.gemini, true);
    assert.equal(m.claude, true);
    assert.equal(m.geminiDir, true);
    assert.equal(m.claudeDir, true);
    assert.equal(m.cursorDir, true);
  });
});

describe('installer preserves spec_config.json (FR-004, DES-API-002)', () => {
  const CONFIG_REL = '.agents/configs/spec_config.json';
  const CUSTOM = Buffer.from(
    '{\r\n  "override": true,\r\n  "project": "my-project",\r\n  "path": "D:/specs"\r\n}',
    'utf8'
  );
  const BROKEN = Buffer.from('{ "override": true, "project": ', 'utf8');
  const DEFAULT_TEMPLATE = fs.readFileSync(path.join(ROOT, CONFIG_REL));

  before(() => {
    execFileSync(process.execPath, ['scripts/build.js'], { cwd: ROOT, stdio: 'pipe' });
  });

  /** Run the installer and return exit status + parsed JSON report (never throws on exit 2). */
  function run(cwd, extraArgs) {
    const r = spawnSync(
      process.execPath,
      ['scripts/install.js', '--cwd', cwd, '--agent=claude', ...extraArgs, '--json'],
      { cwd: ROOT, encoding: 'utf8', env: { ...process.env } }
    );
    assert.ok(r.stdout, `no stdout (stderr: ${r.stderr})`);
    return { status: r.status, report: JSON.parse(r.stdout), stdout: r.stdout };
  }

  function freshWithConfig(content) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-preserve-'));
    run(tmp, ['--apply']);
    fs.writeFileSync(path.join(tmp, CONFIG_REL), content);
    return tmp;
  }

  function configBackups(tmp) {
    return fs
      .readdirSync(path.join(tmp, '.agents/configs'))
      .filter((f) => f.startsWith('spec_config.json.bak'));
  }

  const modes = [
    { name: 'default', args: ['--apply'], result: 'INSTALL_PASSED' },
    { name: '--force', args: ['--apply', '--force'], result: 'INSTALL_PASSED' },
    { name: '--force --no-backup', args: ['--apply', '--force', '--no-backup'], result: 'INSTALL_PASSED' },
    { name: '--dry-run', args: ['--dry-run'], result: 'INSTALL_DRY_RUN' },
    { name: '--dry-run --force', args: ['--dry-run', '--force'], result: 'INSTALL_DRY_RUN' }
  ];

  for (const [label, content] of [
    ['custom config', CUSTOM],
    ['broken JSON config', BROKEN]
  ]) {
    for (const mode of modes) {
      it(`${label} is kept byte-for-byte with ${mode.name} (preserved, no conflict, exit 0)`, () => {
        const tmp = freshWithConfig(content);
        try {
          const { status, report } = run(tmp, mode.args);
          assert.equal(status, 0);
          assert.equal(report.result, mode.result);
          assert.equal(report.schemaVersion, 1);
          assert.deepEqual(report.preservedFiles, [CONFIG_REL]);
          assert.ok(!report.conflicts.includes(CONFIG_REL));
          assert.ok(!report.skipped.includes(CONFIG_REL));
          assert.ok(!report.updatedFiles.includes(CONFIG_REL));
          assert.ok(!report.unchangedFiles.includes(CONFIG_REL));
          assert.ok(!report.backups.some((b) => b.includes('spec_config.json')));
          assert.ok(fs.readFileSync(path.join(tmp, CONFIG_REL)).equals(content));
          assert.deepEqual(configBackups(tmp), []);
        } finally {
          fs.rmSync(tmp, { recursive: true, force: true });
        }
      });
    }
  }

  it('fresh install creates the default config and reports nothing preserved', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-preserve-new-'));
    try {
      const { status, report } = run(tmp, ['--apply']);
      assert.equal(status, 0);
      assert.deepEqual(report.preservedFiles, []);
      assert.ok(report.installedFiles.includes(CONFIG_REL));
      assert.ok(fs.readFileSync(path.join(tmp, CONFIG_REL)).equals(DEFAULT_TEMPLATE));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('dry-run on a fresh target writes nothing and preserves nothing', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-preserve-dry-'));
    try {
      const { status, report } = run(tmp, ['--dry-run']);
      assert.equal(status, 0);
      assert.deepEqual(report.preservedFiles, []);
      assert.ok(!fs.existsSync(path.join(tmp, CONFIG_REL)));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('config present but other files missing (upgrade-like): config kept, rest installed', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-preserve-up-'));
    try {
      fs.mkdirSync(path.join(tmp, '.agents/configs'), { recursive: true });
      fs.writeFileSync(path.join(tmp, CONFIG_REL), CUSTOM);
      const { status, report } = run(tmp, ['--apply']);
      assert.equal(status, 0);
      assert.equal(report.result, 'INSTALL_PASSED');
      assert.deepEqual(report.preservedFiles, [CONFIG_REL]);
      assert.ok(fs.existsSync(path.join(tmp, 'AGENTS.md')));
      assert.ok(fs.readFileSync(path.join(tmp, CONFIG_REL)).equals(CUSTOM));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('a conflict on another file still exits 2 while the config stays preserved (not a conflict)', () => {
    const tmp = freshWithConfig(CUSTOM);
    try {
      fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# customized\n', 'utf8');
      const { status, report } = run(tmp, ['--apply']);
      assert.equal(status, 2);
      assert.equal(report.result, 'INSTALL_CONFLICT');
      assert.deepEqual(report.conflicts, ['AGENTS.md']);
      assert.deepEqual(report.preservedFiles, [CONFIG_REL]);
      assert.ok(fs.readFileSync(path.join(tmp, CONFIG_REL)).equals(CUSTOM));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('--force still overwrites other differing files (with backup) while keeping the config', () => {
    const tmp = freshWithConfig(CUSTOM);
    try {
      fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# customized\n', 'utf8');
      const { status, report } = run(tmp, ['--apply', '--force']);
      assert.equal(status, 0);
      assert.ok(report.updatedFiles.includes('AGENTS.md'));
      assert.ok(report.backups.some((b) => b.startsWith('AGENTS.md.bak.')));
      assert.deepEqual(report.preservedFiles, [CONFIG_REL]);
      assert.ok(fs.readFileSync(path.join(tmp, CONFIG_REL)).equals(CUSTOM));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('console output names the preserved file', () => {
    const tmp = freshWithConfig(CUSTOM);
    try {
      const r = spawnSync(
        process.execPath,
        ['scripts/install.js', '--cwd', tmp, '--agent=claude', '--apply', '--force'],
        { cwd: ROOT, encoding: 'utf8' }
      );
      assert.equal(r.status, 0);
      assert.match(r.stdout, /PRESERVED: \.agents\/configs\/spec_config\.json/);
      assert.match(r.stdout, /Preserved:\s+1/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

/**
 * Documentation skills (4.3.0): `build-docs-sdd` and `build-docs-api-spec` are utility skills
 * outside the Spec Package pipeline. They are the first skills whose body carries literal
 * backslashes (regex examples, an embedded validator script), which is why the Gemini adapter
 * has to escape them — a lone backslash makes the TOML file unparseable.
 */
describe('documentation skills', () => {
  const DOC_SKILLS = ['build-docs-sdd', 'build-docs-api-spec'];

  it('ships a skill body, a command file and the shared diagram rule', () => {
    for (const name of DOC_SKILLS) {
      assert.ok(fs.existsSync(path.join(ROOT, `.agents/skills/${name}/SKILL.md`)), `${name}: SKILL.md`);
      assert.ok(fs.existsSync(path.join(ROOT, `.agents/commands/${name}.md`)), `${name}: command file`);
    }
    assert.ok(fs.existsSync(path.join(ROOT, '.agents/rules/mermaid-diagram-standards.md')));
  });

  it('both skills point at the shared diagram rule instead of a private copy', () => {
    for (const name of DOC_SKILLS) {
      const body = fs.readFileSync(path.join(ROOT, `.agents/skills/${name}/SKILL.md`), 'utf8');
      assert.match(body, /\.agents\/rules\/mermaid-diagram-standards\.md/, `${name}: rule pointer`);
    }
  });

  it('project-manager does not route them and the Intent gate keeps PM closed', () => {
    const pm = fs.readFileSync(path.join(ROOT, '.agents/skills/project-manager/SKILL.md'), 'utf8');
    const unrouted = /Skills PM does not route[^\n]*/.exec(pm);
    assert.ok(unrouted, 'PM "does not route" line');
    for (const name of DOC_SKILLS) assert.ok(unrouted[0].includes(`\`${name}\``), `${name} unrouted`);
    assert.match(pm, /\| `documentation` —/);
  });

  it('installs an entry point for every agent', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '3a-docskills-'));
    try {
      const report = JSON.parse(install(tmp, ['--agent=all', '--apply']));
      assert.equal(report.result, 'INSTALL_PASSED');
      for (const name of DOC_SKILLS) {
        for (const rel of [
          `.agents/skills/${name}/SKILL.md`,
          `.claude/skills/${name}/SKILL.md`,
          `.claude/commands/${name}.md`,
          `.gemini/commands/${name}.toml`,
          `.cursor/rules/${name}.mdc`
        ]) {
          assert.ok(fs.existsSync(path.join(tmp, rel)), `missing ${rel}`);
        }
      }
      assert.ok(fs.existsSync(path.join(tmp, '.agents/rules/mermaid-diagram-standards.md')));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('emits Gemini TOML whose body has no lone backslash and decodes back to the source', () => {
    const { parseCommandFile, emitGeminiCommand } = require(
      path.join(ROOT, 'scripts/install/command-adapters.js')
    );
    for (const name of DOC_SKILLS) {
      const src = fs.readFileSync(path.join(ROOT, `.agents/commands/${name}.md`), 'utf8');
      const cmd = parseCommandFile(src);
      const toml = emitGeminiCommand(cmd);
      const body = toml.slice(toml.indexOf('"""') + 3, toml.lastIndexOf('"""'));
      assert.equal([...body.matchAll(/(?<!\\)\\(?!\\)/g)].length, 0, `${name}: lone backslash in TOML`);
      assert.doesNotMatch(body, /(?<!")"{3}/, `${name}: unescaped triple quote`);
      assert.ok(body.includes(cmd.body.replace(/\\/g, '\\\\')), `${name}: body not carried through`);
    }
  });
});
