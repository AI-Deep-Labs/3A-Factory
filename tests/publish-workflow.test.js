'use strict';

/**
 * UT-007 — workflow structure (BR-004, NFR-003, DES-SEC-001; AC-015, AC-018).
 *
 * Static checks only: the workflow files are read as text and split into steps with a small
 * reader (scripts/validation/yaml-lite.js does not support `|` block scalars, which every
 * `run:` here uses). Nothing is executed and there is no network access.
 *
 * Limit: this proves the structure (validate and test come before publish and cannot be
 * skipped; CI matrix has Node 18 and 20; `test` script uses no flag such as --test-concurrency,
 * which exists only from Node 18.19.0). Node 18 facts from the Node 18 docs: `node --test` from
 * 18.1.0, describe/it from 18.6.0, hooks from 18.8.0, so this suite needs about Node 18.8 or
 * newer; `engines: >=18` is wider (known note, not changed here). It does NOT prove the commands pass on a real Node 18 — that is ST-005 (CI or a
 * Node 18 machine).
 *
 * Control: each rule is also run against mutated text and, when the commit is available,
 * against the 4.2.2 workflows (`git show 7ed6b39:<path>`, the commit before TASK-008).
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PUBLISH = '.github/workflows/publish-npm.yml';
const CI = '.github/workflows/ci.yml';
const BASELINE_COMMIT = '7ed6b39';

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
}

function baseline(rel) {
  const r = spawnSync('git', ['show', `${BASELINE_COMMIT}:${rel}`], { cwd: ROOT, encoding: 'utf8' });
  if (r.error || r.status !== 0) return null;
  return r.stdout.replace(/\r\n/g, '\n');
}

/** Split the first `steps:` list into steps: { name, uses, run, ifExpr, raw }. */
function readSteps(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^ {4}steps:\s*$/.test(l));
  if (start < 0) return [];
  const steps = [];
  let cur = null;
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i];
    if (l.trim() !== '' && !/^ {6}/.test(l)) break; // left the steps block
    if (/^ {6}- /.test(l)) {
      cur = { raw: [] };
      steps.push(cur);
    }
    if (cur) cur.raw.push(l);
  }
  for (const s of steps) {
    const raw = s.raw.join('\n');
    s.text = raw;
    s.name = (/^ {6}- name:\s*(.+)$/m.exec(raw) || [])[1];
    s.uses = (/^ {8}uses:\s*(.+)$/m.exec(raw) || [])[1];
    s.ifExpr = (/^ {8}if:\s*(.+)$/m.exec(raw) || [])[1];
    const m = /^ {8}run:\s*\|\s*\n((?: {10}.*\n?| *\n)*)/m.exec(raw);
    s.run = m ? m[1] : (/^ {8}run:\s*(.+)$/m.exec(raw) || [])[1] || '';
  }
  return steps;
}

function commandLines(run) {
  return run.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
}

function indexOfCommand(steps, re) {
  return steps.findIndex((s) => commandLines(s.run).some((l) => re.test(l)));
}

