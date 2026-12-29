'use strict';

// Instruction consistency validator (REQ-000003, DES-TEST-002).
// Static scan of the shipped instruction files. It only catches the known
// patterns below; it cannot detect a different wording of the same wrong idea,
// so the reviewer must still read changed instruction files by hand.

const fs = require('fs');
const path = require('path');
const { ROOT, result } = require('./lib');

const ROOT_CONTEXT_FILES = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md'];
const AGENT_MODE = '.agents/rules/agent-mode.md';
const CONTRACT = '.agents/contracts/spec-package.md';
const SCHEMA = '.agents/schemas/spec-package-manifest.schema.json';
const MANIFEST_TEMPLATE = '.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml';
const SUBAGENTS = '.agents/configs/subagents.json';
const PM_SKILL = '.agents/skills/project-manager/SKILL.md';
const PM_COMMAND = '.agents/commands/project-manager.md';

const TABLE_START = '<!-- platform-tools:start -->';
const TABLE_END = '<!-- platform-tools:end -->';

const PATH_RESOLUTION_START = '<!-- path-resolution:start -->';
const PATH_RESOLUTION_END = '<!-- path-resolution:end -->';
const SKILL_FILE_RE = /^\.agents\/skills\/([^/]+)\/SKILL\.md$/;

// DES-TEST-001(a): the 22 skills that must carry the canonical path-resolution
// block byte-for-byte (contract § 5.9.3 is the source; never compared skill to skill).
const PATH_RESOLUTION_SKILLS = [
  'acceptance', 'adr', 'analyze', 'branch-guard', 'build-docs-api-spec',
  'build-docs-sdd', 'converge', 'deploy', 'design', 'develop', 'grill-me',
  'handoff', 'onboarding', 'project-manager', 'qa', 'requirements', 'review',
  'spec', 'spec-review', 'specification-synthesizer', 'tasks', 'triage'
];

// Step 0: the canonical block itself must still carry these literal rules.
const REQUIRED_NEEDLES = [
  'Remove trailing slash',
  'create it recursively if not exists',
  'PROJECT_NOT_SET',
  'CONFIG_PATH_INVALID',
  '<path>/<project>/tasks/',
  '<repo_root>/docs/tasks/',
  'PROJECTS_NOT_SET',
  'PROJECT_ROOT_INVALID',
  'TARGET_PROJECT_AMBIGUOUS'
];

// Step 4: (file, exact literal substring) pairs — never a filename-only or
// line-number exemption (design.md § DES-MIG-003 "Có nên mở rộng…"). No `triage`
// entry: after REQ-000006 TASK-005 that file has no line left containing the needle.
//
// `branch-guard` was added after the original 4-entry design (design.md §
// DES-MIG-003 / tasks.md TASK-013 said "đúng bốn mục"): design.md § DES-FLOW-003
// item (2) and acceptance.md AC-013 mandate this exact illustrative sentence
// verbatim (`branch-guard/SKILL.md:100`, added by TASK-008) — it demonstrates the
// real `web/docs/tasks/REQ-…` → `docs/tasks/REQ-…` path transformation, so it
// cannot be reworded to avoid the needle without losing the thing it documents.
const PATH_HARDCODE_ALLOWLIST = [
  { file: 'handoff', substring: 'file:///docs/tasks/REQ-000001-example-feature/tasks.md' },
  { file: 'build-docs-sdd', substring: '`design.md` trong `docs/tasks/REQ-…/`' },
  { file: 'project-manager', substring: "'làm tiếp package docs/tasks/REQ-…'" },
  { file: 'onboarding', substring: 'đường dẫn nội bộ repo là `docs/tasks/REQ-*`' },
  { file: 'branch-guard', substring: '`docs_root = <repo_root>/web/docs/tasks/REQ-…` gives `<PKG> = docs/tasks/REQ-…`, not `web/docs/tasks/REQ-…`.' }
];

// DES-TEST-001(b): the four new failure tokens must be listed in both
// § 5.8 (ownership matrix) and § 5.9.5 (failure tokens) of the contract.
const NEW_FAILURE_TOKENS = [
  'PROJECTS_NOT_SET',
  'PROJECT_ROOT_INVALID',
  'TARGET_PROJECT_AMBIGUOUS',
  'CROSS_PROJECT_SPLIT_REQUIRED'
];

