'use strict';

// Documentation validator (REQ-000003, FR-011, DES-TEST-003).
// Static checks of the documents that ship with the package. It only catches
// the patterns below; it cannot judge whether a sentence is true, so the
// reviewer still reads the changed documents by hand.
//
// Rules (each detail starts with the rule id):
//   DOC_VERSION        package.json, package-lock.json, README badge and link, CHANGELOG, release notes agree
//   DOC_COUNTS         skill / command / subagent counts in README and AGENTS.md equal the files on disk
//   DOC_README_COMMIT  README no longer says "no commit/push by default" and states the local-commit rule
//   DOC_STALE_COMMIT   "auto-commit" as a non-goal or default is gone from the docs
//   DOC_ROLES          docs do not say that only `review` marks a task done
//   DOC_FOREIGN_PATH   no example path of another project in README, context files and docs
//   DOC_PLATFORM_TOOLS docs do not name a platform tool (the only table is in agent-mode.md)
//   DOC_RELEASE_NOTES  release notes of the current version carry the required sections

const fs = require('fs');
const path = require('path');
const { ROOT, result } = require('./lib');
const { DISTINCTIVE_TOOLS, COMMON_TOOLS } = require('./instruction-consistency');

const CONTEXT_FILES = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md'];
// Text that describes the lifecycle: stale wording about commits or roles matters here.
const LIFECYCLE_DOCS = [
  'README.md',
  'docs/commands.md',
  'docs/workflow.md',
  'docs/approvals.md',
  'docs/architecture/spec-package.md',
  'docs/architecture/v4-subagent-orchestration.md',
  'docs/architecture/publish-npm.md'
];
// docs/tasks holds feature packages (their own review); docs/evaluations is a dated v3 study.
const DOC_SCAN_EXCLUDED = ['docs/tasks', 'docs/evaluations'];

const FOREIGN_PATH = /(?:^|[^A-Za-z0-9_])(?:Libraries|Presentation|Plugins)\//;
const OLD_NO_COMMIT = [/Không\s+commit\s*\/\s*push\s+mặc\s+định/i, /no\s+commit\s*\/\s*push\s+by\s+default/i];
const ROLE_WRONG = [
  { id: 'only review marks done', re: /(?:chỉ|only)\s+`?review`?\s+(?:đánh\s+dấu|may\s+mark|marks?)/i },
  { id: 'review alone marks', re: /review\s+alone\s+marks/i }
];

