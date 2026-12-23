'use strict';

/**
 * Minimal JSON Schema checker for the manifest schema (DES-DATA-002).
 * No dependencies. Supported keywords:
 *   type, const, enum, pattern, minLength, minimum, format (date-time only),
 *   required, properties, patternProperties, additionalProperties, items,
 *   oneOf, $ref (only "#/$defs/<name>").
 * Annotation keywords ($schema, $id, title, description, $defs) are ignored as
 * constraints. Any other keyword stops with `SCHEMA_KEYWORD_UNSUPPORTED: <location>`
 * (the whole schema is walked before any data is checked).
 */

const KNOWN = new Set([
  'type', 'const', 'enum', 'pattern', 'minLength', 'minimum', 'format',
  'required', 'properties', 'patternProperties', 'additionalProperties',
  'items', 'oneOf', '$ref'
]);
const ANNOTATION = new Set(['$schema', '$id', 'title', 'description', '$defs']);
const TYPES = new Set(['string', 'integer', 'number', 'boolean', 'object', 'array', 'null']);
const REF_RE = /^#\/\$defs\/([^/]+)$/;

class SchemaKeywordError extends Error {
  constructor(location) {
    super(`SCHEMA_KEYWORD_UNSUPPORTED: ${location}`);
    this.name = 'SchemaKeywordError';
    this.code = 'SCHEMA_KEYWORD_UNSUPPORTED';
    this.location = location;
  }
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function bad(loc) {
  return new SchemaKeywordError(loc);
}

function checkSchema(schema, loc, root) {
  if (!isPlainObject(schema)) throw bad(loc);
  for (const key of Object.keys(schema)) {
    const here = `${loc}/${key}`;
    const val = schema[key];
    if (ANNOTATION.has(key)) {
      if (key === '$defs') {
        if (!isPlainObject(val)) throw bad(here);
        for (const name of Object.keys(val)) checkSchema(val[name], `${here}/${name}`, root);
      }
      continue;
    }
    if (!KNOWN.has(key)) throw bad(here);
    switch (key) {
      case 'type':
        if (typeof val !== 'string' || !TYPES.has(val)) throw bad(here);
        break;
      case 'enum':
        if (!Array.isArray(val)) throw bad(here);
        break;
      case 'pattern':
        try {
          new RegExp(val);
        } catch (e) {
          throw bad(here);
        }
        break;
      case 'minLength':
      case 'minimum':
        if (typeof val !== 'number') throw bad(here);
        break;
      case 'format':
        if (val !== 'date-time') throw bad(here);
        break;
      case 'required':
        if (!Array.isArray(val) || val.some((r) => typeof r !== 'string')) throw bad(here);
        break;
      case 'properties':
        if (!isPlainObject(val)) throw bad(here);
        for (const name of Object.keys(val)) checkSchema(val[name], `${here}/${name}`, root);
        break;
      case 'patternProperties':
        if (!isPlainObject(val)) throw bad(here);
        for (const pat of Object.keys(val)) {
          try {
            new RegExp(pat);
          } catch (e) {
            throw bad(`${here}/${pat}`);
          }
          checkSchema(val[pat], `${here}/${pat}`, root);
        }
        break;
      case 'additionalProperties':
        if (typeof val !== 'boolean') checkSchema(val, here, root);
        break;
      case 'items':
        checkSchema(val, here, root);
        break;
      case 'oneOf':
        if (!Array.isArray(val) || val.length === 0) throw bad(here);
        val.forEach((s, i) => checkSchema(s, `${here}/${i}`, root));
        break;
      case '$ref': {
        const m = typeof val === 'string' ? val.match(REF_RE) : null;
        if (!m || !isPlainObject(root.$defs) || !isPlainObject(root.$defs[m[1]])) throw bad(here);
        break;
      }
      default:
        break;
    }
  }
}

function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (Number.isInteger(v)) return 'integer';
  return typeof v;
}

