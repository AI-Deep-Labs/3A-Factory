'use strict';

/**
 * UT-004 — branch-guard command sequences (DES-FLOW-001/002/003, DES-TEST-001).
 *
 * `.agents/skills/branch-guard/SKILL.md` is text for agents. This test extracts the two
 * canonical command blocks (markers `<!-- git-commands:setup -->` and
 * `<!-- git-commands:commit -->`), substitutes the placeholders and runs the commands in
 * throwaway repositories created under the OS temp folder. The decision rules (base,
 * START, table rows, scope checks) are re-implemented below because there is no CLI yet.
 *
 * Limit: this proves the command sequences are safe. It does not prove an agent always
 * follows the instructions.
 *
 * Safety: every git call refuses to run outside the OS temp folder, so the real repo's
 * branch, index and working tree are never touched. Only node:test and child_process are used.
 */

const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SKILL = path.join(ROOT, '.agents/skills/branch-guard/SKILL.md');
const LEGACY_FIXTURE = path.join(__dirname, 'fixtures/branch-guard-4.2.2.txt');
const TMP_ROOT = fs.realpathSync(os.tmpdir());
const BASES = [];

const CFG_DIR = fs.mkdtempSync(path.join(TMP_ROOT, '3a-bgcfg-'));
const EMPTY_CFG = path.join(CFG_DIR, 'gitconfig');
fs.writeFileSync(EMPTY_CFG, '');
const GIT_ENV = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: EMPTY_CFG,
  GIT_TERMINAL_PROMPT: '0',
  LC_ALL: 'C',
};

function cleanup() {
  for (const d of [...BASES, CFG_DIR]) {
    try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) { /* best effort */ }
  }
}
after(cleanup);
process.on('exit', cleanup);