function rd(root, rel) {
  const file = path.join(root, ...rel.split('/'));
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

function listMarkdown(root, relDir, acc) {
  const full = path.join(root, ...relDir.split('/'));
  if (!fs.existsSync(full)) return acc;
  for (const name of fs.readdirSync(full).sort()) {
    const rel = `${relDir}/${name}`;
    if (DOC_SCAN_EXCLUDED.includes(rel)) continue;
    const st = fs.statSync(path.join(full, name));
    if (st.isDirectory()) listMarkdown(root, rel, acc);
    else if (name.endsWith('.md')) acc.push(rel);
  }
  return acc;
}

function docFiles(root) {
  return ['README.md', ...listMarkdown(root, 'docs', [])];
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function countOnDisk(root) {
  const dirs = (rel) => {
    const full = path.join(root, ...rel.split('/'));
    return fs.existsSync(full) ? fs.readdirSync(full) : [];
  };
  const skills = dirs('.agents/skills').filter((n) =>
    fs.existsSync(path.join(root, '.agents', 'skills', n, 'SKILL.md'))
  ).length;
  const commandNames = dirs('.agents/commands').filter((n) => n.endsWith('.md'));
  const agents = dirs('.agents/agents').filter((n) => n.endsWith('.md')).length;
  const slash = commandNames.filter((n) => n !== 'ai-workflow.md').length;
  return { skills, commands: commandNames.length, slash, agents };
}

function checkVersion(root, details) {
  const pkgText = rd(root, 'package.json');
  if (pkgText === null) {
    details.push('DOC_VERSION: package.json: missing');
    return null;
  }
  let pkg;
  try {
    pkg = JSON.parse(pkgText);
  } catch (err) {
    details.push(`DOC_VERSION: package.json: not valid JSON (${err.message})`);
    return null;
  }
  const v = pkg.version;
  if (typeof v !== 'string' || !/^\d+\.\d+\.\d+$/.test(v)) {
    details.push(`DOC_VERSION: package.json: version "${v}" is not x.y.z`);
    return null;
  }

  const lockText = rd(root, 'package-lock.json');
  if (lockText === null) {
    details.push('DOC_VERSION: package-lock.json: missing');
  } else {
    try {
      const lock = JSON.parse(lockText);
      if (lock.version !== v) details.push(`DOC_VERSION: package-lock.json: version "${lock.version}" differs from package.json "${v}"`);
      const rootPkg = lock.packages && lock.packages[''];
      if (!rootPkg || rootPkg.version !== v) {
        details.push(`DOC_VERSION: package-lock.json: packages[""].version "${rootPkg && rootPkg.version}" differs from package.json "${v}"`);
      }
    } catch (err) {
      details.push(`DOC_VERSION: package-lock.json: not valid JSON (${err.message})`);
    }
  }

  const readme = rd(root, 'README.md');
  if (readme === null) {
    details.push('DOC_VERSION: README.md: missing');
  } else {
    const badge = /badge\/version-([0-9A-Za-z.]+)-[A-Za-z]+/.exec(readme);
    if (!badge) details.push('DOC_VERSION: README.md: version badge not found');
    else if (badge[1] !== v) details.push(`DOC_VERSION: README.md: badge says ${badge[1]}, package.json says ${v}`);
    if (!readme.includes(`release-notes/${v}.md`)) {
      details.push(`DOC_VERSION: README.md: no link to release-notes/${v}.md`);
    }
  }

  const changelog = rd(root, 'CHANGELOG.md');
  if (changelog === null) {
    details.push('DOC_VERSION: CHANGELOG.md: missing');
  } else {
    const first = /^## \[([^\]]+)\]/m.exec(changelog);
    if (!first) details.push('DOC_VERSION: CHANGELOG.md: no "## [x.y.z]" entry');
    else if (first[1] !== v) details.push(`DOC_VERSION: CHANGELOG.md: newest entry is ${first[1]}, package.json says ${v}`);
  }

  const notes = rd(root, `release-notes/${v}.md`);
  if (notes === null) {
    details.push(`DOC_VERSION: release-notes/${v}.md: missing`);
  } else {
    const title = notes.split('\n').find((l) => l.trim() !== '') || '';
    if (!title.includes(v)) details.push(`DOC_VERSION: release-notes/${v}.md: first line does not name ${v}`);
    const field = /\*\*Version:\*\*\s*([0-9A-Za-z.\-]+)/.exec(notes);
    if (!field || field[1] !== v) details.push(`DOC_VERSION: release-notes/${v}.md: "**Version:**" is ${field ? field[1] : 'missing'}, expected ${v}`);
  }
  return v;
}

function checkCounts(root, details) {
  const disk = countOnDisk(root);
  const defs = [
    { name: 'skills', re: /(\d+)\s+skills?\b/gi, expected: disk.skills, required: true },
    { name: 'command files', re: /(\d+)\s+(?:command\s+files?|tệp\s+command)/gi, expected: disk.commands, required: true },
    { name: 'slash commands', re: /(\d+)\s+(?:slash\s+commands?|lệnh\s+slash)/gi, expected: disk.slash, required: true }
  ];
  const agentDef = { name: 'subagents', re: /(\d+)\s+(?:persona\s+)?sub-?agents?\b/gi, expected: disk.agents, required: true };
  const plan = [
    ['README.md', [...defs, agentDef]],
    ['AGENTS.md', defs]
  ];
  for (const [file, list] of plan) {
    const text = rd(root, file);
    if (text === null) {
      details.push(`DOC_COUNTS: ${file}: missing`);
      continue;
    }
    for (const def of list) {
      const hits = [...text.matchAll(def.re)];
      if (hits.length === 0) {
        if (def.required) details.push(`DOC_COUNTS: ${file}: does not state the number of ${def.name} (disk has ${def.expected})`);
        continue;
      }
      for (const h of hits) {
        if (Number(h[1]) !== def.expected) {
          details.push(`DOC_COUNTS: ${file}:${lineOf(text, h.index)}: says ${h[1]} ${def.name}, disk has ${def.expected}`);
        }
      }
    }
  }
}

function checkReadmeCommit(root, details) {
  const text = rd(root, 'README.md');
  if (text === null) return;
  for (const re of OLD_NO_COMMIT) {
    const m = re.exec(text);
    if (m) details.push(`DOC_README_COMMIT: README.md:${lineOf(text, m.index)}: still says no commit/push by default`);
  }
  if (!/release[-_ ]manager/i.test(text) || !/commit\s+local|local\s+commit/i.test(text)) {
    details.push('DOC_README_COMMIT: README.md: does not say that the release-manager makes local commits');
  }
  if (!/(?:không|never)[^.\n]*push|push[^.\n]*(?:không|never)/i.test(text)) {
    details.push('DOC_README_COMMIT: README.md: does not say that nothing is pushed');
  }
}

function checkLifecycleWording(root, details) {
  for (const rel of [...LIFECYCLE_DOCS, 'AGENTS.md']) {
    const text = rd(root, rel);
    if (text === null) {
      if (rel !== 'AGENTS.md') details.push(`DOC_STALE_COMMIT: ${rel}: missing`);
      continue;
    }
    const stale = /auto-commit/i.exec(text);
    if (stale) details.push(`DOC_STALE_COMMIT: ${rel}:${lineOf(text, stale.index)}: "auto-commit" contradicts BR-005 (local commit by release-manager after review)`);
    for (const rule of ROLE_WRONG) {
      const m = rule.re.exec(text);
      if (m) details.push(`DOC_ROLES: ${rel}:${lineOf(text, m.index)}: "${rule.id}" contradicts contract § 5.10`);
    }
  }
}

function checkForeignPaths(root, details) {
  const files = [...new Set([...docFiles(root), ...CONTEXT_FILES])];
  for (const rel of files) {
    const text = rd(root, rel);
    if (text === null) continue;
    text.split('\n').forEach((line, i) => {
      if (FOREIGN_PATH.test(line)) details.push(`DOC_FOREIGN_PATH: ${rel}:${i + 1}: example path of another project`);
    });
  }
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function checkPlatformTools(root, details) {
  const names = new RegExp(`(?<![A-Za-z0-9_])(?:${DISTINCTIVE_TOOLS.map(escapeRe).join('|')})(?![A-Za-z0-9_])`);
  const common = new RegExp('`(?:' + COMMON_TOOLS.map(escapeRe).join('|') + ')`');
  for (const rel of docFiles(root)) {
    const text = rd(root, rel);
    if (text === null) continue;
    text.split('\n').forEach((line, i) => {
      const a = names.exec(line);
      const b = common.exec(line);
      const hit = a || b;
      if (hit) {
        details.push(`DOC_PLATFORM_TOOLS: ${rel}:${i + 1}: platform tool name "${hit[0].replace(/`/g, '')}" (the only table is .agents/rules/agent-mode.md; describe the capability instead)`);
      }
    });
  }
}

function checkReleaseNotes(root, version, details) {
  if (!version) return;
  const rel = `release-notes/${version}.md`;
  const text = rd(root, rel);
  if (text === null) return; // DOC_VERSION already reports the missing file
  const need = (ok, what) => {
    if (!ok) details.push(`DOC_RELEASE_NOTES: ${rel}: missing ${what}`);
  };
  const headings = text.split('\n').filter((l) => /^#{1,4}\s/.test(l));
  need(headings.some((h) => /nâng\s+cấp|upgrade/i.test(h)), 'an upgrade section (a heading naming "nâng cấp" or "upgrade")');
  need(text.includes(`3a-factory@${version}`), `the upgrade command with 3a-factory@${version}`);
  need(text.includes('ROLLBACK WARNING'), 'the "ROLLBACK WARNING" paragraph');
  need(text.includes('ROLLBACK WARNING') && text.includes('spec_config.json') && text.includes('--force'),
    'rollback detail (spec_config.json reset by --force on 4.2.2)');
  need(text.includes('raw.md') && (/gitignore/i.test(text) || text.includes('docs_root')),
    'the note that raw.md is committed with the package and how to avoid it (gitignore or docs_root)');
  need(text.includes('COMMIT_BLOCKED'), 'COMMIT_BLOCKED for in-progress REQs with a directory or * scope');
  need(text.includes('ST-005') && /Node\s+18/.test(text), 'the ST-005 / Node 18 limit');
  need(/preserved/i.test(text), 'the installer "preserved" behaviour for spec_config.json');
}

function inspectDocumentation(root = ROOT) {
  const details = [];
  const version = checkVersion(root, details);
  checkCounts(root, details);
  checkReadmeCommit(root, details);
  checkLifecycleWording(root, details);
  checkForeignPaths(root, details);
  checkPlatformTools(root, details);
  checkReleaseNotes(root, version, details);
  return { details };
}

function validateDocumentation(root = ROOT) {
  const { details } = inspectDocumentation(root);
  return details.length
    ? result(false, 'DOCUMENTATION_INVALID', details)
    : result(true, 'DOCUMENTATION_VALID', []);
}

module.exports = { validateDocumentation, inspectDocumentation, countOnDisk };