function matchesType(type, v) {
  switch (type) {
    case 'string': return typeof v === 'string';
    case 'integer': return typeof v === 'number' && Number.isInteger(v);
    case 'number': return typeof v === 'number' && Number.isFinite(v);
    case 'boolean': return typeof v === 'boolean';
    case 'object': return isPlainObject(v);
    case 'array': return Array.isArray(v);
    case 'null': return v === null;
    default: return false;
  }
}

function isDateTime(s) {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$/);
  if (!m) return false;
  const [, y, mo, d, h, mi, se] = m.map(Number);
  if (mo < 1 || mo > 12 || d < 1 || h > 23 || mi > 59 || se > 60) return false;
  const dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  return d <= dim;
}

function joinKey(p, k) {
  return p ? `${p}.${k}` : k;
}

function label(p) {
  return p || '(root)';
}

function run(schema, value, p, root, errors) {
  if (schema.$ref !== undefined) {
    const name = schema.$ref.match(REF_RE)[1];
    run(root.$defs[name], value, p, root, errors);
  }
  if (schema.type !== undefined && !matchesType(schema.type, value)) {
    errors.push(`${label(p)}: expected ${schema.type}, got ${typeOf(value)}`);
    return;
  }
  if (schema.const !== undefined && JSON.stringify(schema.const) !== JSON.stringify(value)) {
    errors.push(`${label(p)}: must equal ${JSON.stringify(schema.const)}`);
  }
  if (schema.enum !== undefined) {
    const s = JSON.stringify(value);
    if (!schema.enum.some((e) => JSON.stringify(e) === s)) {
      errors.push(`${label(p)}: value ${s} is not one of ${JSON.stringify(schema.enum)}`);
    }
  }
  if (typeof value === 'string') {
    if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${label(p)}: value ${JSON.stringify(value)} does not match pattern ${schema.pattern}`);
    }
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${label(p)}: shorter than minLength ${schema.minLength}`);
    }
    if (schema.format === 'date-time' && !isDateTime(value)) {
      errors.push(`${label(p)}: value ${JSON.stringify(value)} is not a valid date-time`);
    }
  }
  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(`${label(p)}: ${value} is below minimum ${schema.minimum}`);
  }
  if (isPlainObject(value)) {
    for (const r of schema.required || []) {
      if (!Object.prototype.hasOwnProperty.call(value, r)) {
        errors.push(`missing required field: ${joinKey(p, r)}`);
      }
    }
    const props = schema.properties || {};
    const patterns = Object.keys(schema.patternProperties || {});
    for (const key of Object.keys(value)) {
      const child = joinKey(p, key);
      let matched = false;
      if (Object.prototype.hasOwnProperty.call(props, key)) {
        matched = true;
        run(props[key], value[key], child, root, errors);
      }
      for (const pat of patterns) {
        if (new RegExp(pat).test(key)) {
          matched = true;
          run(schema.patternProperties[pat], value[key], child, root, errors);
        }
      }
      if (!matched && schema.additionalProperties !== undefined) {
        if (schema.additionalProperties === false) {
          errors.push(`unknown field: ${child}`);
        } else if (schema.additionalProperties !== true) {
          run(schema.additionalProperties, value[key], child, root, errors);
        }
      }
    }
  }
  if (Array.isArray(value) && schema.items !== undefined) {
    value.forEach((item, i) => run(schema.items, item, `${p}[${i}]`, root, errors));
  }
  if (schema.oneOf !== undefined) {
    let passed = 0;
    for (const sub of schema.oneOf) {
      const tmp = [];
      run(sub, value, p, root, tmp);
      if (tmp.length === 0) passed++;
    }
    if (passed !== 1) {
      errors.push(`${label(p)}: value ${JSON.stringify(value)} does not match exactly one allowed form`);
    }
  }
}

/** Walk the whole schema; throws SchemaKeywordError on unsupported keywords. */
function assertSupported(schema) {
  checkSchema(schema, '#', schema);
}

/** Returns { ok, errors }. Throws SchemaKeywordError before checking data. */
function validate(schema, data) {
  assertSupported(schema);
  const errors = [];
  run(schema, data, '', schema, errors);
  return { ok: errors.length === 0, errors };
}

module.exports = { validate, assertSupported, SchemaKeywordError };
