'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const yamlLite = require('../scripts/validation/yaml-lite');
const schemaLite = require('../scripts/validation/json-schema-lite');
const vm = require('../scripts/validation/validate-manifest');
const validators = require('../scripts/validation');

const ROOT = path.resolve(__dirname, '..');
const SCHEMA = JSON.parse(fs.readFileSync(path.join(ROOT, '.agents/schemas/spec-package-manifest.schema.json'), 'utf8'));

function unsupportedLine(text) {
  try {
    yamlLite.parse(text);
  } catch (err) {
    assert.ok(err instanceof yamlLite.YamlUnsupportedError, String(err));
    return err;
  }
  assert.fail('expected MANIFEST_YAML_UNSUPPORTED');
}

function tmpManifest(text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3a-manifest-'));
  const file = path.join(dir, 'manifest.yaml');
  fs.writeFileSync(file, text, 'utf8');
  return file;
}

function baseManifest() {
  return yamlLite.parse(vm.renderTemplateManifest().text);
}

// UT-001 (FR-007, DES-DATA-002)
describe('yaml-lite reader (UT-001)', () => {
  it('reads maps, lists, scalars and comments', () => {
    const v = yamlLite.parse([
      '# full line comment',
      'a: 1   # trailing',
      'b: "x # not a comment"',
      "c: 'it''s'",
      'd: true',
      'e: null',
      'f: []',
      'g: {}',
      'h: [one, "two, 2", 3]',
      'i:',
      '  - x',
      '  - y',
      'j:',
      '- p',
      '- q',
      'k:',
      '  m: 2026-12-23T03:50:35Z',
      '  n:',
      '    - id: ADR-1',
      '      path: a.md',
      '    - id: ADR-2',
      '      path: b.md',
      'url: http://host/path#frag',
      ''
    ].join('\n'));
    assert.deepEqual(v, {
      a: 1,
      b: 'x # not a comment',
      c: "it's",
      d: true,
      e: null,
      f: [],
      g: {},
      h: ['one', 'two, 2', 3],
      i: ['x', 'y'],
      j: ['p', 'q'],
      k: {
        m: '2026-12-23T03:50:35Z',
        n: [{ id: 'ADR-1', path: 'a.md' }, { id: 'ADR-2', path: 'b.md' }]
      },
      url: 'http://host/path#frag'
    });
  });

  it('reads CRLF text and key with empty value as null', () => {
    assert.deepEqual(yamlLite.parse('a:\r\nb: 1\r\n'), { a: null, b: 1 });
  });

  it('keeps an all-digit hash as an integer and a hex hash as a string', () => {
    const v = yamlLite.parse('x: 1234567\ny: 8e1881e\nz: "1234567"\n');
    assert.equal(v.x, 1234567);
    assert.equal(v.y, '8e1881e');
    assert.equal(v.z, '1234567');
  });

  const cases = [
    ['tab indentation', 'a:\n\tb: 1\n', 2],
    ['duplicate key', 'a: 1\nb: 2\na: 3\n', 3],
    ['anchor', 'a: &x 1\n', 1],
    ['alias', 'a: 1\nb: *x\n', 2],
    ['tag', 'a: !!str 1\n', 1],
    ['block scalar', 'a: |\n  text\n', 1],
    ['folded scalar', 'a: >\n  text\n', 1],
    ['one-line map with content', 'a:\n  b: {x: 1}\n', 2],
    ['multiple documents', 'a: 1\n---\nb: 2\n', 2],
    ['colon-space in unquoted value', 'a: 1\ntitle: foo: bar\n', 2],
    ['colon at end of unquoted value', 'a: foo:\n', 1],
    ['unterminated quote', 'a: "abc\n', 1],
    ['nested flow list', 'a: [[1], 2]\n', 1],
    ['bad indentation', 'a: 1\n   b: 2\n', 2]
  ];
  for (const [name, text, line] of cases) {
    it(`rejects ${name} with the line number`, () => {
      const err = unsupportedLine(text);
      assert.equal(err.line, line);
      assert.equal(err.message, `MANIFEST_YAML_UNSUPPORTED: line ${line}`);
    });
  }

  it('allows a leading document marker only once at the top', () => {
    assert.deepEqual(yamlLite.parse('---\na: 1\n'), { a: 1 });
  });
});