const REQUIRED_ARTIFACTS = ['raw', 'analysis', 'requirements', 'design', 'tasks', 'acceptance'];
const OPTIONAL_ARTIFACTS = ['discovery', 'spec_review'];

// Names that identify one platform. Matched on word boundary, case-sensitive,
// everywhere outside the table.
const DISTINCTIVE_TOOLS = [
  'invoke_subagent',
  'ask_question',
  'edit_file',
  'write_file',
  'replace_file_content',
  'write_to_file',
  'AskUserQuestion'
];
// Common words: only reported when the whole backtick span equals the word.
const COMMON_TOOLS = ['Agent', 'Edit', 'Write'];

// DES-API-001 table, cell by cell. Order of the names inside a cell is not checked.
const EXPECTED_TABLE = {
  Delegate: { claude: ['Agent'], antigravity: ['invoke_subagent'] },
  'Ask the user': { claude: ['AskUserQuestion'], antigravity: ['ask_question'] },
  'Edit files': {
    claude: ['Edit', 'Write'],
    antigravity: ['edit_file', 'write_file', 'replace_file_content', 'write_to_file']
  }
};

const NEGATION = /\b(not|never|nor|cannot|can't|don't|doesn't|without|no)\b|không|\bmust\s+not\b/i;
const PROHIBITION = /\b(never|do\s+not|do\s+\*\*not\*\*|don't|must\s+not|must\s+never|không)\b/i;

// Role wording that contradicts contract § 5.10. Applied per sentence; a sentence
// that carries a negation ("must not", "never") is a prohibition and is skipped.
const ROLE_RULES = [
  { id: 'ONLY_REVIEW_MAY_MARK', re: /\bonly\s+`?review(?:er)?`?\s+(?:may|can|is\s+allowed\s+to)\s+(?:mark|set|write|update)/i },
  { id: 'REVIEW_ALONE_MARKS', re: /\breview(?:er)?\s+alone\s+(?:marks?|sets?|writes?|decides)/i },
  { id: 'REVIEWER_MARKS_DONE_OR_MANIFEST', re: /\breview(?:er)?(?:\s+skill)?\s+(?:marks?|sets?|writes?|updates?|moves?)\b[^.\n]*\b(?:done|manifest(?:\.yaml)?)\b/i },
  { id: 'NON_PM_WRITES_MANIFEST', re: /\b(?:developer|develop|qa|converge|spec-review|release[- ]manager|triage|analyze|architect|business[- ]analyst)\s+(?:marks?|sets?|updates?|writes?)\b[^.\n]*\bmanifest\.yaml\b/i },
  { id: 'NON_RM_COMMITS', re: /\b(?:project-manager|PM|developer|reviewer|qa|converge|triage|architect)\s+(?:runs?|creates?|makes?|performs?|does)\s+(?:the\s+|a\s+|each\s+)?(?:git\s+)?commits?\b/i },
  { id: 'PM_COMMITS', re: /\b(?:project-manager|PM)\s+commits\b/i },
  { id: 'ROLE_PUSHES_OR_MERGES', re: /\b(?:project-manager|PM|release[- ]manager|developer|reviewer|qa|converge|agent)\s+(?:may\s+|can\s+)?(?:pushes|push|merges|merge)\b(?!\s+(?:or|nor)\s+merge[^.]*not)/i },
  { id: 'MARK_TASK_DONE_BY_OTHER', re: /\b(?:developer|develop|qa|converge|release[- ]manager)\s+(?:marks?|sets?)\s+(?:the\s+)?(?:task\s+)?(?:`?status`?\s+)?(?:to\s+)?`?done`?/i }
];

// Phrases that are wrong in themselves, whatever the sentence looks like.
const FORBIDDEN_PHRASES = [
  { id: 'ONLY_REVIEW_MAY_MARK_DONE', re: /only\s+`?review`?\s+may\s+mark/i },
  { id: 'REVIEW_ALONE_MARKS_TASKS', re: /review\s+alone\s+marks\s+tasks/i }
];

const DESTRUCTIVE_GIT = [
  { id: 'discard', re: /\bdiscard/i },
  { id: 'reset --hard', re: /reset\s+--hard/i },
  { id: 'git clean', re: /git\s+clean\b/i },
  { id: 'git add -A', re: /git\s+add\s+-A\b/ }
];

function norm(text) {
  return text.replace(/\r\n/g, '\n');
}

function listFiles(root, relDir, acc) {
  const full = path.join(root, relDir);
  if (!fs.existsSync(full)) return acc;
  for (const name of fs.readdirSync(full).sort()) {
    const rel = relDir ? `${relDir}/${name}` : name;
    const st = fs.statSync(path.join(root, rel));
    if (st.isDirectory()) listFiles(root, rel, acc);
    else acc.push(rel);
  }
  return acc;
}

function loadFiles(root) {
  const files = new Map();
  const add = (rel) => {
    const full = path.join(root, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      files.set(rel, norm(fs.readFileSync(full, 'utf8')));
    }
  };
  for (const rel of ROOT_CONTEXT_FILES) add(rel);
  for (const rel of listFiles(root, '.agents', [])) {
    if (/\.(md|json|ya?ml)$/i.test(rel)) add(rel);
  }
  return files;
}

function isMarkdown(rel) {
  return rel.endsWith('.md');
}

function sentences(line) {
  return line.split(/(?<=[.;!?])\s+|\s\|\s|;/).filter((s) => s.trim());
}

function tableRange(text) {
  const start = text.indexOf(TABLE_START);
  const end = text.indexOf(TABLE_END);
  if (start === -1 || end === -1 || end < start) return null;
  return { start, end: end + TABLE_END.length };
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// Blank the table area so later scans skip it but line numbers stay the same.
function maskTable(text) {
  const range = tableRange(text);
  if (!range) return text;
  const body = text.slice(range.start, range.end).replace(/[^\n]/g, ' ');
  return text.slice(0, range.start) + body + text.slice(range.end);
}

function backtickNames(cell) {
  return [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

function sameSet(a, b) {
  return a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');
}

// Rule 1: platform tool names ---------------------------------------------------

function checkPlatformTools(files, details) {
  const hub = files.get(AGENT_MODE);
  if (hub === undefined) {
    details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: missing`);
  } else {
    const starts = hub.split(TABLE_START).length - 1;
    const ends = hub.split(TABLE_END).length - 1;
    const range = tableRange(hub);
    if (starts !== 1 || ends !== 1 || !range) {
      details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: needs exactly one ${TABLE_START} ... ${TABLE_END} pair`);
    } else {
      const rows = hub
        .slice(range.start + TABLE_START.length, range.end - TABLE_END.length)
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.startsWith('|'))
        .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
      const byCapability = new Map(rows.slice(2).map((r) => [r[0], r]));
      for (const [capability, expected] of Object.entries(EXPECTED_TABLE)) {
        const row = byCapability.get(capability);
        if (!row || row.length !== 4) {
          details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: table row "${capability}" missing or not 4 columns`);
          continue;
        }
        const claude = backtickNames(row[1]);
        const anti = backtickNames(row[2]);
        const other = backtickNames(row[3]);
        if (!sameSet(claude, expected.claude)) {
          details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: "${capability}" Claude Code cell must name ${expected.claude.join(', ')}, found ${claude.join(', ') || 'nothing'}`);
        }
        if (!sameSet(anti, expected.antigravity)) {
          details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: "${capability}" Antigravity cell must name ${expected.antigravity.join(', ')}, found ${anti.join(', ') || 'nothing'}`);
        }
        if (other.length) {
          details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: "${capability}" last column must name no tool, found ${other.join(', ')}`);
        }
      }
      for (const name of byCapability.keys()) {
        if (!EXPECTED_TABLE[name]) details.push(`PLATFORM_TOOLS: ${AGENT_MODE}: unexpected table row "${name}"`);
      }
    }
  }

  for (const [rel, raw] of files) {
    if (!isMarkdown(rel) && !rel.endsWith('.json') && !/\.ya?ml$/.test(rel)) continue;
    const text = rel === AGENT_MODE ? maskTable(raw) : raw;
    for (const name of DISTINCTIVE_TOOLS) {
      const re = new RegExp(`(?<![A-Za-z0-9_])${name}(?![A-Za-z0-9_])`, 'g');
      for (const m of text.matchAll(re)) {
        details.push(`PLATFORM_TOOLS: ${rel}:${lineOf(text, m.index)}: platform tool name "${name}" outside the platform table; describe the capability`);
      }
    }
    for (const name of COMMON_TOOLS) {
      const re = new RegExp(`(?<!\`)\`${name}\`(?!\`)`, 'g');
      for (const m of text.matchAll(re)) {
        details.push(`PLATFORM_TOOLS: ${rel}:${lineOf(text, m.index)}: platform tool name \`${name}\` outside the platform table; describe the capability`);
      }
    }
  }
}