/** Rules for the publish workflow (DES-SEC-001). Returns a list of problem codes. */
function checkPublish(text) {
  const p = [];
  const steps = readSteps(text);
  if (steps.length === 0) return ['NO_STEPS'];
  if (/continue-on-error/.test(text)) p.push('CONTINUE_ON_ERROR');
  const validate = indexOfCommand(steps, /^npm run validate$/);
  const test = indexOfCommand(steps, /^npm test$/);
  const build = indexOfCommand(steps, /^npm run build$/);
  const publish = steps.findIndex((s) => commandLines(s.run).some((l) => /^npm publish\b/.test(l)));
  if (validate < 0) p.push('VALIDATE_MISSING');
  if (test < 0) p.push('TEST_MISSING');
  if (build < 0) p.push('BUILD_MISSING');
  if (publish < 0) p.push('PUBLISH_MISSING');
  if (validate >= 0 && publish >= 0 && validate >= publish) p.push('VALIDATE_NOT_BEFORE_PUBLISH');
  if (test >= 0 && validate >= 0 && test > validate) p.push('TEST_AFTER_VALIDATE');
  if (build >= 0 && test >= 0 && build > test) p.push('BUILD_AFTER_TEST');
  // Gate lines: strict commands, nothing that swallows a failure.
  for (const s of steps) {
    for (const l of commandLines(s.run)) {
      if (/^npm (run validate|test|run build)\b/.test(l) && /--if-present|\|\||;|&\s*$/.test(l)) {
        p.push('GATE_COMMAND_NOT_STRICT');
      }
    }
    if (/set \+e/.test(s.run) && /npm (run validate|test)/.test(s.run)) p.push('GATE_SET_PLUS_E');
  }
  // Gate steps run unconditionally; the publish step cannot run after a failed gate.
  for (const i of [validate, test, build]) {
    if (i >= 0 && steps[i].ifExpr) p.push('GATE_HAS_CONDITION');
  }
  for (const s of steps.slice(0, publish < 0 ? steps.length : publish + 1)) {
    if (s.ifExpr && /\b(always|failure|cancelled)\s*\(/.test(s.ifExpr)) p.push('STATUS_FUNCTION_BEFORE_PUBLISH');
  }
  if (publish >= 0 && steps[publish].ifExpr && /\b(always|failure|cancelled)\s*\(/.test(steps[publish].ifExpr)) {
    p.push('PUBLISH_IGNORES_FAILURE');
  }
  p.push(...checkPublishFrozen(text));
  return [...new Set(p)];
}

/** Permissions, secrets and triggers must stay as they were (task note). */
function checkPublishInvariants(text) {
  const p = [];
  if (!/^on:\n {2}push:\n {4}branches:\n {6}- main\n/m.test(text)) p.push('TRIGGER_CHANGED');
  if (!/^permissions:\n {2}contents: read\n {2}id-token: write\n/m.test(text)) p.push('PERMISSIONS_CHANGED');
  if (!/^ {4}environment: npm-production$/m.test(text)) p.push('ENVIRONMENT_CHANGED');
  if (!/NPM_TOKEN: \$\{\{ secrets\.NPM_TOKEN \}\}/.test(text)) p.push('SECRET_CHANGED');
  return p;
}

function checkCiInvariants(text) {
  const p = [];
  if (!/^on:\n {2}pull_request:\n {2}push:\n {4}branches:\n {6}- main\n/m.test(text)) p.push('TRIGGER_CHANGED');
  if (!/^permissions:\n {2}contents: read\n/m.test(text)) p.push('PERMISSIONS_CHANGED');
  return p;
}

/** Rules for the CI workflow (DES-SEC-001: matrix 18 and 20). */
function checkCi(text) {
  const p = [];
  if (/continue-on-error/.test(text)) p.push('CONTINUE_ON_ERROR');
  const m = /^ {6}matrix:\n {8}node-version:\s*\[([^\]]*)\]\s*$/m.exec(text);
  if (!m) {
    p.push('MATRIX_MISSING');
  } else {
    const versions = m[1].split(',').map((x) => x.trim().replace(/^['"]|['"]$/g, ''));
    if (!versions.includes('18')) p.push('MATRIX_NO_NODE_18');
    if (!versions.includes('20')) p.push('MATRIX_NO_NODE_20');
  }
  const steps = readSteps(text);
  const setup = steps.find((s) => /^actions\/setup-node@/.test(s.uses || ''));
  if (!setup || !/node-version:\s*\$\{\{\s*matrix\.node-version\s*\}\}/.test(setup.text)) p.push('SETUP_NOT_USING_MATRIX');
  const build = indexOfCommand(steps, /^npm run build$/);
  const test = indexOfCommand(steps, /^npm test$/);
  const validate = indexOfCommand(steps, /^npm run validate$/);
  if (build < 0 || test < 0 || validate < 0) p.push('CI_STEP_MISSING');
  else if (!(build < test && test < validate)) p.push('CI_STEP_ORDER');
  if (/fail-fast:\s*true/.test(text)) p.push('FAIL_FAST_TRUE');
  p.push(...checkCiFrozen(text));
  return [...new Set(p)];
}

/** `package.json`: no runtime dependencies; `test` script without flags missing on older Node 18 (NFR-003; suite itself needs ~18.8+). */
function checkPackage(pkg) {
  const p = [];
  if (pkg.dependencies && Object.keys(pkg.dependencies).length > 0) p.push('HAS_DEPENDENCIES');
  const test = (pkg.scripts && pkg.scripts.test) || '';
  const segments = test.split('&&').map((s) => s.trim());
  for (const seg of segments) {
    const tokens = seg.split(/\s+/);
    if (tokens[0] !== 'node' || tokens[1] !== '--test') p.push('TEST_SEGMENT_NOT_NODE_TEST');
    // Only file paths after `--test`: --test-concurrency exists only from Node 18.19.0 (Node 18 CLI
    // docs), while engines allows >=18, so no flag is used at all.
    for (const t of tokens.slice(2)) if (t.startsWith('-')) p.push('TEST_SCRIPT_USES_FLAG');
  }
  if (!/tests\/publish-workflow\.test\.js/.test(test)) p.push('TEST_SCRIPT_MISSING_THIS_FILE');
  if (/\|\||;|\|(?!\|)/.test(test)) p.push('TEST_SCRIPT_HAS_OPERATOR');
  if (test !== TEST_SCRIPT) p.push('TEST_SCRIPT_NOT_EXPECTED');
  return [...new Set(p)];
}

// Frozen values: triggers, permissions, env and step list must equal the committed 4.2.2 values
// (task note: do not change permissions, secrets or triggers).
const PUBLISH_HEAD = [
  'name: Publish Package to npm', '', 'on:', '  push:', '    branches:', '      - main', '',
  'concurrency:', '  group: npm-publish', '  cancel-in-progress: false', '',
  'permissions:', '  contents: read', '  id-token: write', '',
  'jobs:', '  publish:', '    name: Publish npm Package', '    runs-on: ubuntu-latest',
  '    environment: npm-production', '    steps:', '',
].join('\n');
const PUBLISH_STEPS = [
  'Checkout repository', 'Setup Node.js', 'Install dependencies', 'Run Quality Gates',
  'Validate Package Metadata and Entry Points', 'Perform Pack Dry-Run', 'Check package version on npm registry',
  'Publish Package to npm', 'Verify package is live on npm', 'Skip Log',
];
const PUBLISH_STEP_HEADER = [
  '      - name: Publish Package to npm', "        if: steps.check-version.outputs.skip_publish == 'false'",
  '        env:', '          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}', '        run: |', '',
].join('\n');
const GATE_HEADER = '      - name: Run Quality Gates\n        run: |\n';
const CI_HEAD = [
  'name: CI', '', 'on:', '  pull_request:', '  push:', '    branches:', '      - main', '',
  'concurrency:', '  group: ci-${{ github.ref }}', '  cancel-in-progress: true', '',
  'permissions:', '  contents: read', '', 'jobs:', '  validate:', '    name: Build, Test, Validate',
  '    runs-on: ubuntu-latest', '    strategy:', '      fail-fast: false', '      matrix:',
  '        node-version: [18, 20]', '    steps:', '',
].join('\n');
const CI_STEPS = ['Checkout', 'Setup Node.js', 'Install dependencies', 'Build', 'Unit / regression tests',
  'Validate (greenfield, skills, templates, governance, adapters, build output)'];
const TEST_FILES = ['build', 'greenfield', 'installer', 'workflow', 'manifest', 'manifest-regression',
  'branch-guard', 'consistency', 'publish-workflow', 'documentation'].map((n) => `tests/${n}.test.js`);
const TEST_SCRIPT = TEST_FILES.map((f) => `node --test ${f}`).join(' && ');

// What each frozen-value code means and which constant to update. Used as the assertion message
// so that a legitimate edit tells the maintainer what to change (waived MINOR of the TASK-008 review).
const FROZEN_HELP = {
  HEAD_CHANGED: 'the top of the workflow (triggers, permissions, concurrency, job header, matrix) differs from the frozen text: update PUBLISH_HEAD or CI_HEAD in this test together with the workflow',
  STEP_LIST_CHANGED: 'the list of step names differs: update PUBLISH_STEPS or CI_STEPS in this test together with the workflow',
  JOB_SET_CHANGED: 'the workflow no longer has exactly one job: a second job could publish without the gates',
  GATE_HEADER_CHANGED: 'the header of the Run Quality Gates step changed: update GATE_HEADER if intended',
  PUBLISH_HEADER_CHANGED: 'the header of the publish step (if, env, run) changed: update PUBLISH_STEP_HEADER if intended',
  TEST_SCRIPT_NOT_EXPECTED: 'scripts.test in package.json differs from the frozen list: update TEST_FILES in this test together with package.json (same "node --test <file> &&" form, same order)',
  TEST_SCRIPT_MISSING_THIS_FILE: 'scripts.test no longer runs tests/publish-workflow.test.js',
  TEST_SCRIPT_USES_FLAG: 'scripts.test uses a node flag; --test-concurrency exists only from Node 18.19.0 while engines allows >=18',
  TEST_SCRIPT_HAS_OPERATOR: 'scripts.test must chain files with && only (no ||, ; or pipes), so the first failing file stops npm test',
  TEST_SEGMENT_NOT_NODE_TEST: 'every segment of scripts.test must be "node --test <file>"',
  MATRIX_MISSING: 'ci.yml has no node-version matrix',
  HAS_DEPENDENCIES: 'package.json has runtime dependencies (NFR-003)'
};

function explain(problems) {
  return problems.length
    ? problems.map((c) => `${c}: ${FROZEN_HELP[c] || 'see the check function of this code in this test file'}`).join('\n')
    : '';
}

function checkPublishFrozen(text) {
  const p = [];
  if (!text.startsWith(PUBLISH_HEAD)) p.push('HEAD_CHANGED'); // triggers, permissions, job header, shell, needs, env
  const jobsAt = text.indexOf('\njobs:\n');
  const jobKeys = jobsAt < 0 ? [] : text.slice(jobsAt).split('\n').filter((l) => /^ {2}[A-Za-z0-9_-]+:\s*$/.test(l));
  if (jobKeys.length !== 1) p.push('JOB_SET_CHANGED');
  if (/^\s*shell:/m.test(text)) p.push('SHELL_SET');
  if (/^\s*needs:/m.test(text)) p.push('NEEDS_SET');
  const steps = readSteps(text);
  if (JSON.stringify(steps.map((s) => s.name)) !== JSON.stringify(PUBLISH_STEPS)) p.push('STEP_LIST_CHANGED');
  const gate = steps.findIndex((s) => s.name === 'Run Quality Gates');
  const pub = steps.findIndex((s) => s.name === 'Publish Package to npm');
  if (gate >= 0 && !(steps[gate].text + '\n').startsWith(GATE_HEADER)) p.push('GATE_HEADER_CHANGED');
  if (pub >= 0 && !(steps[pub].text + '\n').startsWith(PUBLISH_STEP_HEADER)) p.push('PUBLISH_HEADER_CHANGED');
  if (gate >= 0 && pub > gate) {
    for (const s of steps.slice(gate + 1, pub)) {
      if (s.uses) p.push('ACTION_BETWEEN_GATE_AND_PUBLISH');
      if (/\bdist\b/.test(s.run) && /(>|\brm\b|\bcp\b|\bmv\b|\bnode scripts\/build|\bnpm run build)/.test(s.run)) p.push('DIST_TOUCHED_BEFORE_PUBLISH');
    }
  }
  return p;
}

function checkCiFrozen(text) {
  const p = [];
  if (!text.startsWith(CI_HEAD)) p.push('HEAD_CHANGED');
  if (/^\s*(exclude|include):/m.test(text)) p.push('MATRIX_EXCLUDE_OR_INCLUDE');
  if (/^\s*if:/m.test(text)) p.push('IF_CONDITION');
  if (/^\s*(shell|needs):/m.test(text)) p.push('SHELL_OR_NEEDS');
  const names = readSteps(text).map((s) => s.name);
  if (JSON.stringify(names) !== JSON.stringify(CI_STEPS)) p.push('STEP_LIST_CHANGED');
  const jobsAt = text.indexOf('\njobs:\n');
  if (text.slice(jobsAt).split('\n').filter((l) => /^ {2}[A-Za-z0-9_-]+:\s*$/.test(l)).length !== 1) p.push('JOB_SET_CHANGED');
  return p;
}

function dropLine(text, re) {
  return text.split('\n').filter((l) => !re.test(l)).join('\n');
}

const publishText = read(PUBLISH);
const ciText = read(CI);
const pkg = JSON.parse(read('package.json'));

describe('UT-007 publish workflow (BR-004, AC-015)', () => {
  it('current file passes every rule', () => {
    assert.deepEqual(checkPublish(publishText), [], explain(checkPublish(publishText)));
  });

  it('reads the expected step order', () => {
    const steps = readSteps(publishText);
    const names = steps.map((s) => s.name);
    assert.ok(names.includes('Run Quality Gates'), `steps: ${names.join(' | ')}`);
    assert.ok(names.includes('Publish Package to npm'));
    assert.ok(names.indexOf('Run Quality Gates') < names.indexOf('Publish Package to npm'));
    const gate = steps.find((s) => s.name === 'Run Quality Gates');
    assert.deepEqual(commandLines(gate.run), ['npm run build', 'npm run lint --if-present', 'npm test', 'npm run validate']);
  });

  it('permissions, trigger, environment and secret are unchanged', () => {
    assert.deepEqual(checkPublishInvariants(publishText), [], explain(checkPublishInvariants(publishText)));
    assert.deepEqual(checkCiInvariants(ciText), [], explain(checkCiInvariants(ciText)));
  });

  const mutations = [
    ['validate removed', (t) => dropLine(t, /^ {10}npm run validate$/), 'VALIDATE_MISSING'],
    ['validate with --if-present', (t) => t.replace('npm run validate\n', 'npm run validate --if-present\n'), 'VALIDATE_MISSING'],
    ['validate swallowed by || true', (t) => t.replace(/ {10}npm run validate\n/, '          npm run validate || true\n'), 'VALIDATE_MISSING'],
    ['test swallowed with --if-present', (t) => t.replace(/ {10}npm test\n/, '          npm test --if-present\n'), 'TEST_MISSING'],
    ['continue-on-error on a step', (t) => t.replace('      - name: Run Quality Gates\n', '      - name: Run Quality Gates\n        continue-on-error: true\n'), 'CONTINUE_ON_ERROR'],
    ['gate step guarded by if', (t) => t.replace('      - name: Run Quality Gates\n', '      - name: Run Quality Gates\n        if: github.ref == \'x\'\n'), 'GATE_HAS_CONDITION'],
    ['publish runs even after failure', (t) => t.replace("if: steps.check-version.outputs.skip_publish == 'false'\n        env:", "if: always() && steps.check-version.outputs.skip_publish == 'false'\n        env:"), 'PUBLISH_IGNORES_FAILURE'],
    ['set +e before validate', (t) => t.replace('          npm run build\n', '          set +e\n          npm run build\n'), 'GATE_SET_PLUS_E'],
  ];
  for (const [label, mutate, code] of mutations) {
    it(`fails when: ${label}`, () => {
      const mutated = mutate(publishText);
      assert.notEqual(mutated, publishText, 'mutation did not change the text');
      const problems = checkPublish(mutated);
      assert.ok(problems.length > 0, 'expected a problem');
      if (code === 'VALIDATE_MISSING' || code === 'TEST_MISSING') {
        assert.ok(problems.includes(code) || problems.includes('GATE_COMMAND_NOT_STRICT'), problems.join(','));
      } else {
        assert.ok(problems.includes(code), problems.join(','));
      }
    });
  }

  it('fails when validate runs after the publish step', () => {
    const idx = publishText.indexOf('      - name: Verify package is live on npm');
    assert.ok(idx > 0);
    const moved = dropLine(publishText, /^ {10}npm run validate$/).replace(
      '      - name: Verify package is live on npm',
      '      - name: Late validate\n        run: npm run validate\n\n      - name: Verify package is live on npm'
    );
    // Late step is after publish only if inserted after the publish step.
    assert.ok(checkPublish(moved).includes('VALIDATE_NOT_BEFORE_PUBLISH'));
  });

  const frozen = [
    ['second job runs npm publish without needs or gates', (t) => t + '\n  rogue:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm publish\n', 'JOB_SET_CHANGED'],
    ['shell: set on the gate step', (t) => t.replace('      - name: Run Quality Gates\n', '      - name: Run Quality Gates\n        shell: bash {0}\n'), 'SHELL_SET'],
    ['shell: set on the publish job', (t) => t.replace('    environment: npm-production\n', '    environment: npm-production\n    defaults:\n      run:\n        shell: sh {0}\n'), 'SHELL_SET'],
    ['re-checkout between gate and publish', (t) => t.replace('      - name: Perform Pack Dry-Run\n', '      - name: Again\n        uses: actions/checkout@v4\n\n      - name: Perform Pack Dry-Run\n'), 'ACTION_BETWEEN_GATE_AND_PUBLISH'],
    ['dist/ rewritten between gate and publish', (t) => t.replace('          npm pack --dry-run\n', '          echo x > dist/install.js\n          npm pack --dry-run\n'), 'DIST_TOUCHED_BEFORE_PUBLISH'],
    ['step list changed (step renamed)', (t) => t.replace('- name: Skip Log', '- name: Other'), 'STEP_LIST_CHANGED'],
    ['workflow_dispatch trigger added', (t) => t.replace('on:\n  push:', 'on:\n  workflow_dispatch:\n  push:'), 'HEAD_CHANGED'],
    ['packages: write permission added', (t) => t.replace('  id-token: write\n', '  id-token: write\n  packages: write\n'), 'HEAD_CHANGED'],
    ['job needs added', (t) => t.replace('    environment: npm-production\n', '    environment: npm-production\n    needs: other\n'), 'NEEDS_SET'],
    ['extra env on the publish step', (t) => t.replace('          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}\n', '          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}\n          EXTRA: 1\n'), 'PUBLISH_HEADER_CHANGED'],
    ['gate step header changed', (t) => t.replace('      - name: Run Quality Gates\n        run: |', '      - name: Run Quality Gates\n        working-directory: tests\n        run: |'), 'GATE_HEADER_CHANGED'],
  ];
  for (const [label, mutate, code] of frozen) {
    it(`fails when: ${label}`, () => {
      const mutated = mutate(publishText);
      assert.notEqual(mutated, publishText, 'mutation did not change the text');
      assert.ok(checkPublish(mutated).includes(code), checkPublish(mutated).join(','));
    });
  }

  it('control: the 4.2.2 workflow had no validate step', (t) => {
    const old = baseline(PUBLISH);
    if (old === null) return t.skip(`commit ${BASELINE_COMMIT} not available (shallow clone)`);
    const problems = checkPublish(old);
    assert.ok(problems.includes('VALIDATE_MISSING'), problems.join(','));
  });
});

describe('UT-007 CI matrix and Node 18 (NFR-003, AC-018)', () => {
  it('current ci.yml passes every rule', () => {
    assert.deepEqual(checkCi(ciText), [], explain(checkCi(ciText)));
  });

  const mutations = [
    ['matrix without 18', (t) => t.replace('[18, 20]', '[20]'), 'MATRIX_NO_NODE_18'],
    ['matrix without 20', (t) => t.replace('[18, 20]', '[18]'), 'MATRIX_NO_NODE_20'],
    ['matrix removed and fixed Node 20', (t) => t.replace(/ {4}strategy:[\s\S]*?\n {4}steps:/, '    steps:').replace('${{ matrix.node-version }}', '20'), 'MATRIX_MISSING'],
    ['setup-node ignores the matrix', (t) => t.replace('${{ matrix.node-version }}', '20'), 'SETUP_NOT_USING_MATRIX'],
    ['continue-on-error on matrix', (t) => t.replace('      fail-fast: false\n', '      fail-fast: false\n    continue-on-error: true\n'), 'CONTINUE_ON_ERROR'],
    ['validate step removed', (t) => t.replace('npm run validate', 'echo skipped'), 'CI_STEP_MISSING'],
  ];
  for (const [label, mutate, code] of mutations) {
    it(`fails when: ${label}`, () => {
      const mutated = mutate(ciText);
      assert.notEqual(mutated, ciText, 'mutation did not change the text');
      assert.ok(checkCi(mutated).includes(code), checkCi(mutated).join(','));
    });
  }

  const ciFrozen = [
    ['Node 18 excluded from the matrix', (t) => t.replace('        node-version: [18, 20]\n', '        node-version: [18, 20]\n        exclude:\n          - node-version: 18\n'), 'MATRIX_EXCLUDE_OR_INCLUDE'],
    ['if: false on the Build step', (t) => t.replace('      - name: Build\n', '      - name: Build\n        if: false\n'), 'IF_CONDITION'],
    ['if: false on the test step', (t) => t.replace('      - name: Unit / regression tests\n', '      - name: Unit / regression tests\n        if: false\n'), 'IF_CONDITION'],
    ['workflow_dispatch added', (t) => t.replace('on:\n  pull_request:', 'on:\n  workflow_dispatch:\n  pull_request:'), 'HEAD_CHANGED'],
    ['permissions widened', (t) => t.replace('  contents: read\n', '  contents: write\n'), 'HEAD_CHANGED'],
    ['step list changed', (t) => t.replace('- name: Build\n', '- name: Compile\n'), 'STEP_LIST_CHANGED'],
    ['shell set', (t) => t.replace('      - name: Build\n', '      - name: Build\n        shell: sh {0}\n'), 'SHELL_OR_NEEDS'],
  ];
  for (const [label, mutate, code] of ciFrozen) {
    it(`fails when: ${label}`, () => {
      const mutated = mutate(ciText);
      assert.notEqual(mutated, ciText, 'mutation did not change the text');
      assert.ok(checkCi(mutated).includes(code), checkCi(mutated).join(','));
    });
  }

  it('control: the 4.2.2 ci.yml had no matrix', (t) => {
    const old = baseline(CI);
    if (old === null) return t.skip(`commit ${BASELINE_COMMIT} not available (shallow clone)`);
    assert.ok(checkCi(old).includes('MATRIX_MISSING'));
  });
});

describe('UT-007 package.json (NFR-003, AC-018)', () => {
  it('current package.json passes every rule', () => {
    assert.deepEqual(checkPackage(pkg), [], explain(checkPackage(pkg)));
    assert.equal(pkg.dependencies, undefined);
  });

  it('every segment of the test script names an existing test file', () => {
    for (const seg of pkg.scripts.test.split('&&')) {
      const file = seg.trim().split(/\s+/)[2];
      assert.ok(fs.existsSync(path.join(ROOT, file)), `missing ${file}`);
    }
  });

  it('declares Node 18 as the minimum engine', () => {
    assert.equal(pkg.engines.node, '>=18');
  });

  it('fails on --test-concurrency (exists only from Node 18.19.0)', () => {
    const bad = { ...pkg, scripts: { ...pkg.scripts, test: 'node --test --test-concurrency=1 tests/publish-workflow.test.js' } };
    assert.ok(checkPackage(bad).includes('TEST_SCRIPT_USES_FLAG'));
  });

  const pkgMutations = [
    ['a test file dropped from the script', (t) => t.replace(' && node --test tests/consistency.test.js', ''), 'TEST_SCRIPT_NOT_EXPECTED'],
    ['|| true appended to a segment', (t) => t.replace('tests/greenfield.test.js', 'tests/greenfield.test.js || true'), 'TEST_SCRIPT_HAS_OPERATOR'],
    ['; used instead of &&', (t) => t.replace('tests/build.test.js && ', 'tests/build.test.js ; '), 'TEST_SCRIPT_HAS_OPERATOR'],
    ['segment order changed', (t) => t.replace('tests/build.test.js && node --test tests/greenfield.test.js', 'tests/greenfield.test.js && node --test tests/build.test.js'), 'TEST_SCRIPT_NOT_EXPECTED'],
    ['segment is not node --test', (t) => t.replace('node --test tests/installer.test.js', 'node tests/installer.test.js'), 'TEST_SEGMENT_NOT_NODE_TEST'],
    ['file replaced by another path', (t) => t.replace('tests/workflow.test.js', 'tests/other.test.js'), 'TEST_SCRIPT_NOT_EXPECTED'],
  ];
  for (const [label, mutate, code] of pkgMutations) {
    it(`fails when: ${label}`, () => {
      const mutated = mutate(pkg.scripts.test);
      assert.notEqual(mutated, pkg.scripts.test, 'mutation did not change the text');
      const problems = checkPackage({ ...pkg, scripts: { ...pkg.scripts, test: mutated } });
      assert.ok(problems.includes(code), problems.join(','));
    });
  }

  it('test script lists exactly the expected 10 files', () => {
    assert.equal(TEST_FILES.length, 10);
    assert.equal(pkg.scripts.test, TEST_SCRIPT, 'scripts.test differs from TEST_FILES: ' + explain(['TEST_SCRIPT_NOT_EXPECTED']));
  });

  it('fails when a runtime dependency is added', () => {
    assert.ok(checkPackage({ ...pkg, dependencies: { left: '1.0.0' } }).includes('HAS_DEPENDENCIES'));
  });

  it('control: the 4.2.2 test script used --test-concurrency', (t) => {
    const old = baseline('package.json');
    if (old === null) return t.skip(`commit ${BASELINE_COMMIT} not available (shallow clone)`);
    assert.ok(checkPackage(JSON.parse(old)).includes('TEST_SCRIPT_USES_FLAG'));
  });
});