// UT-002 (FR-005, FR-006, FR-007, DES-DATA-001/002)
describe('json-schema-lite (UT-002)', () => {
  const ok = (schema, data) => assert.deepEqual(schemaLite.validate(schema, data).errors, []);
  const bad = (schema, data, re) => {
    const r = schemaLite.validate(schema, data);
    assert.equal(r.ok, false);
    assert.match(r.errors.join('\n'), re);
  };

  it('type', () => {
    ok({ type: 'string' }, 'a');
    ok({ type: 'integer' }, 3);
    ok({ type: 'null' }, null);
    bad({ type: 'string' }, 3, /expected string/);
    bad({ type: 'integer' }, 1.5, /expected integer/);
  });
  it('const and enum', () => {
    ok({ const: 1 }, 1);
    bad({ const: 1 }, 2, /must equal 1/);
    ok({ enum: ['a', 'b'] }, 'a');
    bad({ enum: ['a', 'b'] }, 'c', /not one of/);
  });
  it('pattern, minLength, minimum', () => {
    ok({ pattern: '^a+$' }, 'aa');
    bad({ pattern: '^a+$' }, 'b', /pattern/);
    ok({ minLength: 1 }, 'x');
    bad({ minLength: 1 }, '', /minLength/);
    ok({ minimum: 0 }, 0);
    bad({ minimum: 0 }, -1, /minimum/);
  });
  it('format date-time', () => {
    ok({ format: 'date-time' }, '2026-12-23T03:50:35Z');
    ok({ format: 'date-time' }, '2026-07-20T10:00:00.000Z');
    bad({ format: 'date-time' }, '2026-12-23', /date-time/);
    bad({ format: 'date-time' }, '2026-02-30T00:00:00Z', /date-time/);
  });
  it('required, properties, additionalProperties false with the field path', () => {
    const s = {
      type: 'object',
      required: ['a'],
      additionalProperties: false,
      properties: { a: { type: 'object', additionalProperties: false, properties: { b: { type: 'string' } } } }
    };
    ok(s, { a: { b: 'x' } });
    bad(s, {}, /missing required field: a/);
    bad(s, { a: {}, z: 1 }, /unknown field: z/);
    bad(s, { a: { c: 1 } }, /unknown field: a\.c/);
    bad(s, { a: { b: 1 } }, /a\.b: expected string/);
  });
  it('patternProperties and additionalProperties schema', () => {
    const s = {
      type: 'object',
      additionalProperties: false,
      patternProperties: { '^TASK-[0-9]{3}$': { type: 'string' } }
    };
    ok(s, { 'TASK-001': 'x' });
    bad(s, { 'TASK-1': 'x' }, /unknown field: TASK-1/);
    bad(s, { 'TASK-001': 1 }, /TASK-001: expected string/);
    const t = { type: 'object', additionalProperties: { type: 'integer', minimum: 0 } };
    ok(t, { a: 1 });
    bad(t, { a: -1 }, /a: -1 is below minimum/);
  });
  it('items and oneOf', () => {
    const s = { type: 'array', items: { type: 'string' } };
    ok(s, ['a']);
    bad(s, ['a', 1], /\[1\]: expected string/);
    const o = { oneOf: [{ type: 'string' }, { type: 'null' }] };
    ok(o, null);
    ok(o, 'x');
    bad(o, 3, /exactly one/);
  });
  it('$ref to #/$defs only', () => {
    const s = { $defs: { n: { type: 'integer' } }, type: 'object', properties: { a: { $ref: '#/$defs/n' } } };
    ok(s, { a: 1 });
    bad(s, { a: 'x' }, /a: expected integer/);
    assert.throws(() => schemaLite.validate({ $ref: 'http://x/y' }, 1), /SCHEMA_KEYWORD_UNSUPPORTED: #\/\$ref/);
    assert.throws(() => schemaLite.validate({ $ref: '#/$defs/missing' }, 1), /SCHEMA_KEYWORD_UNSUPPORTED/);
  });
  it('annotation keywords are ignored', () => {
    ok({ $schema: 'x', $id: 'y', title: 't', description: 'd', type: 'string' }, 'a');
  });
  it('rejects an unknown keyword at any position, before checking data', () => {
    assert.throws(() => schemaLite.validate({ minItems: 1 }, []), /SCHEMA_KEYWORD_UNSUPPORTED: #\/minItems/);
    assert.throws(
      () => schemaLite.validate({ properties: { a: { items: { allOf: [] } } } }, {}),
      /SCHEMA_KEYWORD_UNSUPPORTED: #\/properties\/a\/items\/allOf/
    );
    assert.throws(
      () => schemaLite.validate({ oneOf: [{ type: 'string' }, { maxLength: 1 }] }, 'a'),
      /SCHEMA_KEYWORD_UNSUPPORTED: #\/oneOf\/1\/maxLength/
    );
    assert.throws(
      () => schemaLite.validate({ $defs: { x: { not: {} } } }, 1),
      /SCHEMA_KEYWORD_UNSUPPORTED: #\/\$defs\/x\/not/
    );
    assert.throws(() => schemaLite.validate({ format: 'email' }, 'a'), /SCHEMA_KEYWORD_UNSUPPORTED: #\/format/);
  });
  it('the shipped manifest schema only uses supported keywords', () => {
    assert.doesNotThrow(() => schemaLite.assertSupported(SCHEMA));
    assert.equal(validators.validateSchemaJson().ok, true);
  });

  describe('manifest schema: git, artifacts, hashes (AC-005, AC-006)', () => {
    const run = (mutate) => {
      const m = baseManifest();
      mutate(m);
      return schemaLite.validate(SCHEMA, m);
    };
    it('accepts the template manifest, with and without git', () => {
      assert.deepEqual(run(() => {}).errors, []);
      assert.deepEqual(run((m) => { delete m.git; }).errors, []);
    });
    it('accepts every branch_guard_status including not_applicable', () => {
      for (const s of ['pending', 'awaiting_user_action', 'done', 'not_applicable']) {
        assert.deepEqual(run((m) => { m.git.branch_guard_status = s; }).errors, [], s);
      }
    });
    it('rejects an unknown branch_guard_status, commit key or git field', () => {
      assert.match(run((m) => { m.git.branch_guard_status = 'weird'; }).errors.join('\n'), /git\.branch_guard_status/);
      assert.match(run((m) => { m.git.commits = { 'TASK-1': 'abcdef1' }; }).errors.join('\n'), /unknown field: git\.commits\.TASK-1/);
      assert.match(run((m) => { m.git.extra = 1; }).errors.join('\n'), /unknown field: git\.extra/);
    });
    it('hash forms: hex string, all-digit integer, null; others rejected', () => {
      for (const h of ['abcdef1', '8e1881e', 'a'.repeat(40), 1234567, 0, null, '1234567']) {
        assert.deepEqual(run((m) => { m.git.commits = { 'TASK-001': h }; }).errors, [], String(h));
      }
      for (const h of ['xyz1234', 'abc12', 'ABCDEF1', 'a'.repeat(41), -5, 1.5, true]) {
        assert.equal(run((m) => { m.git.commits = { 'TASK-001': h }; }).ok, false, String(h));
      }
    });
    it('working_branch accepts a string or null, rejects empty string', () => {
      assert.deepEqual(run((m) => { m.git.working_branch = 'fix/REQ-000003-x'; }).errors, []);
      assert.equal(run((m) => { m.git.working_branch = ''; }).ok, false);
    });
    it('artifacts: six required, discovery and spec_review optional, others rejected', () => {
      assert.deepEqual(run((m) => { delete m.artifacts.discovery; delete m.artifacts.spec_review; }).errors, []);
      assert.deepEqual(run((m) => { delete m.artifacts.discovery; }).errors, []);
      assert.deepEqual(run((m) => { delete m.artifacts.spec_review; }).errors, []);
      for (const k of ['raw', 'analysis', 'requirements', 'design', 'tasks', 'acceptance']) {
        assert.match(run((m) => { delete m.artifacts[k]; }).errors.join('\n'), new RegExp(`missing required field: artifacts\\.${k}`));
      }
      assert.match(run((m) => { m.artifacts.notes = 'n.md'; }).errors.join('\n'), /unknown field: artifacts\.notes/);
    });
  });
});

// UT-008 (FR-011, DES-DATA-001)
describe('manifest schema: optional root project key (UT-008)', () => {
  const run = (mutate) => {
    const m = baseManifest();
    mutate(m);
    return schemaLite.validate(SCHEMA, m);
  };
  it('accepts a manifest without the project key', () => {
    assert.deepEqual(run(() => {}).errors, []);
  });
  it('accepts project: "web"', () => {
    assert.deepEqual(run((m) => { m.project = 'web'; }).errors, []);
  });
  it('accepts project: "" (workspace level or single mode)', () => {
    assert.deepEqual(run((m) => { m.project = ''; }).errors, []);
  });
  it('rejects project: "Web" (not kebab-case)', () => {
    assert.match(run((m) => { m.project = 'Web'; }).errors.join('\n'), /project/);
  });
  it('rejects project: "a/b" (not kebab-case)', () => {
    assert.match(run((m) => { m.project = 'a/b'; }).errors.join('\n'), /project/);
  });
  it('schema_version stays const 1 regardless of project', () => {
    assert.equal(run((m) => { m.project = 'web'; }).ok, true);
    assert.equal(SCHEMA.properties.schema_version.const, 1);
  });
});

// UT-003 (FR-006, FR-007, BR-002, NFR-001, NFR-002)
describe('real manifests, template and fixtures (UT-003)', () => {
  it('REQ-000001, REQ-000002, REQ-000003 and the example package pass (AC-007)', () => {
    const targets = [
      'docs/tasks/REQ-000001-spec-config-override',
      'docs/tasks/REQ-000002-onboarding-crosslink',
      'docs/tasks/REQ-000003-fix-workflow-blockers',
      'examples/spec-packages/REQ-000001-example-feature'
    ];
    for (const t of targets) {
      const r = vm.validateManifestFile(path.join(ROOT, t, 'manifest.yaml'), path.basename(t));
      assert.equal(r.ok, true, `${t}: ${r.details.join('; ')}`);
    }
  });

  it('REQ-000001 is still awaiting_user_review with the same approvals (AC-013)', () => {
    const m = yamlLite.parse(fs.readFileSync(path.join(ROOT, 'docs/tasks/REQ-000001-spec-config-override/manifest.yaml'), 'utf8'));
    assert.equal(m.status, 'awaiting_user_review');
    assert.equal(m.approval.user_review.status, 'pending');
    assert.equal(m.approval.deploy.status, 'pending');
    assert.equal(m.approval.spec_package.status, 'approved');
    const m2 = yamlLite.parse(fs.readFileSync(path.join(ROOT, 'docs/tasks/REQ-000002-onboarding-crosslink/manifest.yaml'), 'utf8'));
    assert.equal(m2.status, 'done');
    assert.equal(m2.approval.user_review.status, 'approved');
  });

  it('validateAllManifests passes and covers the rendered template', () => {
    const r = vm.validateAllManifests();
    assert.equal(r.ok, true, r.details.join('\n'));
  });

  it('the current template (placeholders replaced) passes and quotes the title', () => {
    const { text, folderName } = vm.renderTemplateManifest();
    assert.equal(vm.validateManifestText(text, folderName).ok, true);
    assert.match(fs.readFileSync(path.join(ROOT, '.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml'), 'utf8'), /^title: "\{\{TITLE\}\}"/m);
    const withColon = text.replace('title: "Template check"', 'title: "Fix: a thing"');
    assert.equal(vm.validateManifestText(withColon, folderName).ok, true);
  });

  it('a manifest made from the 4.2.2 template passes unchanged (AC-016)', () => {
    const r = vm.validateManifestFile(path.join(__dirname, 'fixtures/manifest-4.2.2-template.yaml'), 'REQ-000777-fixture-4-2-2');
    assert.equal(r.ok, true, r.details.join('; '));
    const m = yamlLite.parse(fs.readFileSync(path.join(__dirname, 'fixtures/manifest-4.2.2-template.yaml'), 'utf8'));
    assert.equal(m.schema_version, 1);
  });

  it('npm validate rule: unknown field, missing field and bad enum fail and name the path (AC-007)', () => {
    const base = fs.readFileSync(path.join(__dirname, 'fixtures/manifest-4.2.2-template.yaml'), 'utf8').replace(/\r\n/g, '\n');
    const folder = 'REQ-000777-fixture-4-2-2';
    const unknown = vm.validateManifestFile(tmpManifest(base + 'surprise: 1\n'), folder);
    assert.equal(unknown.ok, false);
    assert.match(unknown.details.join('\n'), /unknown field: surprise/);
    const missing = vm.validateManifestFile(tmpManifest(base.replace(/^risk: low\n/m, '')), folder);
    assert.match(missing.details.join('\n'), /missing required field: risk/);
    const badEnum = vm.validateManifestFile(tmpManifest(base.replace('status: new', 'status: finished')), folder);
    assert.match(badEnum.details.join('\n'), /status: value "finished"/);
    const badGit = vm.validateManifestFile(tmpManifest(base.replace('branch_guard_status: pending', 'branch_guard_status: later')), folder);
    assert.match(badGit.details.join('\n'), /git\.branch_guard_status/);
  });

  it('keeps the folder/id/slug checks and reports unsupported YAML with the line', () => {
    const base = fs.readFileSync(path.join(__dirname, 'fixtures/manifest-4.2.2-template.yaml'), 'utf8').replace(/\r\n/g, '\n');
    const mismatch = vm.validateManifestFile(tmpManifest(base), 'REQ-000777-other');
    assert.match(mismatch.details.join('\n'), /folder\/manifest slug mismatch/);
    const yaml = vm.validateManifestFile(tmpManifest(base.replace('title: Fixture from the 4.2.2 template', 'title: a: b')), 'REQ-000777-fixture-4-2-2');
    assert.equal(yaml.ok, false);
    assert.match(yaml.details.join('\n'), /MANIFEST_YAML_UNSUPPORTED: line 5/);
    assert.equal(vm.validateManifestFile(path.join(os.tmpdir(), 'no-such-manifest.yaml')).ok, false);
  });
});