// Rule 2: role wording ----------------------------------------------------------

function checkRoles(files, details, notes) {
  const contract = files.get(CONTRACT);
  if (contract === undefined) {
    details.push(`ROLES: ${CONTRACT}: missing`);
  } else {
    const idx = contract.indexOf('## 5.10 Roles and state writes');
    if (idx === -1) {
      details.push(`ROLES: ${CONTRACT}: missing "5.10 Roles and state writes"`);
    } else {
      const section = contract.slice(idx);
      const need = [
        ['reviewer returns PASSED or FAILED', /\|\s*Reviewer\s*\|[^|\n]*`PASSED`\s+or\s+`FAILED`/],
        ['PM writes manifest.yaml and task Status', /\|\s*project-manager \(PM\)\s*\|[^|\n]*`manifest\.yaml`[^|\n]*`Status`/],
        ['release-manager commits', /\|\s*release-manager\s*\|\s*Commit:/]
      ];
      for (const [label, re] of need) {
        if (!re.test(section)) details.push(`ROLES: ${CONTRACT}: § 5.10 table lost the row "${label}"`);
      }
    }
  }

  for (const [rel, raw] of files) {
    if (!isMarkdown(rel)) continue;
    const lines = raw.split('\n');
    lines.forEach((line, i) => {
      for (const p of FORBIDDEN_PHRASES) {
        if (p.re.test(line)) details.push(`ROLES: ${rel}:${i + 1}: ${p.id}: "${line.trim().slice(0, 100)}"`);
      }
      for (const s of sentences(line)) {
        if (NEGATION.test(s)) continue;
        for (const rule of ROLE_RULES) {
          if (rule.re.test(s)) details.push(`ROLES: ${rel}:${i + 1}: ${rule.id}: "${s.trim().slice(0, 100)}"`);
        }
      }
      // `tasks.<TASK_ID>.status` must be explained as the Status field in tasks.md.
      if (line.includes('tasks.<TASK_ID>.status')) {
        const window = lines.slice(Math.max(0, i - 1), i + 2).join(' ');
        if (!/tasks\.md/.test(window)) {
          details.push(`ROLES: ${rel}:${i + 1}: \`tasks.<TASK_ID>.status\` must say it is the Status field in tasks.md`);
        }
      }
      // Advisory: "never push autonomously" implies a supervised push is allowed.
      if (/\bpush\b[^.\n]*\bautonomously\b/i.test(line) || /\bonly\s+push\b/i.test(line)) {
        notes.push(`ROLES: ${rel}:${i + 1}: wording suggests a push is allowed in some case; contract § 5.10 says no role pushes`);
      }
    });
  }

  // The command must stay a pointer, not a second copy of the PM rules.
  const cmd = files.get(PM_COMMAND);
  if (cmd !== undefined && /\|\s*Package state\s*\|/.test(cmd)) {
    details.push(`ROLES: ${PM_COMMAND}: holds a copy of the PM routing table; it must point to the skill`);
  }
}