// A killed run leaves its folders behind: remove stale folders of this harness's own prefixes
// (never anything else) once they are older than a day.
for (const name of fs.readdirSync(TMP_ROOT)) {
  if (!/^3a-bg(cfg)?-/.test(name)) continue;
  const full = path.join(TMP_ROOT, name);
  try {
    if (Date.now() - fs.statSync(full).mtimeMs > 24 * 60 * 60 * 1000) {
      fs.rmSync(full, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
  } catch (e) { /* best effort */ }
}

// ---------------------------------------------------------------- command blocks

let BLOCK_CACHE = null;

function readBlocks() {
  if (BLOCK_CACHE) return BLOCK_CACHE;
  const text = fs.readFileSync(SKILL, 'utf8').replace(/\r\n/g, '\n');
  const blocks = {};
  for (const name of ['setup', 'commit']) {
    const marker = `<!-- git-commands:${name} -->`;
    const at = text.indexOf(marker);
    assert.ok(at >= 0, `branch-guard SKILL.md has no ${marker} block`);
    const m = /```text\n([\s\S]*?)\n```/.exec(text.slice(at + marker.length));
    assert.ok(m, `no fenced block after ${marker}`);
    blocks[name] = parseCommandLines(m[1]);
  }
  BLOCK_CACHE = blocks;
  return blocks;
}

function parseCommandLines(body) {
  const map = {};
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^([A-Z_0-9]+):\s+(git\s.*)$/.exec(line);
    assert.ok(m, `bad command line: ${line}`);
    map[m[1]] = m[2];
  }
  return map;
}

function legacyBlock() {
  return parseCommandLines(fs.readFileSync(LEGACY_FIXTURE, 'utf8').replace(/\r\n/g, '\n'));
}

/** Split a command line into argv; `"…"` is one argument, `<…>` is one placeholder. */
function buildArgv(line, vars) {
  const re = /"([^"]*)"|(<[^>"]*>)(?=\s|$)|([^\s"]+)/g;
  const argv = [];
  let m;
  const fill = (s) =>
    s.replace(/<([^<>]+)>/g, (all, k) => {
      if (vars[k] === undefined) throw new Error(`placeholder <${k}> has no value in: ${line}`);
      return String(vars[k]);
    });
  while ((m = re.exec(line))) {
    if (m[1] !== undefined) {
      argv.push(fill(m[1]));
    } else if (m[2] !== undefined) {
      const k = m[2].slice(1, -1);
      const v = vars[k];
      if (v === undefined) throw new Error(`placeholder <${k}> has no value in: ${line}`);
      if (Array.isArray(v)) {
        if (!v.length) throw new Error(`empty list for <${k}>`);
        argv.push(...v);
      } else argv.push(String(v));
    } else argv.push(fill(m[3]));
  }
  assert.equal(argv[0], 'git');
  return argv.slice(1);
}

function assertTemp(cwd) {
  const real = fs.realpathSync(cwd).toLowerCase();
  assert.ok(real.startsWith(TMP_ROOT.toLowerCase() + path.sep), `refusing to run git outside the temp folder: ${cwd}`);
}

function sh(cwd, args, input) {
  assertTemp(cwd);
  return spawnSync('git', args, { cwd, env: GIT_ENV, encoding: 'utf8', input });
}

function must(cwd, args) {
  const r = sh(cwd, args);
  assert.equal(r.status, 0, `git ${args.join(' ')} failed: ${r.stderr}`);
  return r.stdout;
}

/** Run a command of the SKILL.md block `block` (setup | commit) or of a fixture map. */
function run(repo, block, name, vars) {
  const map = typeof block === 'string' ? readBlocks()[block] : block;
  assert.ok(map[name], `no command ${name}`);
  let line = map[name];
  if (vars && vars.PKG === null) line = line.replace(/\s*"?:\(exclude,top\)<PKG>"?/, '');
  return sh(repo, buildArgv(line, vars || {}));
}

const zList = (out) => out.split('\0').filter(Boolean).map((e) => e.slice(3));
const nameList = (out) => out.split('\0').filter(Boolean);
const norm = (p) => p.replace(/\\/g, '/').replace(/^\.\//, '');

// ---------------------------------------------------------------- repo fixtures

const REQ = 'REQ-000010';
const SLUG = 'demo';
const PKG = `docs/tasks/${REQ}-${SLUG}`;
const BRANCH = `feat/${REQ}-${SLUG}`;

function newRepo(o = {}) {
  const base = fs.mkdtempSync(path.join(TMP_ROOT, '3a-bg-'));
  BASES.push(base);
  const dir = path.join(base, 'work');
  fs.mkdirSync(dir);
  must(dir, ['init', '-q', '-b', 'main']);
  must(dir, ['config', 'user.name', 'Test User']);
  must(dir, ['config', 'user.email', 'test@example.invalid']);
  must(dir, ['config', 'core.autocrlf', o.autocrlf || 'false']);
  must(dir, ['config', 'core.safecrlf', 'false']);
  must(dir, ['config', 'commit.gpgsign', 'false']);
  const repo = { base, dir, bare: null };
  if (o.commit !== false) {
    put(repo, 'README.md', 'base\n');
    must(dir, ['add', '-A']);
    must(dir, ['commit', '-q', '-m', 'init']);
  }
  if (o.remote) {
    repo.bare = path.join(base, 'origin.git');
    must(base, ['init', '-q', '--bare', '-b', 'main', repo.bare]);
    must(dir, ['remote', 'add', 'origin', repo.bare]);
    must(dir, ['push', '-q', '-u', 'origin', 'main']);
    if (o.originHead !== false) must(dir, ['remote', 'set-head', 'origin', 'main']);
  }
  return repo;
}

function put(repo, rel, content) {
  const f = path.join(repo.dir, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
}

function writePkg(repo, tag = 'v1') {
  put(repo, `${PKG}/manifest.yaml`, `id: ${REQ}\ntag: ${tag}\n`);
  put(repo, `${PKG}/raw.md`, `raw ${tag}\n`);
  put(repo, `${PKG}/design.md`, `design ${tag}\n`);
}

function commitAll(repo, msg) {
  must(repo.dir, ['add', '-A']);
  must(repo.dir, ['commit', '-q', '-m', msg]);
}

/** Another clone pushes `files` to `branch` of the bare origin. */
function pushFromOther(repo, branch, files, fromBranch) {
  const other = path.join(repo.base, `other-${Math.random().toString(36).slice(2, 8)}`);
  must(repo.base, ['clone', '-q', repo.bare, other]);
  must(other, ['config', 'user.name', 'Other']);
  must(other, ['config', 'user.email', 'other@example.invalid']);
  must(other, ['config', 'commit.gpgsign', 'false']);
  if (branch !== 'main') must(other, ['switch', '-q', '-c', branch, fromBranch || 'origin/main']);
  for (const [rel, content] of Object.entries(files)) {
    const f = path.join(other, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, content);
  }
  must(other, ['add', '-A']);
  must(other, ['commit', '-q', '-m', 'upstream']);
  must(other, ['push', '-q', 'origin', branch]);
}

const head = (repo) => sh(repo.dir, ['rev-parse', 'HEAD']).stdout.trim();
const cur = (repo) => sh(repo.dir, ['branch', '--show-current']).stdout.trim();
const exists = (repo, rel) => fs.existsSync(path.join(repo.dir, rel));
const status = (repo) => must(repo.dir, ['status', '--porcelain=v1', '-z', '--untracked-files=all']).split('\0').filter(Boolean);

// ---------------------------------------------------------------- Phase A harness

function snapshot(repo, pkg) {
  const root = path.join(repo.dir, pkg);
  if (!fs.existsSync(root)) return [];
  const files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else files.push(norm(path.relative(repo.dir, p)));
    }
  };
  walk(root);
  return files.sort().map((f) => [f, run(repo.dir, 'setup', 'HASH', { FILE: f }).stdout.trim()]);
}

function samePackage(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function listRefs(repo) {
  const out = run(repo.dir, 'setup', 'FIND').stdout.split('\n').map((s) => s.trim()).filter(Boolean);
  const names = new Map();
  for (const ref of out) {
    let name, kind;
    if (ref.startsWith('refs/heads/')) { name = ref.slice('refs/heads/'.length); kind = 'local'; }
    else if (ref.startsWith('refs/remotes/origin/')) { name = ref.slice('refs/remotes/origin/'.length); kind = 'remote'; }
    else continue;
    if (name === 'HEAD') continue;
    const e = names.get(name) || { local: false, remote: false };
    e[kind] = true;
    names.set(name, e);
  }
  return names;
}

function chooseBase(repo, names, current) {
  const d = run(repo.dir, 'setup', 'DEFAULT');
  if (d.status === 0 && d.stdout.trim()) {
    const ref = d.stdout.trim();
    return { ref, name: ref.replace(/^origin\//, ''), remote: true };
  }
  const rem = ['main', 'master'].filter((n) => names.has(n) && names.get(n).remote);
  if (rem.length === 1) return { ref: `origin/${rem[0]}`, name: rem[0], remote: true };
  const locals = [...names].filter(([, v]) => v.local).map(([k]) => k);
  if (current && (['main', 'master', 'develop', 'staging'].includes(current) || (locals.length === 1 && locals[0] === current))) {
    return { ref: current, name: current, remote: false };
  }
  return null;
}

/** Decision table of DES-FLOW-001. o.choice: user's answer for rows 7 and 9. */
function prepareBranch(repo, o = {}) {
  const reqId = o.reqId || REQ;
  const slug = o.slug || SLUG;
  const pkg = Object.prototype.hasOwnProperty.call(o, 'pkg') ? o.pkg : `docs/tasks/${reqId}-${slug}`;
  const reqRe = new RegExp(`^[^/]+/${reqId}-${slug}$`);
  const newName = `${o.prefix || 'feat'}/${reqId}-${slug}`;
  const dir = repo.dir;

  const inside = run(dir, 'setup', 'INSIDE');
  if (inside.status !== 0 || inside.stdout.trim() !== 'true') return { status: 'BRANCH_NOT_APPLICABLE' };
  const current = run(dir, 'setup', 'CURRENT').stdout.trim();
  if (reqRe.test(current)) return { status: 'BRANCH_OK', branch: current };
  const dirty = zList(run(dir, 'setup', 'DIRTY', { PKG: pkg }).stdout);
  if (dirty.length) return { status: 'BRANCH_DIRTY', paths: dirty };
  const born = run(dir, 'setup', 'BORN').status === 0;
  if (!born) {
    const r = run(dir, 'setup', 'CREATE_UNBORN', { BRANCH: newName });
    return r.status === 0 ? { status: 'BRANCH_READY', branch: newName } : { status: 'BRANCH_SWITCH_BLOCKED', stderr: r.stderr };
  }
  const hasOrigin = run(dir, 'setup', 'REMOTE').stdout.split(/\r?\n/).includes('origin');
  if (hasOrigin) run(dir, 'setup', 'FETCH');
  const names = listRefs(repo);
  const reqNames = [...names.keys()].filter((n) => reqRe.test(n));

  let action;
  let branch = newName;
  let start;
  let base = null;
  if (reqNames.length > 1) {
    if (!o.choice) return { status: 'BRANCH_MISMATCH', branches: reqNames };
    branch = o.choice;
    action = names.get(branch).local ? 'SWITCH' : 'TRACK';
  } else if (reqNames.length === 1) {
    branch = reqNames[0];
    action = names.get(branch).local ? 'SWITCH' : 'TRACK';
  } else {
    base = chooseBase(repo, names, current);
    if (!base) return { status: 'BRANCH_BASE_UNKNOWN' };
    if (current !== base.name) {
      if (!o.choice) return { status: 'BRANCH_MISMATCH', current: current || 'detached' };
      start = o.choice === 'head' ? 'HEAD' : base.ref;
    } else if (!base.remote) {
      start = 'HEAD';
    } else {
      const ahead = Number(run(dir, 'setup', 'AHEAD', { BASE: base.ref }).stdout.trim());
      start = ahead > 0 ? 'HEAD' : base.ref;
    }
    action = 'CREATE';
  }

  if (pkg) {
    const has = run(dir, 'setup', 'HASPKG', { PKG: pkg }).stdout.trim();
    if (has) {
      const target = action === 'SWITCH' ? branch : action === 'TRACK' ? `origin/${branch}` : start;
      if (run(dir, 'setup', 'GUARD', { TARGET: target, PKG: pkg }).status !== 0) {
        return { status: 'BRANCH_PACKAGE_CONFLICT', target };
      }
    }
  }
  const before = pkg ? snapshot(repo, pkg) : [];
  const r = run(dir, 'setup', action, { BRANCH: branch, START: start });
  if (r.status !== 0) return { status: 'BRANCH_SWITCH_BLOCKED', stderr: r.stderr };
  if (before.length && !samePackage(before, snapshot(repo, pkg))) return { status: 'BRANCH_PACKAGE_MISMATCH' };
  return { status: 'BRANCH_READY', branch, start, base: base && base.ref, action };
}

function allocateId(repo, tasksDir = 'docs/tasks') {
  let max = 0;
  const root = path.join(repo.dir, tasksDir);
  if (fs.existsSync(root)) {
    for (const n of fs.readdirSync(root)) {
      const m = /^REQ-(\d{6})-/.exec(n);
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  const inside = run(repo.dir, 'setup', 'INSIDE');
  if (inside.status === 0) {
    for (const ref of run(repo.dir, 'setup', 'IDS').stdout.split('\n')) {
      const m = /\/REQ-(\d{6})-[^/]+$/.exec(ref.trim());
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  return `REQ-${String(max + 1).padStart(6, '0')}`;
}

function findElsewhere(repo, reqId) {
  const hits = [...listRefs(repo).keys()].filter((n) => n.includes(`/${reqId}-`));
  if (!hits.length) return { status: 'PACKAGE_NOT_FOUND' };
  if (hits.length > 1) return { status: 'BRANCH_MISMATCH', branches: hits };
  return { status: 'BRANCH_PACKAGE_ELSEWHERE', branch: hits[0] };
}

/** After the user agreed to switch to the branch that holds the package. */
function switchElsewhere(repo, branch, pkg) {
  const dirty = zList(run(repo.dir, 'setup', 'DIRTY', { PKG: null }).stdout);
  if (dirty.length) return { status: 'BRANCH_DIRTY', paths: dirty };
  const names = listRefs(repo);
  const action = names.get(branch).local ? 'SWITCH' : 'TRACK';
  if (run(repo.dir, 'setup', 'HASPKG', { PKG: pkg }).stdout.trim()) {
    const target = action === 'SWITCH' ? branch : `origin/${branch}`;
    if (run(repo.dir, 'setup', 'GUARD', { TARGET: target, PKG: pkg }).status !== 0) return { status: 'BRANCH_PACKAGE_CONFLICT' };
  }
  const r = run(repo.dir, 'setup', action, { BRANCH: branch });
  return r.status === 0 ? { status: 'BRANCH_READY', branch } : { status: 'BRANCH_SWITCH_BLOCKED', stderr: r.stderr };
}

// ---------------------------------------------------------------- Phase B / C harness

function blocked(reason, extra) {
  return { status: 'COMMIT_BLOCKED', reason, ...(extra || {}) };
}

function unstage(repo, born, paths) {
  run(repo.dir, 'commit', born ? 'UNSTAGE' : 'UNSTAGE_UNBORN', { PATHS: paths });
}

function stageAndCommit(repo, paths, message, born) {
  const a = run(repo.dir, 'commit', 'ADD', { PATHS: paths });
  if (a.status !== 0) { unstage(repo, born, paths); return blocked('add failed', { stderr: a.stderr }); }
  const staged = nameList(run(repo.dir, 'commit', 'INDEX').stdout).map(norm).sort();
  if (JSON.stringify(staged) !== JSON.stringify([...paths].map(norm).sort())) {
    unstage(repo, born, paths);
    return blocked('index does not match', { staged });
  }
  const msgFile = path.join(run(repo.dir, 'commit', 'GITDIR').stdout.trim(), '3a-commit-message.txt');
  fs.writeFileSync(msgFile, message);
  let c;
  try { c = run(repo.dir, 'commit', 'COMMIT', { MESSAGE_FILE: msgFile }); } finally { fs.rmSync(msgFile, { force: true }); }
  if (c.status !== 0) { unstage(repo, born, paths); return blocked('commit failed', { stderr: c.stderr }); }
  return { status: 'COMMIT_DONE', hash: run(repo.dir, 'commit', 'SHORT').stdout.trim(), files: paths };
}

function commitTask(repo, o) {
  const pkg = o.pkg === undefined ? PKG : o.pkg;
  if (run(repo.dir, 'commit', 'CURRENT').stdout.trim() !== (o.workingBranch || BRANCH)) return blocked('wrong branch');
  if (nameList(run(repo.dir, 'commit', 'INDEX').stdout).length) return blocked('index not empty');
  const scope = (o.scope || []).map(norm);
  if (!scope.length || scope.some((s) => /[*?]/.test(s))) return blocked('scope empty or wildcard');
  const ig = run(repo.dir, 'commit', 'IGNORED', { SCOPE: scope });
  if (ig.status === 0 && ig.stdout.trim()) return blocked('scope ignored', { ignored: ig.stdout.trim().split('\n') });
  const changedScope = zList(run(repo.dir, 'commit', 'CHANGED', { 'SCOPE hoặc PKG': scope }).stdout).map(norm);
  const stray = changedScope.filter((p) => !scope.includes(p));
  if (stray.length) return blocked('scope entry is a directory', { stray });
  if (!changedScope.length) return { status: 'COMMIT_NOTHING_STAGED' };
  const changedPkg = pkg ? zList(run(repo.dir, 'commit', 'CHANGED', { 'SCOPE hoặc PKG': [pkg] }).stdout).map(norm) : [];
  const paths = [...new Set([...changedScope, ...changedPkg])];
  const born = run(repo.dir, 'commit', 'BORN').status === 0;
  const msg = o.message || `feat(${REQ}): ${o.task || 'TASK-001'} - title\n\nRefs: FR-001\nEvidence: ${PKG}/reviews/${o.task || 'TASK-001'}-implementation.md`;
  return stageAndCommit(repo, paths, msg, born);
}

function closeCommit(repo, o = {}) {
  const pkg = o.pkg === undefined ? PKG : o.pkg;
  if (!pkg) return { status: 'CLOSING_NOT_NEEDED' };
  const changed = zList(run(repo.dir, 'commit', 'CHANGED', { 'SCOPE hoặc PKG': [pkg] }).stdout).map(norm);
  if (!changed.length) return { status: 'CLOSING_NOT_NEEDED' };
  if (run(repo.dir, 'commit', 'CURRENT').stdout.trim() !== (o.workingBranch || BRANCH)) return { status: 'CLOSING_DEFERRED', files: changed };
  if (nameList(run(repo.dir, 'commit', 'INDEX').stdout).length) return blocked('index not empty');
  const born = run(repo.dir, 'commit', 'BORN').status === 0;
  return stageAndCommit(repo, changed, o.message || `docs(${REQ}): close spec package`, born);
}

function closedHashes(repo) {
  return run(repo.dir, 'commit', 'CLOSED', { 'REQ-ID': REQ }).stdout.split('\n').map((s) => s.trim()).filter(Boolean);
}

/** The `done` row of PM's route table (DES-FLOW-003). */
function resumeDone(repo, o = {}) {
  const pkg = o.pkg === undefined ? PKG : o.pkg;
  const changed = zList(run(repo.dir, 'commit', 'CHANGED', { 'SCOPE hoặc PKG': [pkg] }).stdout);
  if (!changed.length) return { status: 'STOP' };
  if (!closedHashes(repo).length) return closeCommit(repo, o);
  if (!o.userAgrees) return { status: 'ASK_USER', files: changed };
  return closeCommit(repo, { ...o, message: `docs(${REQ}): update spec package` });
}

const filesOf = (repo, rev) => must(repo.dir, ['show', '--name-only', '--format=', '-z', rev]).split('\0').filter(Boolean).sort();
const remoteHeads = (repo) => must(repo.dir, ['ls-remote', '--heads', 'origin']);

// ---------------------------------------------------------------- tests

describe('branch-guard SKILL.md blocks', () => {
  it('has the setup and commit blocks with the commands the design requires', () => {
    const { setup, commit } = readBlocks();
    for (const n of ['INSIDE', 'CURRENT', 'DIRTY', 'BORN', 'REMOTE', 'FETCH', 'FIND', 'DEFAULT', 'AHEAD', 'HASPKG', 'GUARD', 'SWITCH', 'TRACK', 'CREATE', 'IDS']) {
      assert.ok(setup[n], `setup block lacks ${n}`);
    }
    for (const n of ['INDEX', 'IGNORED', 'CHANGED', 'ADD', 'GITDIR', 'COMMIT', 'UNSTAGE', 'UNSTAGE_UNBORN', 'CLOSED']) {
      assert.ok(commit[n], `commit block lacks ${n}`);
    }
    assert.match(setup.SWITCH, /--no-overwrite-ignore/);
    assert.match(setup.TRACK, /--no-overwrite-ignore/);
    assert.match(setup.CREATE, /--no-overwrite-ignore/);
    assert.match(setup.DIRTY, /--porcelain=v1 -z --no-renames --untracked-files=all/);
    assert.match(commit.COMMIT, /commit -F <MESSAGE_FILE>$/);
    assert.doesNotMatch(commit.COMMIT, /\s-m\s|<MESSAGE>/, 'text from tasks.md must never be put into a shell string');
    assert.match(commit.CHANGED, /--literal-pathspecs/);
    assert.match(commit.ADD, /--literal-pathspecs/);
  });

  it('no block command can discard, push, merge or force', () => {
    const { setup, commit } = readBlocks();
    for (const [name, line] of [...Object.entries(setup), ...Object.entries(commit)]) {
      assert.doesNotMatch(line, /\bpush\b|\bmerge\b|\breset\b|\bclean\b|\bcheckout\b|--force|--discard/, line);
      if (name !== 'UNSTAGE_UNBORN') assert.doesNotMatch(line, /\s-f\b/, line);
    }
    assert.match(commit.UNSTAGE_UNBORN, /rm --cached/);
  });
});

for (const autocrlf of ['true', 'false']) {
  // The `false` pass keeps only the scenarios where line endings can change the result
  // (package content kept, commits of scope and package, hooks); the rest runs once with `true`.
  const itT = autocrlf === 'true' ? it : () => {};
  describe(`branch creation (core.autocrlf=${autocrlf})`, () => {
    it('untracked package with the remote base ahead: package stays, not dirty (AC-001, AC-002)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      pushFromOther(repo, 'main', { 'upstream.txt': 'x\n' });
      writePkg(repo);
      const before = snapshot(repo, PKG);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY', JSON.stringify(r));
      assert.equal(r.branch, BRANCH);
      assert.equal(r.start, 'origin/main');
      assert.equal(cur(repo), BRANCH);
      assert.ok(samePackage(before, snapshot(repo, PKG)));
      assert.ok(exists(repo, 'upstream.txt'), 'new branch starts at the remote base');
    });

    it('package committed on a local main that the remote has not seen: START is HEAD (AC-003)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      writePkg(repo);
      commitAll(repo, 'spec');
      pushFromOther(repo, 'main', { 'upstream.txt': 'x\n' }); // remote moved on, diverged from local
      const before = snapshot(repo, PKG);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY', JSON.stringify(r));
      assert.equal(r.start, 'HEAD');
      assert.ok(samePackage(before, snapshot(repo, PKG)));
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    it('package committed and pushed, base not ahead: START is the remote base', () => {
      const repo = newRepo({ remote: true, autocrlf });
      writePkg(repo);
      commitAll(repo, 'spec');
      must(repo.dir, ['push', '-q', 'origin', 'main']);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY');
      assert.equal(r.start, 'origin/main');
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    it('no remote: package committed on local main is kept (START HEAD)', () => {
      const repo = newRepo({ autocrlf });
      writePkg(repo);
      commitAll(repo, 'spec');
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY', JSON.stringify(r));
      assert.equal(r.start, 'HEAD');
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    it('changes outside the package: BRANCH_DIRTY before any switch, nothing moves (AC-002, AC-003)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      writePkg(repo);
      put(repo, 'src/my file.js', 'user work\n');
      put(repo, 'README.md', 'edited\n');
      const h = head(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_DIRTY');
      assert.deepEqual([...r.paths].sort(), ['README.md', 'src/my file.js']);
      assert.equal(cur(repo), 'main');
      assert.equal(head(repo), h);
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    itT('stash of only the listed paths clears the dirty state and keeps the package (AC-012)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      writePkg(repo);
      put(repo, 'notes.txt', 'mine\n');
      put(repo, 'src/new.js', 'mine\n');
      const first = prepareBranch(repo);
      assert.equal(first.status, 'BRANCH_DIRTY');
      must(repo.dir, ['stash', 'push', '--include-untracked', '--', ...first.paths]);
      assert.equal(snapshot(repo, PKG).length, 3, 'package must survive the stash');
      assert.equal(prepareBranch(repo).status, 'BRANCH_READY');
    });

    itT('already on a REQ branch with another prefix: BRANCH_OK', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '-c', `feature/${REQ}-${SLUG}`]);
      writePkg(repo);
      assert.equal(prepareBranch(repo).status, 'BRANCH_OK');
    });

    it('existing local REQ branch is reused; untracked package stays (row 5)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['branch', `fix/${REQ}-${SLUG}`]);
      writePkg(repo);
      const before = snapshot(repo, PKG);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY', JSON.stringify(r));
      assert.equal(r.action, 'SWITCH');
      assert.equal(cur(repo), `fix/${REQ}-${SLUG}`);
      assert.ok(samePackage(before, snapshot(repo, PKG)));
    });

    it('REQ branch only on the remote (any prefix) is tracked (row 6)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      pushFromOther(repo, `feature/${REQ}-${SLUG}`, { 'a.txt': '1\n' });
      writePkg(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY', JSON.stringify(r));
      assert.equal(r.action, 'TRACK');
      assert.equal(cur(repo), `feature/${REQ}-${SLUG}`);
      assert.equal(must(repo.dir, ['rev-parse', '--abbrev-ref', '@{u}']).trim(), `origin/feature/${REQ}-${SLUG}`);
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    itT('several REQ branches with different names: BRANCH_MISMATCH, then the chosen one (row 7)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['branch', `feat/${REQ}-${SLUG}`]);
      must(repo.dir, ['branch', `fix/${REQ}-${SLUG}`]);
      writePkg(repo);
      const h = head(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_MISMATCH');
      assert.equal(cur(repo), 'main');
      assert.equal(head(repo), h);
      const chosen = prepareBranch(repo, { choice: `fix/${REQ}-${SLUG}` });
      assert.equal(chosen.status, 'BRANCH_READY');
      assert.equal(cur(repo), `fix/${REQ}-${SLUG}`);
    });

    itT('a REQ branch of another slug is not this REQ branch', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['branch', `feat/${REQ}-other-slug`]);
      writePkg(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY');
      assert.equal(r.action, 'CREATE');
    });

    it('on another branch: BRANCH_MISMATCH asks; "head" keeps the package, "base" without it conflicts (row 9)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '-c', 'feat/other']);
      writePkg(repo);
      commitAll(repo, 'spec on other branch');
      const h = head(repo);
      assert.equal(prepareBranch(repo).status, 'BRANCH_MISMATCH');
      assert.equal(head(repo), h);
      const conflict = prepareBranch(repo, { choice: 'base' });
      assert.equal(conflict.status, 'BRANCH_PACKAGE_CONFLICT');
      assert.equal(cur(repo), 'feat/other');
      assert.equal(head(repo), h);
      assert.equal(snapshot(repo, PKG).length, 3);
      const ok = prepareBranch(repo, { choice: 'head' });
      assert.equal(ok.status, 'BRANCH_READY');
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    itT('detached HEAD: BRANCH_MISMATCH and nothing changes (row 9)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '--detach']);
      writePkg(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_MISMATCH');
      assert.equal(cur(repo), '');
      const ok = prepareBranch(repo, { choice: 'head' });
      assert.equal(ok.status, 'BRANCH_READY');
      assert.equal(cur(repo), BRANCH);
    });

    itT('several local branches, no remote, current not a known base: BRANCH_BASE_UNKNOWN', () => {
      const repo = newRepo({ autocrlf });
      must(repo.dir, ['switch', '-q', '-c', 'work-a']);
      must(repo.dir, ['branch', 'work-b']);
      writePkg(repo);
      assert.equal(prepareBranch(repo).status, 'BRANCH_BASE_UNKNOWN');
      assert.equal(cur(repo), 'work-a');
    });

    itT('origin/HEAD missing: origin/main is used when it is the only default-like ref', () => {
      const repo = newRepo({ remote: true, originHead: false, autocrlf });
      writePkg(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY');
      assert.equal(r.base, 'origin/main');
    });

    it('repo without any commit: branch is created, package untouched (row 4)', () => {
      const repo = newRepo({ commit: false, autocrlf });
      writePkg(repo);
      const before = snapshot(repo, PKG);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_READY', JSON.stringify(r));
      assert.equal(cur(repo), BRANCH);
      assert.ok(samePackage(before, snapshot(repo, PKG)));
    });

    itT('repo without any commit and other untracked files: BRANCH_DIRTY', () => {
      const repo = newRepo({ commit: false, autocrlf });
      writePkg(repo);
      put(repo, 'main.js', 'x\n');
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_DIRTY');
      assert.deepEqual(r.paths, ['main.js']);
    });

    itT('not a Git repo: BRANCH_NOT_APPLICABLE', () => {
      const base = fs.mkdtempSync(path.join(TMP_ROOT, '3a-bg-'));
      BASES.push(base);
      const r = prepareBranch({ dir: base, base });
      assert.equal(r.status, 'BRANCH_NOT_APPLICABLE');
    });

    itT('package outside the repo: no exclusion, outside files are never read by git', () => {
      const repo = newRepo({ remote: true, autocrlf });
      const outside = path.join(repo.base, 'kb', PKG);
      fs.mkdirSync(outside, { recursive: true });
      fs.writeFileSync(path.join(outside, 'raw.md'), 'raw\n');
      const r = prepareBranch(repo, { pkg: null });
      assert.equal(r.status, 'BRANCH_READY');
      assert.equal(fs.readFileSync(path.join(outside, 'raw.md'), 'utf8'), 'raw\n');
      assert.equal(prepareBranch(repo, { pkg: null }).status, 'BRANCH_OK');
    });

    // ---- the three ways a spec used to get lost (AC-003)
    itT('existing REQ branch without the committed package: BRANCH_PACKAGE_CONFLICT, HEAD unchanged', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['branch', BRANCH]);
      writePkg(repo);
      commitAll(repo, 'spec on main');
      const h = head(repo);
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_PACKAGE_CONFLICT', JSON.stringify(r));
      assert.equal(cur(repo), 'main');
      assert.equal(head(repo), h);
      assert.equal(snapshot(repo, PKG).length, 3);
    });

    itT('same package file with other content on the target branch: BRANCH_PACKAGE_CONFLICT', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '-c', BRANCH]);
      writePkg(repo, 'branch-version');
      commitAll(repo, 'spec on branch');
      must(repo.dir, ['switch', '-q', 'main']);
      writePkg(repo, 'main-version');
      commitAll(repo, 'spec on main');
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_PACKAGE_CONFLICT');
      assert.equal(cur(repo), 'main');
      assert.match(fs.readFileSync(path.join(repo.dir, PKG, 'manifest.yaml'), 'utf8'), /main-version/);
    });

    itT('remote-only REQ branch lacking the committed package: BRANCH_PACKAGE_CONFLICT before TRACK', () => {
      const repo = newRepo({ remote: true, autocrlf });
      pushFromOther(repo, BRANCH, { 'a.txt': '1\n' });
      writePkg(repo);
      commitAll(repo, 'spec on main');
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_PACKAGE_CONFLICT');
      assert.equal(r.target, `origin/${BRANCH}`);
      assert.equal(cur(repo), 'main');
    });

    itT('untracked package colliding with the same path on the target: Git refuses, files stay (BRANCH_SWITCH_BLOCKED)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '-c', BRANCH]);
      writePkg(repo, 'branch-version');
      commitAll(repo, 'spec on branch');
      must(repo.dir, ['switch', '-q', 'main']);
      writePkg(repo, 'local-version'); // untracked here
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_SWITCH_BLOCKED', JSON.stringify(r));
      assert.equal(cur(repo), 'main');
      assert.match(fs.readFileSync(path.join(repo.dir, PKG, 'manifest.yaml'), 'utf8'), /local-version/);
    });

    it('gitignored package file with the same path on the target is not overwritten (--no-overwrite-ignore)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '-c', BRANCH]);
      writePkg(repo, 'branch-version');
      must(repo.dir, ['add', '-A']);
      must(repo.dir, ['commit', '-q', '-m', 'spec on branch']);
      must(repo.dir, ['switch', '-q', 'main']);
      put(repo, '.gitignore', 'docs/tasks/\n');
      commitAll(repo, 'ignore specs');
      writePkg(repo, 'ignored-local-version');
      assert.deepEqual(status(repo), [], 'ignored package is not reported as a change');
      const r = prepareBranch(repo);
      assert.equal(r.status, 'BRANCH_SWITCH_BLOCKED', JSON.stringify(r));
      assert.equal(cur(repo), 'main');
      assert.match(fs.readFileSync(path.join(repo.dir, PKG, 'manifest.yaml'), 'utf8'), /ignored-local-version/);
    });

    itT('package comparison catches a list or content difference after the switch (BRANCH_PACKAGE_MISMATCH)', () => {
      const repo = newRepo({ autocrlf });
      writePkg(repo);
      const before = snapshot(repo, PKG);
      assert.ok(samePackage(before, snapshot(repo, PKG)));
      put(repo, `${PKG}/design.md`, 'changed\n');
      assert.ok(!samePackage(before, snapshot(repo, PKG)), 'content change');
      put(repo, `${PKG}/design.md`, 'design v1\n');
      fs.unlinkSync(path.join(repo.dir, PKG, 'raw.md'));
      assert.ok(!samePackage(before, snapshot(repo, PKG)), 'missing file');
    });
  });

  // line endings do not matter for id allocation: run it once
  (autocrlf === 'true' ? describe : describe.skip)(`id allocation and package on another branch`, () => {
    it('package committed only on an unmerged branch is not reused (local and remote-tracking)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      fs.mkdirSync(path.join(repo.dir, 'docs/tasks/REQ-000002-old'), { recursive: true });
      assert.equal(allocateId(repo), 'REQ-000003');
      must(repo.dir, ['branch', 'fix/REQ-000003-fix-workflow-blockers']);
      assert.equal(allocateId(repo), 'REQ-000004');
      pushFromOther(repo, 'feat/REQ-000007-remote-only', { 'a.txt': '1\n' });
      must(repo.dir, ['fetch', '-q', 'origin']);
      assert.equal(allocateId(repo), 'REQ-000008');
      // pushed after the last fetch: not visible, allocation never fetches and still works offline
      pushFromOther(repo, 'feat/REQ-000020-unseen', { 'b.txt': '1\n' });
      assert.equal(allocateId(repo), 'REQ-000008');
    });

    it('repo without commit and non-git folder: directory names only', () => {
      const unborn = newRepo({ commit: false, autocrlf });
      assert.equal(allocateId(unborn), 'REQ-000001');
      fs.mkdirSync(path.join(unborn.dir, 'docs/tasks/REQ-000004-x'), { recursive: true });
      assert.equal(allocateId(unborn), 'REQ-000005');
      const plain = fs.mkdtempSync(path.join(TMP_ROOT, '3a-bg-'));
      BASES.push(plain);
      fs.mkdirSync(path.join(plain, 'docs/tasks/REQ-000009-x'), { recursive: true });
      assert.equal(allocateId({ dir: plain }), 'REQ-000010');
    });

    it('package only on an unmerged branch: BRANCH_PACKAGE_ELSEWHERE, asks, then switches (local branch)', () => {
      const repo = newRepo({ remote: true, autocrlf });
      must(repo.dir, ['switch', '-q', '-c', 'fix/REQ-000003-fix-workflow-blockers']);
      put(repo, 'docs/tasks/REQ-000003-fix-workflow-blockers/manifest.yaml', 'id: REQ-000003\n');
      commitAll(repo, 'spec');
      must(repo.dir, ['switch', '-q', 'main']);
      const pkg = 'docs/tasks/REQ-000003-fix-workflow-blockers';
      assert.ok(!exists(repo, pkg));
      const f = findElsewhere(repo, 'REQ-000003');
      assert.equal(f.status, 'BRANCH_PACKAGE_ELSEWHERE');
      assert.equal(f.branch, 'fix/REQ-000003-fix-workflow-blockers');
      assert.equal(cur(repo), 'main', 'nothing is switched before the user answers');
      const r = switchElsewhere(repo, f.branch, pkg);
      assert.equal(r.status, 'BRANCH_READY');
      assert.ok(exists(repo, `${pkg}/manifest.yaml`));
    });

    it('remote-only branch, and dirty tree stops with HEAD unchanged', () => {
      const repo = newRepo({ remote: true, autocrlf });
      const pkg = 'docs/tasks/REQ-000003-fix-workflow-blockers';
      pushFromOther(repo, 'fix/REQ-000003-fix-workflow-blockers', { [`${pkg}/manifest.yaml`]: 'id: REQ-000003\n' });
      must(repo.dir, ['fetch', '-q', 'origin']);
      const f = findElsewhere(repo, 'REQ-000003');
      assert.equal(f.status, 'BRANCH_PACKAGE_ELSEWHERE');
      put(repo, 'scratch.txt', 'x\n');
      const h = head(repo);
      const dirty = switchElsewhere(repo, f.branch, pkg);
      assert.equal(dirty.status, 'BRANCH_DIRTY');
      assert.deepEqual(dirty.paths, ['scratch.txt']);
      assert.equal(head(repo), h);
      assert.equal(cur(repo), 'main');
      fs.unlinkSync(path.join(repo.dir, 'scratch.txt'));
      const ok = switchElsewhere(repo, f.branch, pkg);
      assert.equal(ok.status, 'BRANCH_READY');
      assert.ok(exists(repo, `${pkg}/manifest.yaml`));
    });

    it('no branch: PACKAGE_NOT_FOUND; two branches: BRANCH_MISMATCH', () => {
      const repo = newRepo({ remote: true, autocrlf });
      assert.equal(findElsewhere(repo, 'REQ-000003').status, 'PACKAGE_NOT_FOUND');
      must(repo.dir, ['branch', 'feat/REQ-000003-a']);
      must(repo.dir, ['branch', 'fix/REQ-000003-a']);
      assert.equal(findElsewhere(repo, 'REQ-000003').status, 'BRANCH_MISMATCH');
    });
  });

  describe(`commit per task and closing commit (core.autocrlf=${autocrlf})`, () => {
    /** Repo on the REQ branch with src files and a package committed, a clean index. */
    function taskRepo(o = {}) {
      const repo = newRepo({ remote: true, autocrlf, commit: o.commit });
      put(repo, 'src/a.js', 'a1\n');
      put(repo, 'src/my file.js', 'm1\n');
      put(repo, 'src/old.js', 'old\n');
      writePkg(repo);
      commitAll(repo, 'baseline');
      must(repo.dir, ['push', '-q', 'origin', 'main']);
      must(repo.dir, ['switch', '-q', '-c', BRANCH]);
      return repo;
    }

    it('commits scope + package only; the user\'s file stays untracked; nothing is pushed (AC-014, AC-019)', () => {
      const repo = taskRepo();
      const remoteBefore = remoteHeads(repo);
      put(repo, 'src/a.js', 'a2\n');
      put(repo, 'src/my file.js', 'm2\n');
      put(repo, `${PKG}/manifest.yaml`, 'id: REQ-000010\ntag: v2\n');
      put(repo, `${PKG}/reviews/TASK-001-implementation.md`, 'evidence\n');
      put(repo, 'mine.txt', 'user file\n');
      const r = commitTask(repo, { scope: ['src/a.js', 'src/my file.js', 'src/not-there.js'] });
      assert.equal(r.status, 'COMMIT_DONE', JSON.stringify(r));
      assert.deepEqual(filesOf(repo, 'HEAD'), [
        `${PKG}/manifest.yaml`, `${PKG}/reviews/TASK-001-implementation.md`, 'src/a.js', 'src/my file.js',
      ].sort());
      assert.deepEqual(status(repo), ['?? mine.txt']);
      assert.equal(remoteHeads(repo), remoteBefore);
      assert.equal(must(repo.dir, ['log', '-1', '--format=%s']).trim(), `feat(${REQ}): TASK-001 - title`);
    });

    itT('a deleted file in scope is committed as a deletion', () => {
      const repo = taskRepo();
      fs.unlinkSync(path.join(repo.dir, 'src/old.js'));
      const r = commitTask(repo, { scope: ['src/old.js'] });
      assert.equal(r.status, 'COMMIT_DONE', JSON.stringify(r));
      assert.deepEqual(filesOf(repo, 'HEAD'), ['src/old.js']);
      assert.ok(!exists(repo, 'src/old.js'));
    });

    itT('path with [ ] is matched literally, siblings are not pulled in', () => {
      const repo = taskRepo();
      put(repo, 'app/[id]/page.tsx', 'p\n');
      put(repo, 'app/i/page.tsx', 'sibling\n');
      const r = commitTask(repo, { scope: ['app/[id]/page.tsx'] });
      assert.equal(r.status, 'COMMIT_DONE', JSON.stringify(r));
      assert.deepEqual(filesOf(repo, 'HEAD'), ['app/[id]/page.tsx']);
      assert.deepEqual(status(repo), ['?? app/i/page.tsx']);
    });

    itT('empty scope, wildcard and directory entries: COMMIT_BLOCKED, index stays empty', () => {
      const repo = taskRepo();
      put(repo, 'src/a.js', 'a2\n');
      const h = head(repo);
      for (const scope of [[], ['src/*'], ['src/?.js'], ['src'], ['./src']]) {
        const r = commitTask(repo, { scope });
        assert.equal(r.status, 'COMMIT_BLOCKED', JSON.stringify(scope));
      }
      assert.equal(head(repo), h);
      assert.equal(nameList(run(repo.dir, 'commit', 'INDEX').stdout).length, 0);
    });

    itT('a deleted directory entry is also blocked', () => {
      const repo = taskRepo();
      fs.rmSync(path.join(repo.dir, 'src'), { recursive: true });
      const r = commitTask(repo, { scope: ['src'] });
      assert.equal(r.status, 'COMMIT_BLOCKED');
      assert.ok(r.stray && r.stray.length >= 3, JSON.stringify(r));
    });

    itT('scope file ignored by .gitignore: COMMIT_BLOCKED with the list', () => {
      const repo = taskRepo();
      put(repo, '.gitignore', 'build/\n');
      commitAll(repo, 'ignore build');
      put(repo, 'build/out.js', 'x\n');
      put(repo, 'src/a.js', 'a2\n');
      const r = commitTask(repo, { scope: ['src/a.js', 'build/out.js'] });
      assert.equal(r.status, 'COMMIT_BLOCKED');
      assert.deepEqual(r.ignored, ['build/out.js']);
      assert.equal(nameList(run(repo.dir, 'commit', 'INDEX').stdout).length, 0);
    });

    itT('wrong branch or a non-empty index: COMMIT_BLOCKED and no commit (AC-014)', () => {
      const repo = taskRepo();
      put(repo, 'src/a.js', 'a2\n');
      const h = head(repo);
      assert.equal(commitTask(repo, { scope: ['src/a.js'], workingBranch: 'feat/REQ-000099-other' }).status, 'COMMIT_BLOCKED');
      put(repo, 'staged.txt', 's\n');
      must(repo.dir, ['add', 'staged.txt']);
      const r = commitTask(repo, { scope: ['src/a.js'] });
      assert.equal(r.status, 'COMMIT_BLOCKED');
      assert.equal(r.reason, 'index not empty');
      assert.equal(head(repo), h);
      assert.deepEqual(nameList(run(repo.dir, 'commit', 'INDEX').stdout), ['staged.txt'], 'the user\'s staged file is left alone');
    });

    itT('task without code change: COMMIT_NOTHING_STAGED although the package changed; package goes into the next commit', () => {
      const repo = taskRepo();
      put(repo, `${PKG}/reviews/TASK-001-implementation.md`, 'evidence\n');
      const h = head(repo);
      assert.equal(commitTask(repo, { scope: ['src/a.js'] }).status, 'COMMIT_NOTHING_STAGED');
      assert.equal(head(repo), h);
      put(repo, 'src/a.js', 'a2\n');
      const r = commitTask(repo, { scope: ['src/a.js'], task: 'TASK-002' });
      assert.equal(r.status, 'COMMIT_DONE');
      assert.deepEqual(filesOf(repo, 'HEAD'), [`${PKG}/reviews/TASK-001-implementation.md`, 'src/a.js'].sort());
    });

    itT('gitignored package is never forced in; scope is still committed (BR-005)', () => {
      const repo = taskRepo();
      must(repo.dir, ['rm', '-r', '-q', '--cached', PKG]);
      put(repo, '.gitignore', 'docs/tasks/\n');
      commitAll(repo, 'untrack and ignore specs');
      put(repo, `${PKG}/reviews/TASK-001-implementation.md`, 'evidence\n');
      put(repo, 'src/a.js', 'a2\n');
      const r = commitTask(repo, { scope: ['src/a.js'] });
      assert.equal(r.status, 'COMMIT_DONE', JSON.stringify(r));
      assert.deepEqual(filesOf(repo, 'HEAD'), ['src/a.js']);
      assert.equal(closeCommit(repo).status, 'CLOSING_NOT_NEEDED');
    });

    itT('package outside the repo: scope only, closing commit not needed', () => {
      const repo = taskRepo();
      put(repo, 'src/a.js', 'a2\n');
      const r = commitTask(repo, { scope: ['src/a.js'], pkg: null });
      assert.equal(r.status, 'COMMIT_DONE');
      assert.deepEqual(filesOf(repo, 'HEAD'), ['src/a.js']);
      assert.equal(closeCommit(repo, { pkg: null }).status, 'CLOSING_NOT_NEEDED');
    });

    for (const born of [true, false]) {
      it(`a rejecting pre-commit hook leaves an empty index and the files (${born ? 'repo with commits' : 'repo without commit'})`, () => {
        const repo = born ? taskRepo() : newRepo({ commit: false, autocrlf });
        const wb = born ? BRANCH : 'main';
        if (!born) { put(repo, 'src/a.js', 'a\n'); writePkg(repo); } else put(repo, 'src/a.js', 'a2\n');
        const hook = path.join(repo.dir, '.git/hooks/pre-commit');
        fs.writeFileSync(hook, '#!/bin/sh\necho rejected >&2\nexit 1\n');
        fs.chmodSync(hook, 0o755);
        const r = commitTask(repo, { scope: ['src/a.js'], workingBranch: wb });
        assert.equal(r.status, 'COMMIT_BLOCKED', JSON.stringify(r));
        assert.equal(r.reason, 'commit failed');
        assert.equal(nameList(run(repo.dir, 'commit', 'INDEX').stdout).length, 0, 'index must be empty again');
        assert.ok(exists(repo, 'src/a.js'), 'file is kept');
        assert.equal(fs.readFileSync(path.join(repo.dir, 'src/a.js'), 'utf8'), born ? 'a2\n' : 'a\n');
        if (!born) assert.equal(run(repo.dir, 'commit', 'BORN').status === 0, false, 'still no commit');
      });
    }

    it('closing commit: package files only, package clean afterwards, next REQ is not blocked; found after merge (AC-019)', () => {
      const repo = taskRepo();
      put(repo, 'src/a.js', 'a2\n');
      assert.equal(commitTask(repo, { scope: ['src/a.js'] }).status, 'COMMIT_DONE');
      put(repo, `${PKG}/reviews/qa.md`, 'qa\n');
      put(repo, `${PKG}/manifest.yaml`, 'id: REQ-000010\nstatus: done\n');
      put(repo, 'mine.txt', 'user\n');
      const r = closeCommit(repo);
      assert.equal(r.status, 'COMMIT_DONE', JSON.stringify(r));
      assert.deepEqual(filesOf(repo, 'HEAD'), [`${PKG}/manifest.yaml`, `${PKG}/reviews/qa.md`].sort());
      assert.equal(must(repo.dir, ['log', '-1', '--format=%s']).trim(), `docs(${REQ}): close spec package`);
      assert.deepEqual(status(repo), ['?? mine.txt']);
      assert.equal(closeCommit(repo).status, 'CLOSING_NOT_NEEDED');
      assert.equal(closedHashes(repo).length, 1);
      // user merges and goes back to main; mine.txt is theirs to handle
      fs.unlinkSync(path.join(repo.dir, 'mine.txt'));
      must(repo.dir, ['switch', '-q', 'main']);
      must(repo.dir, ['merge', '-q', '--no-ff', '-m', 'merge', BRANCH]);
      assert.equal(closedHashes(repo).length, 1, 'closing commit is found from main after the merge');
      const next = prepareBranch(repo, { reqId: 'REQ-000011', slug: 'next' });
      assert.equal(next.status, 'BRANCH_READY', 'package of the previous REQ does not block the next one');
    });

    itT('CLOSING_DEFERRED when not on working_branch: lists files, no switch, no commit', () => {
      const repo = taskRepo();
      put(repo, `${PKG}/reviews/qa.md`, 'qa\n');
      must(repo.dir, ['switch', '-q', 'main']);
      const h = head(repo);
      const r = closeCommit(repo);
      assert.equal(r.status, 'CLOSING_DEFERRED');
      assert.deepEqual(r.files, [`${PKG}/reviews/qa.md`]);
      assert.equal(cur(repo), 'main');
      assert.equal(head(repo), h);
    });

    itT('closing commit with a non-empty index: COMMIT_BLOCKED', () => {
      const repo = taskRepo();
      put(repo, `${PKG}/reviews/qa.md`, 'qa\n');
      put(repo, 'x.txt', '1\n');
      must(repo.dir, ['add', 'x.txt']);
      assert.equal(closeCommit(repo).status, 'COMMIT_BLOCKED');
    });

    itT('done package: nothing to commit stops; unfinished closing runs Phase C; later files ask first', () => {
      const repo = taskRepo();
      assert.equal(resumeDone(repo).status, 'STOP');
      put(repo, `${PKG}/reviews/qa.md`, 'qa\n');
      assert.equal(resumeDone(repo).status, 'COMMIT_DONE', 'no closing commit yet: Phase C runs');
      assert.equal(closedHashes(repo).length, 1);
      put(repo, `${PKG}/release-notes.md`, 'deploy\n'); // written by /deploy
      const ask = resumeDone(repo);
      assert.equal(ask.status, 'ASK_USER');
      assert.deepEqual(ask.files, [`${PKG}/release-notes.md`]);
      assert.deepEqual(status(repo), [`?? ${PKG}/release-notes.md`], 'declined: left as is');
      const done = resumeDone(repo, { userAgrees: true });
      assert.equal(done.status, 'COMMIT_DONE');
      assert.deepEqual(filesOf(repo, 'HEAD'), [`${PKG}/release-notes.md`]);
      assert.equal(closedHashes(repo).length, 1, 'the closing marker stays a single commit');
    });

    itT('without the closing commit the next REQ would stop at BRANCH_DIRTY (listing exactly the package files)', () => {
      const repo = taskRepo();
      put(repo, `${PKG}/reviews/qa.md`, 'qa\n');
      commitAll(repo, 'package committed');
      must(repo.dir, ['switch', '-q', 'main']);
      must(repo.dir, ['merge', '-q', '--ff-only', BRANCH]);
      put(repo, `${PKG}/release-notes.md`, 'deploy\n'); // written by /deploy, not committed
      const next = prepareBranch(repo, { reqId: 'REQ-000011', slug: 'next' });
      assert.equal(next.status, 'BRANCH_DIRTY');
      assert.deepEqual(next.paths, [`${PKG}/release-notes.md`]);
    });
  });
}

// ---------------------------------------------------------------- shell safety of the commit message (MAJOR-1)

function findBash() {
  const candidates = ['C:/Program Files/Git/bin/bash.exe', 'C:/Program Files (x86)/Git/bin/bash.exe', 'bash'];
  for (const c of candidates) {
    if (c !== 'bash' && !fs.existsSync(c)) continue;
    const r = spawnSync(c, ['-c', 'echo ok'], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim() === 'ok') return c;
  }
  return null;
}
const BASH = findBash();

// The commit line of 4.2.2 and of the first 4.2.3 draft: message inside a shell string.
const OLD_COMMIT_LINE = 'git commit -m "<MESSAGE>"';
const HOSTILE_TITLE = 'Fix `touch MARK1` and $(touch MARK2) with $HOME, a "quote" and back\\slash';

/** Fill placeholders by text, the way an agent composing a shell command would. */
function shellLine(line, vars) {
  return line.replace(/<([^<>]+)>/g, (m, k) => {
    assert.ok(vars[k] !== undefined, k);
    return k === 'MESSAGE_FILE' ? `'${vars[k]}'` : vars[k];
  });
}

function hostileCommit(line, viaFile) {
  const repo = newRepo({});
  put(repo, 'f.txt', 'x\n');
  must(repo.dir, ['add', 'f.txt']);
  const message = `feat(${REQ}): TASK-001 - ${HOSTILE_TITLE}\n\nRefs: FR-001\n`;
  let cmd;
  if (viaFile) {
    const mf = path.join(must(repo.dir, ['rev-parse', '--absolute-git-dir']).trim(), '3a-commit-message.txt');
    fs.writeFileSync(mf, message);
    cmd = shellLine(line, { MESSAGE_FILE: mf });
  } else cmd = shellLine(line, { MESSAGE: message.split('\n')[0] });
  assertTemp(repo.dir);
  const r = spawnSync(BASH, ['-c', cmd], { cwd: repo.dir, env: GIT_ENV, encoding: 'utf8' });
  const logged = sh(repo.dir, ['log', '-1', '--format=%B']).stdout.replace(/\s+$/, '');
  return { r, logged, message: message.replace(/\s+$/, ''), marker1: exists(repo, 'MARK1'), marker2: exists(repo, 'MARK2') };
}

function assertSafe(res) {
  assert.equal(res.marker1, false, 'backtick text was executed');
  assert.equal(res.marker2, false, '$(...) text was executed');
  assert.equal(res.logged, res.message, 'message in git log must be exact');
}

describe('commit message never goes through a shell string', { skip: BASH ? false : 'bash not available on this machine' }, () => {
  it('hostile title (backtick, $(...), $VAR, quote, backslash) is committed verbatim with no side effect', () => {
    const line = readBlocks().commit.COMMIT;
    assert.match(line, /-F <MESSAGE_FILE>/);
    assertSafe(hostileCommit(line, true));
  });

  it('the same check fails on the old -m "<MESSAGE>" line (the test has power)', () => {
    assert.throws(() => assertSafe(hostileCommit(OLD_COMMIT_LINE, false)), /executed|exact/);
    const res = hostileCommit(OLD_COMMIT_LINE, false);
    assert.ok(res.marker1 || res.marker2 || res.logged !== res.message);
  });
});

// ---------------------------------------------------------------- 4.2.2 sequences must be wrong (NFR-002, AC-017)

describe('4.2.2 command sequences (fixture) give the wrong result', () => {
  function legacyPhaseA(repo, branch) {
    const L = legacyBlock();
    const st = run(repo.dir, L, 'PHASE_A_STATUS', {});
    if (st.stdout.trim()) return { status: 'BRANCH_DIRTY', out: st.stdout };
    run(repo.dir, L, 'PHASE_A_FETCH', {});
    run(repo.dir, L, 'PHASE_A_BASE', {});
    const c = run(repo.dir, L, 'PHASE_A_CREATE', { BRANCH: branch });
    return { status: c.status === 0 ? 'BRANCH_READY' : 'FAILED' };
  }

  it('an untracked package is reported as dirty (the new sequence is not)', () => {
    const old = newRepo({ remote: true });
    writePkg(old);
    assert.equal(legacyPhaseA(old, BRANCH).status, 'BRANCH_DIRTY');
    const fresh = newRepo({ remote: true });
    writePkg(fresh);
    assert.equal(prepareBranch(fresh).status, 'BRANCH_READY');
  });

  it('a spec committed on local main disappears from the working tree (the new sequence keeps it)', () => {
    const old = newRepo({ remote: true });
    writePkg(old);
    commitAll(old, 'spec');
    assert.equal(legacyPhaseA(old, BRANCH).status, 'BRANCH_READY');
    assert.ok(!exists(old, `${PKG}/manifest.yaml`), '4.2.2 loses the committed package');
    const fresh = newRepo({ remote: true });
    writePkg(fresh);
    commitAll(fresh, 'spec');
    assert.equal(prepareBranch(fresh).status, 'BRANCH_READY');
    assert.ok(exists(fresh, `${PKG}/manifest.yaml`));
  });

  it('git add of a missing scope path fails, and the whole-repo fallback stages the user\'s file', () => {
    const L = legacyBlock();
    const repo = newRepo({ remote: true });
    put(repo, 'src/a.js', 'a\n');
    put(repo, 'mine.txt', 'user\n');
    const miss = run(repo.dir, L, 'PHASE_B_ADD', { PATHS: ['src/a.js', 'src/missing.js'] });
    assert.notEqual(miss.status, 0, '4.2.2 fails on a path that does not exist');
    run(repo.dir, L, 'PHASE_B_ADD_FALLBACK', {});
    const staged = must(repo.dir, ['diff', '--cached', '--name-only']).split('\n').filter(Boolean);
    assert.ok(staged.includes('mine.txt'), '4.2.2 fallback commits the user\'s unrelated file');
  });
});

// ---------------------------------------------------------------- multi-project path resolution (TASK-014, DES-FLOW-003)

describe('multi-project id allocation (AC-003, AC-003b, FR-012)', () => {
  it('a three-segment branch name (mode: "multi") is recognized as a REQ branch by the existing regex at allocateId\'s IDS parse (:360)', () => {
    const repo = newRepo({ remote: false });
    assert.equal(allocateId(repo), 'REQ-000001', 'empty repo, no branches: starts at REQ-000001');
    must(repo.dir, ['branch', 'feat/web/REQ-000010-demo']);
    assert.equal(
      allocateId(repo),
      'REQ-000011',
      'the three-segment branch name must be read by the same /\\/REQ-(\\d{6})-[^/]+$/ regex that reads the two-segment form'
    );
  });

  it('two separate repos, each with its own docs/tasks, both allocate REQ-000001 (AC-003, override: false)', () => {
    const repoA = newRepo({ remote: false });
    const repoB = newRepo({ remote: false });
    assert.equal(allocateId(repoA, 'docs/tasks'), 'REQ-000001');
    assert.equal(allocateId(repoB, 'docs/tasks'), 'REQ-000001');
  });

  it('two separate repos sharing the same tasksDir value get one flat REQ sequence (AC-003b, override: true)', () => {
    const repoA = newRepo({ remote: false });
    const repoB = newRepo({ remote: false });
    const shared = fs.mkdtempSync(path.join(TMP_ROOT, '3a-bg-shared-'));
    BASES.push(shared);
    // repoA.dir and repoB.dir are both "<base>/work" under TMP_ROOT, so the same
    // relative tasksDir value resolves to the same shared directory from either repo —
    // this is the only thing that varies; allocateId(repo, tasksDir) itself is untouched.
    const sharedTasksDir = path.relative(repoA.dir, shared);
    assert.equal(
      path.join(repoB.dir, sharedTasksDir),
      shared,
      'the same tasksDir value must resolve to the same shared directory from both repos'
    );
    assert.equal(allocateId(repoA, sharedTasksDir), 'REQ-000001');
    fs.mkdirSync(path.join(shared, 'REQ-000001-demo'), { recursive: true });
    assert.equal(
      allocateId(repoB, sharedTasksDir),
      'REQ-000002',
      'one flat sequence across repos: the second allocation in the shared directory continues from the first'
    );
  });

  it('the setup and commit git-command blocks still contain exactly the existing command names, nothing added', () => {
    const { setup, commit } = readBlocks();
    const SETUP_NAMES = [
      'INSIDE', 'CURRENT', 'DIRTY', 'BORN', 'REMOTE', 'FETCH', 'FIND', 'DEFAULT',
      'AHEAD', 'HASPKG', 'GUARD', 'HASH', 'SWITCH', 'TRACK', 'CREATE', 'CREATE_UNBORN', 'IDS'
    ];
    const COMMIT_NAMES = [
      'CURRENT', 'BORN', 'INDEX', 'IGNORED', 'CHANGED', 'ADD', 'GITDIR',
      'COMMIT', 'SHORT', 'UNSTAGE', 'UNSTAGE_UNBORN', 'CLOSED'
    ];
    assert.deepEqual(Object.keys(setup).sort(), [...SETUP_NAMES].sort());
    assert.deepEqual(Object.keys(commit).sort(), [...COMMIT_NAMES].sort());
    for (const [name, line] of [...Object.entries(setup), ...Object.entries(commit)]) {
      assert.doesNotMatch(line, /\bpush\b|\bmerge\b|\breset\b|\bclean\b|\bcheckout\b|--force|--discard/, line);
      if (name !== 'UNSTAGE_UNBORN') assert.doesNotMatch(line, /\s-f\b/, line);
    }
  });
});
