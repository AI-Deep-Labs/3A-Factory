'use strict';

/**
 * Regression test for the 4.2.2 manifest defects (FR-005, FR-006, FR-007, DES-TEST-001).
 * Uses ONLY the API that already exists in 4.2.2: `validateManifestFile`,
 * `validateSchemaJson` and the schema file. It therefore fails on the 4.2.2 tree
 * for the real defects (schema without `git`, discovery required, validator that
 * never applies the schema), not because a new module is missing.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { validateManifestFile, validateSchemaJson } = require('../scripts/validation/validate-manifest');

const ROOT = path.resolve(__dirname, '..');
const FOLDER = 'REQ-000777-fixture-4-2-2';
const SCHEMA = JSON.parse(
  fs.readFileSync(path.join(ROOT, '.agents/schemas/spec-package-manifest.schema.json'), 'utf8')
);
const BASE = fs
  .readFileSync(path.join(__dirname, 'fixtures/manifest-4.2.2-template.yaml'), 'utf8')
  .replace(/\r\n/g, '\n');

function check(text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3a-regress-'));
  const file = path.join(dir, 'manifest.yaml');
  fs.writeFileSync(file, text, 'utf8');
  return validateManifestFile(file, FOLDER);
}

describe('manifest regression (4.2.2 defects)', () => {
  it('schema describes the git section the template writes', () => {
    assert.ok(SCHEMA.properties.git, 'schema must define properties.git');
    assert.deepEqual(
      SCHEMA.properties.git.properties.branch_guard_status.enum.slice().sort(),
      ['awaiting_user_action', 'done', 'not_applicable', 'pending']
    );
  });

  it('schema marks discovery optional and allows spec_review', () => {
    assert.ok(!SCHEMA.properties.artifacts.required.includes('discovery'));
    assert.ok(SCHEMA.properties.artifacts.properties.spec_review);
  });

  it('a manifest from the 4.2.2 template is accepted', () => {
    const r = check(BASE);
    assert.equal(r.ok, true, r.details.join('; '));
  });

  it('a manifest without discovery and with spec_review is accepted', () => {
    const text = BASE.replace(/^ {2}discovery: discovery\.md\n/m, '').replace(
      /^ {2}acceptance: acceptance\.md\n/m,
      '  acceptance: acceptance.md\n  spec_review: spec-review.md\n'
    );
    assert.notEqual(text, BASE);
    const r = check(text);
    assert.equal(r.ok, true, r.details.join('; '));
  });

  it('a manifest with unknown field, bad enum or bad git value is rejected (validator applies the schema)', () => {
    assert.equal(check(BASE + 'surprise: 1\n').ok, false, 'unknown root field');
    assert.equal(check(BASE.replace('status: new', 'status: finished')).ok, false, 'bad status enum');
    assert.equal(
      check(BASE.replace('branch_guard_status: pending', 'branch_guard_status: later')).ok,
      false,
      'bad branch_guard_status'
    );
    assert.equal(check(BASE.replace('commits: {}', 'commits:\n    TASK-1: abcdef1')).ok, false, 'bad commit key');
  });

  it('the shipped schema file is well-formed', () => {
    assert.equal(validateSchemaJson().ok, true);
  });
});