// Rule 3: artifact lists --------------------------------------------------------

function parseContractArtifacts(contract) {
  const out = { required: null, optional: null };
  for (const m of contract.matchAll(/^\|\s*(Required|Optional)\s*\|\s*([^|\n]+)\|/gm)) {
    const keys = backtickNames(m[2]);
    if (m[1] === 'Required') out.required = keys;
    else out.optional = keys;
  }
  return out;
}

function checkArtifacts(files, details, notes) {
  const contract = files.get(CONTRACT);
  if (contract !== undefined) {
    const lists = parseContractArtifacts(contract);
    if (!lists.required || !sameSet(lists.required, REQUIRED_ARTIFACTS)) {
      details.push(`ARTIFACTS: ${CONTRACT}: Required artifact keys must be ${REQUIRED_ARTIFACTS.join(', ')}, found ${lists.required ? lists.required.join(', ') : 'none'}`);
    }
    if (!lists.optional || !sameSet(lists.optional, OPTIONAL_ARTIFACTS)) {
      details.push(`ARTIFACTS: ${CONTRACT}: Optional artifact keys must be ${OPTIONAL_ARTIFACTS.join(', ')}, found ${lists.optional ? lists.optional.join(', ') : 'none'}`);
    }
    if (!/discovery\.md\s+\(optional\)/.test(contract)) {
      details.push(`ARTIFACTS: ${CONTRACT}: package structure must mark discovery.md as (optional)`);
    }
  }

  const schemaText = files.get(SCHEMA);
  if (schemaText !== undefined) {
    try {
      const art = JSON.parse(schemaText).properties.artifacts;
      if (!sameSet(art.required || [], REQUIRED_ARTIFACTS)) {
        details.push(`ARTIFACTS: ${SCHEMA}: artifacts.required must be ${REQUIRED_ARTIFACTS.join(', ')}, found ${(art.required || []).join(', ')}`);
      }
      const props = Object.keys(art.properties || {});
      if (!sameSet(props, [...REQUIRED_ARTIFACTS, ...OPTIONAL_ARTIFACTS])) {
        details.push(`ARTIFACTS: ${SCHEMA}: artifacts.properties must be the six required plus ${OPTIONAL_ARTIFACTS.join(', ')}, found ${props.join(', ')}`);
      }
    } catch (err) {
      details.push(`ARTIFACTS: ${SCHEMA}: cannot read artifacts definition (${err.message})`);
    }
  } else {
    details.push(`ARTIFACTS: ${SCHEMA}: missing`);
  }

  const template = files.get(MANIFEST_TEMPLATE);
  if (template !== undefined) {
    const block = template.match(/^artifacts:\n((?:[ \t]+[^\n]*\n?)+)/m);
    const keys = block ? [...block[1].matchAll(/^\s+([a-z_]+):/gm)].map((m) => m[1]) : [];
    if (!sameSet(keys, [...REQUIRED_ARTIFACTS, ...OPTIONAL_ARTIFACTS])) {
      details.push(`ARTIFACTS: ${MANIFEST_TEMPLATE}: artifacts keys must be the six required plus ${OPTIONAL_ARTIFACTS.join(', ')}, found ${keys.join(', ')}`);
    }
    if (block && /^\s+discovery:/m.test(block[1]) && !/discovery:[^\n]*#[^\n]*optional/i.test(block[1])) {
      notes.push(`ARTIFACTS: ${MANIFEST_TEMPLATE}: discovery key has no "optional" note`);
    }
  }
  const readme = files.get('README.md');
  if (readme !== undefined) {
    readme.split('\n').forEach((line, i) => {
      if (/discovery\.md/.test(line) && !/optional/i.test(line)) {
        notes.push(`ARTIFACTS: README.md:${i + 1}: discovery.md listed without an "optional" note`);
      }
    });
  }

  for (const [rel, raw] of files) {
    if (!isMarkdown(rel)) continue;
    const lines = raw.split('\n');
    // A "Mandatory" list must not contain discovery.md.
    lines.forEach((line, i) => {
      if (/^\s*(?:\*\*)?Mandatory\b[^\n]*:(?:\*\*)?\s*$/i.test(line)) {
        for (let j = i + 1; j < lines.length; j++) {
          const item = lines[j];
          if (/^\s*[-*]\s/.test(item)) {
            if (/discovery(?:\.md)?\b/i.test(item)) {
              details.push(`ARTIFACTS: ${rel}:${j + 1}: discovery.md listed under "Mandatory"`);
            }
          } else if (item.trim() === '' || /^(Optional|#)/i.test(item.trim())) {
            break;
          } else {
            break;
          }
        }
      }
      for (const s of sentences(line)) {
        if (!/\b(?:discovery(?:\.md)?|spec-review\.md|spec_review)\b/i.test(s)) continue;
        if (NEGATION.test(s) || /optional|if present|if it exists|when it exists|nếu có|tùy chọn/i.test(s)) continue;
        if (/\b(mandatory|required|bắt buộc|must exist)\b/i.test(s) || /\bmissing\b[^\n]*\b(blocker|blocks?|fail)/i.test(s)) {
          details.push(`ARTIFACTS: ${rel}:${i + 1}: discovery.md / spec-review.md is optional but described as required or blocking: "${s.trim().slice(0, 100)}"`);
        }
      }
    });
  }
}

// Rule 4: skill to subagent map --------------------------------------------------

function parseRouteTable(text) {
  const rows = [];
  const lines = text.split('\n');
  const head = lines.findIndex((l) => /^\|\s*Package state\s*\|/.test(l));
  if (head === -1) return null;
  for (let i = head + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    const cells = lines[i].split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length >= 4) rows.push({ line: i + 1, state: cells[0], skillCell: cells[2], subagentCell: cells[3] });
  }
  return rows;
}

