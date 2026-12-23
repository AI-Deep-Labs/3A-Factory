'use strict';

const fs = require('fs');
const path = require('path');
const { ROOT, result, exists, read } = require('./lib');
const yamlLite = require('./yaml-lite');
const schemaLite = require('./json-schema-lite');

const SCHEMA_REL = '.agents/schemas/spec-package-manifest.schema.json';
const TEMPLATE_REL = '.agents/templates/SPEC-PACKAGE-MANIFEST-template.yaml';

/** Read manifest YAML (yaml-lite subset). Throws YamlUnsupportedError. */
function parseSimpleYaml(text) {
  return yamlLite.parse(text);
}

function loadSchema() {
  return JSON.parse(read(SCHEMA_REL));
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function validateManifestObject(manifest, folderName) {
  const details = [];
  if (!isPlainObject(manifest)) {
    return ['manifest is not a mapping'];
  }
  try {
    const r = schemaLite.validate(loadSchema(), manifest);
    details.push(...r.errors);
  } catch (err) {
    if (err instanceof schemaLite.SchemaKeywordError) details.push(err.message);
    else throw err;
  }
  if (folderName) {
    const m = folderName.match(/^REQ-([0-9]{6})-(.+)$/);
    if (!m) details.push(`invalid package folder: ${folderName}`);
    else {
      if (manifest.id !== `REQ-${m[1]}`) details.push('folder/manifest id mismatch');
      if (manifest.slug !== m[2]) details.push('folder/manifest slug mismatch');
    }
  }
  return details;
}

function validateManifestText(text, folderName) {
  let manifest;
  try {
    manifest = parseSimpleYaml(text);
  } catch (err) {
    if (err instanceof yamlLite.YamlUnsupportedError) {
      return result(false, 'MANIFEST_INVALID', [`${err.message} (${err.reason})`]);
    }
    throw err;
  }
  const details = validateManifestObject(manifest, folderName);
  return details.length
    ? result(false, 'MANIFEST_INVALID', details)
    : result(true, 'MANIFEST_VALID', []);
}

function validateManifestFile(manifestPath, folderName) {
  if (!fs.existsSync(manifestPath)) {
    return result(false, 'MANIFEST_INVALID', ['manifest missing']);
  }
  return validateManifestText(fs.readFileSync(manifestPath, 'utf8'), folderName);
}

function validateSchemaJson() {
  if (!exists(SCHEMA_REL)) return result(false, 'MANIFEST_INVALID', ['schema missing']);
  try {
    const schema = JSON.parse(read(SCHEMA_REL));
    schemaLite.assertSupported(schema);
    return result(true, 'MANIFEST_VALID', ['schema parsed and every keyword is supported by the built-in checker']);
  } catch (err) {
    return result(false, 'MANIFEST_INVALID', [err.message]);
  }
}

/** Template with placeholders replaced by sample values. */
function renderTemplateManifest() {
  const text = read(TEMPLATE_REL)
    .replace(/\{\{REQ_ID\}\}/g, 'REQ-000999')
    .replace(/\{\{SLUG\}\}/g, 'template-check')
    .replace(/\{\{TITLE\}\}/g, 'Template check')
    .replace(/\{\{RISK\}\}/g, 'low');
  return { text, folderName: 'REQ-000999-template-check' };
}

function listPackageManifests(relRoot) {
  const abs = path.join(ROOT, relRoot);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((n) => fs.statSync(path.join(abs, n)).isDirectory())
    .sort()
    .map((n) => ({ label: `${relRoot}/${n}`, file: path.join(abs, n, 'manifest.yaml'), folder: n }))
    .filter((e) => /^REQ-/.test(e.folder));
}

/** Validate every manifest in docs/tasks, examples/spec-packages and the rendered template. */
function validateAllManifests() {
  const details = [];
  for (const rel of ['docs/tasks', 'examples/spec-packages']) {
    for (const e of listPackageManifests(rel)) {
      const r = validateManifestFile(e.file, e.folder);
      if (!r.ok) details.push(...r.details.map((d) => `${e.label}: ${d}`));
    }
  }
  if (!exists(TEMPLATE_REL)) {
    details.push(`${TEMPLATE_REL}: template missing`);
  } else {
    const { text, folderName } = renderTemplateManifest();
    if (/\{\{[A-Z_]+\}\}/.test(text)) details.push(`${TEMPLATE_REL}: unknown placeholder left after substitution`);
    const r = validateManifestText(text, folderName);
    if (!r.ok) details.push(...r.details.map((d) => `${TEMPLATE_REL}: ${d}`));
  }
  return details.length
    ? result(false, 'MANIFEST_INVALID', details)
    : result(true, 'MANIFEST_VALID', []);
}

module.exports = {
  parseSimpleYaml,
  validateManifestObject,
  validateManifestText,
  validateManifestFile,
  validateSchemaJson,
  validateAllManifests,
  renderTemplateManifest
};
