'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function skill(name) {
  return fs.readFileSync(path.join(ROOT, '.agents/skills', name, 'SKILL.md'), 'utf8');
}

describe('workflow regression (static)', () => {
  it('spec is package orchestrator and stops for APPROVED_SPEC_PACKAGE', () => {
    const s = skill('spec');
    assert.match(s, /Package Orchestrator/i);
    assert.match(s, /APPROVED_SPEC_PACKAGE/);
    assert.doesNotMatch(s, /Write `docs\/requirements\/REQ-.*-spec\.md`/);
  });

  it('ownership: requirements/design/tasks/acceptance', () => {
    assert.match(skill('requirements'), /Business Truth/);
    assert.match(skill('design'), /Technical Truth/);
    assert.match(skill('tasks'), /Execution Truth/);
    assert.match(skill('acceptance'), /Verification Truth/);
  });

  it('develop approval and dependency gates', () => {
    const d = skill('develop');
    assert.match(d, /APPROVED_SPEC_PACKAGE/);
    assert.match(d, /TASK_DEPENDENCY_BLOCKED|dependencies == done/);
    assert.match(d, /APPROVAL_REQUIRED/);
  });

  it('project-manager alone marks task done', () => {
    const pm = skill('project-manager');
    assert.match(pm, /tasks\.<TASK_ID>\.status/);
    assert.match(pm, /ONLY agent allowed to set task status to `done`/i);
  });

  it('qa bounded loop and defect routing', () => {
    const q = skill('qa');
    assert.match(q, /max = 3|Maximum attempts:\s*\*\*3\*\*/i);
    assert.match(q, /QA_IMPLEMENTATION_BUG/);
    assert.match(q, /QA_SPEC_DEFECT/);
    assert.match(q, /invalidated/);
    assert.match(q, /QA_LOOP_LIMIT_REACHED/);
  });

  it('converge does not mark done', () => {
    const c = skill('converge');
    assert.match(c, /awaiting_user_review/);
    assert.match(c, /Do \*\*not\*\* set `done`/);
  });

  it('deploy requires APPROVED_DEPLOY', () => {
    const d = skill('deploy');
    assert.match(d, /APPROVED_DEPLOY/);
    assert.match(d, /DEPLOY_APPROVAL_REQUIRED/);
    assert.match(d, /manifest\.status == done/);
  });

  it('project-manager routes states', () => {
    const pm = skill('project-manager');
    assert.match(pm, /awaiting_approval/);
    assert.match(pm, /APPROVED_USER_REVIEW/);
    assert.match(pm, /converge/);
    assert.match(pm, /Slash invocation \(mandatory\)/);
    assert.match(pm, /Session orchestration/);
    assert.match(pm, /do not skip phases/i);
  });

  it('triage allocates REQ ids from docs/tasks directory names', () => {
    const t = skill('triage');
    assert.match(t, /docs\/tasks\//);
    assert.match(t, /next\s*=\s*max\s*\+\s*1/i);
    assert.match(t, /000001/);
    assert.match(t, /Never/i);
    assert.doesNotMatch(t, /allocate-id/);
  });

  it('auto-intake governance markers', () => {
    const agents = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
    const workflowRule = fs.readFileSync(
      path.join(ROOT, '.agents/commands/ai-workflow.md'),
      'utf8'
    );
    const pm = skill('project-manager');

    assert.match(agents, /Auto-intake/);
    assert.match(agents, /Intent gate/);
    assert.match(agents, /ONBOARDING_REQUIRED/);
    assert.match(agents, /project-manager/);
    assert.match(workflowRule, /Auto-intake/);
    assert.match(pm, /Auto-intake entry/);
    assert.match(pm, /### Intent gate/);
    assert.match(pm, /AUTO-ACTIVATE/);
    assert.match(pm, /Session orchestration/);
    assert.match(pm, /ONBOARDING_REQUIRED/);
    assert.doesNotMatch(pm, /^disable-model-invocation:\s*true$/m);
    const agentMode = fs.readFileSync(
      path.join(ROOT, '.agents/rules/agent-mode.md'),
      'utf8'
    );
    assert.match(agentMode, /When these rules apply/);
    assert.match(agentMode, /When these rules do NOT apply/);
  });

  it('PM runs the branch step after triage and before develop, and delegates commits', () => {
    const pm = skill('project-manager');
    assert.match(pm, /## Branch step \(branch-guard Phase A\)/);
    assert.match(pm, /before every call to `develop`/);
    for (const token of [
      'BRANCH_READY', 'BRANCH_OK', 'BRANCH_NOT_APPLICABLE', 'BRANCH_DIRTY', 'BRANCH_MISMATCH',
      'BRANCH_BASE_UNKNOWN', 'BRANCH_PACKAGE_CONFLICT', 'BRANCH_PACKAGE_MISMATCH',
      'BRANCH_SWITCH_BLOCKED', 'BRANCH_PACKAGE_ELSEWHERE', 'CLOSING_DEFERRED',
      'CLOSING_NOT_NEEDED', 'COMMIT_DONE', 'COMMIT_NOTHING_STAGED', 'COMMIT_BLOCKED'
    ]) {
      assert.ok(pm.includes(token), 'project-manager missing ' + token);
    }
    assert.match(pm, /Do not run commits yourself/);
    assert.match(pm, /only role that commits/);
    assert.match(pm, /git stash push --include-untracked -- <PATHS>/);
    assert.doesNotMatch(pm, /only `review` may/);
    assert.doesNotMatch(pm, /Do not commit or push/);
  });

  it('PM routes spec to architect and spec-review to reviewer, one subagent per skill', () => {
    const pm = skill('project-manager');
    const cfg = JSON.parse(
      fs.readFileSync(path.join(ROOT, '.agents/configs/subagents.json'), 'utf8')
    );
    const owners = {};
    for (const [key, agent] of Object.entries(cfg)) {
      for (const s of agent.mapped_skills) {
        (owners[s] = owners[s] || []).push(key);
      }
    }
    for (const [s, keys] of Object.entries(owners)) {
      assert.equal(keys.length, 1, s + ' is mapped to ' + keys.join(', '));
    }
    assert.deepEqual(owners.spec, ['architect']);
    assert.deepEqual(owners['spec-review'], ['reviewer']);
    assert.match(pm, /\| `requirements` \| `business_analyst` \|/);
    assert.match(pm, /\| `spec` \| `architect` \|/);
    assert.match(pm, /\| `validating` \|.*\| `spec-review` \| `reviewer` \|/);
    assert.match(skill('spec'), /SPEC_READY_FOR_REVIEW/);
  });

  it('project-manager command is a pointer that keeps the install markers', () => {
    const cmd = fs.readFileSync(
      path.join(ROOT, '.agents/commands/project-manager.md'),
      'utf8'
    );
    assert.match(cmd, /MANDATORY PM MODE/);
    assert.match(cmd, /Session orchestration/);
    assert.match(cmd, /Slash invocation \(mandatory\)/);
    assert.match(cmd, /\.agents\/skills\/project-manager\/SKILL\.md/);
    assert.ok(cmd.split(/\r?\n/).length < 30, 'command must stay a short pointer');
    assert.doesNotMatch(cmd, /only `review` may/);
  });

  it('triage allocates ids from branch names too and leaves the manifest to PM', () => {
    const t = skill('triage');
    assert.match(t, /`IDS`/);
    assert.match(t, /branch name/i);
    assert.match(t, /PM creates `manifest\.yaml`/);
    assert.doesNotMatch(t, /feature\/REQ-<NNNNNN>/);
  });

  it('analyze returns BRANCH_REQUIRED and treats discovery as optional', () => {
    const a = skill('analyze');
    assert.match(a, /BRANCH_REQUIRED/);
    assert.match(a, /Optional:\s*\n- `discovery\.md`/);
    const mandatory = a.split('Optional:')[0].split('Mandatory:')[1];
    assert.doesNotMatch(mandatory, /discovery\.md/);
  });

  it('PM handles BRANCH_REQUIRED on a done guard, moves to qa, and spec flow is labelled by mode', () => {
    const pm = skill('project-manager');
    assert.match(pm, /already `done`.*do \*\*not\*\* run Phase A again/s);
    assert.match(pm, /PM writes `status: qa` and routes `qa`/);
    const spec = skill('spec');
    assert.match(spec, /→ requirements\s+\[direct mode only/);
    assert.match(spec, /→ spec-review\s+\[direct mode only/);
  });

  it('natural language approval gates', () => {
    const contract = fs.readFileSync(
      path.join(ROOT, '.agents/contracts/spec-package.md'),
      'utf8'
    );
    const agents = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
    const spec = skill('spec');
    const pm = skill('project-manager');
    const deploy = skill('deploy');

    assert.match(contract, /5\.4\.1/);
    assert.match(contract, /User confirmation \(natural language\)/);
    assert.match(agents, /confirmation question|5\.4\.1/i);
    assert.match(spec, /natural language|confirmation question|5\.4\.1/i);
    assert.match(pm, /Approval gates \(natural language\)/);
    assert.match(deploy, /confirmation question|natural language|5\.4\.1/i);
    assert.ok(
      fs.existsSync(
        path.join(ROOT, '.agents/templates/APPROVAL-CONFIRMATION-template.md')
      )
    );
  });
});

describe('multi-project path resolution (static, DES-TEST-003)', () => {
  it('contract § 5.9 describes both modes and the four new failure tokens', () => {
    const contract = fs.readFileSync(
      path.join(ROOT, '.agents/contracts/spec-package.md'),
      'utf8'
    );
    assert.match(contract, /## 5\.9 Path Resolution/);
    assert.match(contract, /mode\s*==\s*"single"/);
    assert.match(contract, /mode\s*==\s*"multi"/);
    for (const token of [
      'PROJECTS_NOT_SET',
      'PROJECT_ROOT_INVALID',
      'TARGET_PROJECT_AMBIGUOUS',
      'CROSS_PROJECT_SPLIT_REQUIRED'
    ]) {
      assert.ok(contract.includes(`\`${token}\``), `contract missing ${token}`);
    }
  });

  it('project-manager has the target_project step and the ask-to-choose rule', () => {
    const pm = skill('project-manager');
    assert.match(pm, /Determine `target_project`/);
    assert.match(pm, /TARGET_PROJECT_AMBIGUOUS/);
    assert.match(pm, /ask\s+\*\*one\*\*\s+question/i);
  });

  it('onboarding has the mode/projects[] step', () => {
    const o = skill('onboarding');
    assert.match(o, /Declare workspace topology \(`mode`\)/);
    assert.match(o, /mode:\s*"multi"/);
    assert.match(o, /projects\[\]/);
  });

  it('branch-guard states the cwd rule and the three-segment branch form clearly', () => {
    const bg = skill('branch-guard');
    assert.match(bg, /Never run a Git command at the workspace root/);
    assert.match(bg, /working directory `<repo_root>\/<target_project\.root>`/);
    assert.match(bg, /three segments/);
    assert.match(bg, /<target_project\.name>\/<REQ-id>-<slug>/);
  });
});