function checkSubagents(files, root, details) {
  const text = files.get(SUBAGENTS);
  if (text === undefined) {
    details.push(`SUBAGENTS: ${SUBAGENTS}: missing`);
    return;
  }
  let map;
  try {
    map = JSON.parse(text);
  } catch (err) {
    details.push(`SUBAGENTS: ${SUBAGENTS}: invalid JSON (${err.message})`);
    return;
  }
  const skillDirs = listFiles(root, '.agents/skills', [])
    .filter((f) => f.endsWith('/SKILL.md'))
    .map((f) => f.split('/')[2]);
  const owners = new Map();
  for (const [key, def] of Object.entries(map)) {
    if (def.persona_path && !fs.existsSync(path.join(root, def.persona_path))) {
      details.push(`SUBAGENTS: ${SUBAGENTS}: ${key}: persona_path ${def.persona_path} does not exist`);
    }
    for (const skill of def.mapped_skills || []) {
      if (!skillDirs.includes(skill)) {
        details.push(`SUBAGENTS: ${SUBAGENTS}: ${key}: mapped skill "${skill}" has no .agents/skills/${skill}/SKILL.md`);
      }
      owners.set(skill, [...(owners.get(skill) || []), key]);
    }
  }
  for (const [skill, who] of owners) {
    if (who.length > 1) details.push(`SUBAGENTS: ${SUBAGENTS}: skill "${skill}" assigned to more than one subagent (${who.join(', ')})`);
  }
  if (!(owners.get('spec') || []).length) {
    details.push(`SUBAGENTS: ${SUBAGENTS}: skill "spec" has no subagent`);
  }

  const pm = files.get(PM_SKILL);
  if (pm === undefined) {
    details.push(`SUBAGENTS: ${PM_SKILL}: missing`);
    return;
  }
  const rows = parseRouteTable(pm);
  if (!rows) {
    details.push(`SUBAGENTS: ${PM_SKILL}: routing table not found`);
    return;
  }
  const routed = new Set();
  for (const row of rows) {
    const keys = backtickNames(row.subagentCell);
    const skills = backtickNames(row.skillCell).filter((s) => skillDirs.includes(s));
    if (!keys.length) continue; // PM-only or stop rows name no subagent
    if (keys.length !== 1) {
      details.push(`SUBAGENTS: ${PM_SKILL}:${row.line}: route row must name exactly one subagent, found ${keys.length}`);
      continue;
    }
    if (!map[keys[0]]) {
      details.push(`SUBAGENTS: ${PM_SKILL}:${row.line}: subagent "${keys[0]}" is not a key of subagents.json`);
      continue;
    }
    for (const skill of skills) {
      routed.add(skill);
      if (!(map[keys[0]].mapped_skills || []).includes(skill)) {
        details.push(`SUBAGENTS: ${PM_SKILL}:${row.line}: skill "${skill}" is routed to ${keys[0]} but subagents.json does not map it there`);
      }
    }
  }
  for (const skill of routed) {
    if (!(owners.get(skill) || []).length) details.push(`SUBAGENTS: skill "${skill}" is routed by PM but has no subagent`);
  }
  if (!routed.has('spec')) details.push(`SUBAGENTS: ${PM_SKILL}: routing table never routes "spec"`);

  // Every skill folder is either owned by a subagent or listed as not routed.
  const unrouted = pm.match(/Skills PM does not route[^\n]*:\s*([^\n]+)/);
  const unroutedSkills = unrouted ? backtickNames(unrouted[1]) : [];
  if (!unrouted) details.push(`SUBAGENTS: ${PM_SKILL}: missing the "Skills PM does not route" line`);
  for (const skill of skillDirs) {
    const owned = (owners.get(skill) || []).length > 0;
    const listed = unroutedSkills.includes(skill);
    if (!owned && !listed) details.push(`SUBAGENTS: skill "${skill}" has no subagent and is not in the PM "does not route" list`);
    if (owned && listed) details.push(`SUBAGENTS: skill "${skill}" is both owned by a subagent and in the PM "does not route" list`);
  }
  for (const skill of unroutedSkills) {
    if (!skillDirs.includes(skill)) details.push(`SUBAGENTS: ${PM_SKILL}: "does not route" list names unknown skill "${skill}"`);
  }
}

// Rule 5: destructive git advice --------------------------------------------------

function checkDestructiveGit(files, details) {
  for (const [rel, raw] of files) {
    if (!isMarkdown(rel)) continue;
    raw.split('\n').forEach((line, i) => {
      for (const d of DESTRUCTIVE_GIT) {
        if (d.re.test(line) && !PROHIBITION.test(line)) {
          details.push(`DESTRUCTIVE_GIT: ${rel}:${i + 1}: "${d.id}" outside a Never / Do not line`);
        }
      }
    });
  }
}

// Rule 6: path resolution drift + stray hardcoded package paths ------------------

function extractPathBlock(text) {
  const start = text.indexOf(PATH_RESOLUTION_START);
  const end = text.indexOf(PATH_RESOLUTION_END);
  if (start === -1 || end === -1 || end < start) return null;
  return text.slice(start, end + PATH_RESOLUTION_END.length);
}

function pathBlockLineRange(raw) {
  const start = raw.indexOf(PATH_RESOLUTION_START);
  const end = raw.indexOf(PATH_RESOLUTION_END);
  if (start === -1 || end === -1) return null;
  return { startLine: lineOf(raw, start), endLine: lineOf(raw, end + PATH_RESOLUTION_END.length - 1) };
}

function checkPathResolution(files, details, notes) {
  const contract = files.get(CONTRACT);
  let canonical = null;
  if (contract === undefined) {
    details.push(`PATH_RESOLUTION: ${CONTRACT}: missing`);
  } else {
    canonical = extractPathBlock(contract);
    if (canonical === null) {
      details.push('PATH_RESOLUTION: contract: canonical block markers missing');
    } else {
      for (const needle of REQUIRED_NEEDLES) {
        if (!canonical.includes(needle)) {
          details.push(`PATH_RESOLUTION: contract: canonical block lost the required rule "${needle}"`);
        }
      }
    }
  }

  const skillFiles = new Map();
  for (const [rel, raw] of files) {
    const m = rel.match(SKILL_FILE_RE);
    if (m) skillFiles.set(m[1], { rel, raw });
  }

  for (const name of PATH_RESOLUTION_SKILLS) {
    const entry = skillFiles.get(name);
    if (!entry) {
      details.push(`PATH_RESOLUTION: .agents/skills/${name}/SKILL.md: missing the canonical path-resolution block`);
      continue;
    }
    const occurrences = entry.raw.split(PATH_RESOLUTION_START).length - 1;
    if (occurrences === 0) {
      details.push(`PATH_RESOLUTION: ${entry.rel}: missing the canonical path-resolution block`);
      continue;
    }
    if (occurrences > 1) {
      details.push(`PATH_RESOLUTION: ${entry.rel}: the block appears ${occurrences} times`);
    }
    if (canonical !== null) {
      const block = extractPathBlock(entry.raw);
      if (block !== null && block !== canonical) {
        const line = lineOf(entry.raw, entry.raw.indexOf(PATH_RESOLUTION_START));
        details.push(`PATH_RESOLUTION: ${entry.rel}: block differs from the contract copy (line ${line})`);
      }
    }
  }

  for (const [name, entry] of skillFiles) {
    if (PATH_RESOLUTION_SKILLS.includes(name)) continue;
    if (entry.raw.includes(PATH_RESOLUTION_START)) {
      details.push(`PATH_RESOLUTION: ${entry.rel}: carries the block but is not in the expected list`);
    }
  }

  // Step 4 — PATH_HARDCODE_ALLOWLIST: any line outside the marker pair that still
  // contains `docs/tasks/REQ-` after stripping that file's allowlisted substrings.
  const matched = new Set();
  for (const name of PATH_RESOLUTION_SKILLS) {
    const entry = skillFiles.get(name);
    if (!entry) continue;
    const range = pathBlockLineRange(entry.raw);
    const fileAllow = PATH_HARDCODE_ALLOWLIST.filter((a) => a.file === name);
    entry.raw.split('\n').forEach((line, i) => {
      const lineNo = i + 1;
      if (range && lineNo >= range.startLine && lineNo <= range.endLine) return;
      let rest = line;
      for (const allow of fileAllow) {
        if (rest.includes(allow.substring)) {
          matched.add(allow);
          rest = rest.split(allow.substring).join('');
        }
      }
      if (rest.includes('docs/tasks/REQ-')) {
        details.push(`PATH_RESOLUTION: ${entry.rel}:${lineNo}: hardcoded package path outside the canonical block`);
      }
    });
  }
  for (const allow of PATH_HARDCODE_ALLOWLIST) {
    if (!matched.has(allow)) {
      notes.push(`PATH_RESOLUTION: .agents/skills/${allow.file}/SKILL.md: allowlist entry "${allow.substring}" no longer matches any line; remove it`);
    }
  }
}

// Rule 7: orphaned failure tokens -------------------------------------------------

function sliceSection(text, startIdx, nextHeading) {
  const nextIdx = text.indexOf(nextHeading, startIdx);
  return nextIdx === -1 ? text.slice(startIdx) : text.slice(startIdx, nextIdx);
}

function checkFailureTokens(files, details) {
  const contract = files.get(CONTRACT);
  if (contract === undefined) {
    details.push(`FAILURE_TOKEN: ${CONTRACT}: missing`);
    return;
  }
  const idx58 = contract.indexOf('## 5.8 Failure ownership matrix');
  const idx595 = contract.indexOf('### 5.9.5 Failure tokens');
  if (idx58 === -1) {
    details.push('FAILURE_TOKEN: contract: missing "5.8 Failure ownership matrix"');
    return;
  }
  if (idx595 === -1) {
    details.push('FAILURE_TOKEN: contract: missing "5.9.5 Failure tokens"');
    return;
  }
  const section58 = sliceSection(contract, idx58, '## 5.9');
  const section595 = sliceSection(contract, idx595, '### 5.9.6');
  for (const token of NEW_FAILURE_TOKENS) {
    const in58 = section58.includes(`\`${token}\``);
    const in595 = section595.includes(`\`${token}\``);
    if (in58 && !in595) {
      details.push(`FAILURE_TOKEN: contract: "${token}" is in § 5.8 but not in § 5.9.5`);
    } else if (in595 && !in58) {
      details.push(`FAILURE_TOKEN: contract: "${token}" is in § 5.9.5 but not in § 5.8`);
    } else if (!in58 && !in595) {
      details.push(`FAILURE_TOKEN: contract: "${token}" is missing from both § 5.8 and § 5.9.5`);
    }
  }
}

function inspectInstructionConsistency(root = ROOT) {
  const files = loadFiles(root);
  const details = [];
  const notes = [];
  checkPlatformTools(files, details);
  checkRoles(files, details, notes);
  checkArtifacts(files, details, notes);
  checkSubagents(files, root, details);
  checkDestructiveGit(files, details);
  checkPathResolution(files, details, notes);
  checkFailureTokens(files, details);
  return { details, notes };
}

function validateInstructionConsistency(root = ROOT) {
  const { details, notes } = inspectInstructionConsistency(root);
  const r = details.length
    ? result(false, 'INSTRUCTION_CONSISTENCY_FAILED', details)
    : result(true, 'INSTRUCTION_CONSISTENCY_PASSED', []);
  r.notes = notes;
  return r;
}

module.exports = {
  validateInstructionConsistency,
  inspectInstructionConsistency,
  DISTINCTIVE_TOOLS,
  COMMON_TOOLS
};
