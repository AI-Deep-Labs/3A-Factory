'use strict';

/**
 * Minimal YAML reader for Spec Package manifests (DES-DATA-002).
 * No dependencies. Supports a documented subset; anything else stops with
 * `MANIFEST_YAML_UNSUPPORTED: line N` instead of being guessed.
 *
 * Supported: block maps and lists (including a list indented at the parent key),
 * `[]`, `{}`, one-line lists of scalars, quoted strings, integers, booleans,
 * `null`, full-line and trailing comments, unquoted ISO timestamps (read as strings).
 */

class YamlUnsupportedError extends Error {
  constructor(line, reason) {
    super(`MANIFEST_YAML_UNSUPPORTED: line ${line}`);
    this.name = 'YamlUnsupportedError';
    this.code = 'MANIFEST_YAML_UNSUPPORTED';
    this.line = line;
    this.reason = reason;
  }
}

function unsupported(line, reason) {
  return new YamlUnsupportedError(line, reason);
}

function isDash(text) {
  return text === '-' || text.startsWith('- ');
}

/** Remove a trailing `# comment`, ignoring `#` inside quotes. */
function stripComment(s) {
  let quote = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (quote === '"' && ch === '\\') {
        i++;
      } else if (ch === quote) {
        if (quote === "'" && s[i + 1] === "'") i++;
        else quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i - 1;
      while (j >= 0 && /\s/.test(s[j])) j--;
      if (j < 0 || s[j] === '[' || s[j] === ',') quote = ch;
      continue;
    }
    if (ch === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i);
  }
  return s;
}

function parseDoubleQuoted(s, line) {
  // s starts with `"`; returns { value, rest }
  let out = '';
  for (let i = 1; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\\') {
      const nx = s[i + 1];
      const map = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', '/': '/', 0: '\0' };
      if (nx === 'u' && /^[0-9a-fA-F]{4}$/.test(s.slice(i + 2, i + 6))) {
        out += String.fromCharCode(parseInt(s.slice(i + 2, i + 6), 16));
        i += 5;
        continue;
      }
      if (!Object.prototype.hasOwnProperty.call(map, nx)) {
        throw unsupported(line, 'unsupported escape sequence');
      }
      out += map[nx];
      i++;
      continue;
    }
    if (ch === '"') return { value: out, rest: s.slice(i + 1) };
    out += ch;
  }
  throw unsupported(line, 'unterminated double-quoted string');
}

function parseSingleQuoted(s, line) {
  let out = '';
  for (let i = 1; i < s.length; i++) {
    const ch = s[i];
    if (ch === "'") {
      if (s[i + 1] === "'") {
        out += "'";
        i++;
        continue;
      }
      return { value: out, rest: s.slice(i + 1) };
    }
    out += ch;
  }
  throw unsupported(line, 'unterminated single-quoted string');
}

function parsePlain(s, line) {
  if (/^[&*!|>%@`]/.test(s)) throw unsupported(line, 'anchor, alias, tag or block scalar');
  if (s.startsWith('[') || s.startsWith('{')) throw unsupported(line, 'malformed flow collection');
  if (/:(\s|$)/.test(s)) throw unsupported(line, 'colon followed by space or end of line in unquoted value');
  if (s === 'null') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+$/.test(s)) return Number(s);
  return s;
}

function parseScalarToken(token, line) {
  const t = token.trim();
  if (t === '') throw unsupported(line, 'empty value');
  if (t[0] === '"') {
    const { value, rest } = parseDoubleQuoted(t, line);
    if (rest.trim() !== '') throw unsupported(line, 'text after quoted string');
    return value;
  }
  if (t[0] === "'") {
    const { value, rest } = parseSingleQuoted(t, line);
    if (rest.trim() !== '') throw unsupported(line, 'text after quoted string');
    return value;
  }
  return parsePlain(t, line);
}

function splitFlowItems(inner, line) {
  const items = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote) {
      cur += ch;
      if (quote === '"' && ch === '\\') {
        cur += inner[i + 1] || '';
        i++;
      } else if (ch === quote) {
        if (quote === "'" && inner[i + 1] === "'") {
          cur += "'";
          i++;
        } else quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      if (cur.trim() === '') quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '[' || ch === '{') throw unsupported(line, 'nested flow collection');
    if (ch === ',') {
      items.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (quote) throw unsupported(line, 'unterminated quoted string in list');
  items.push(cur);
  return items;
}

/** Parse the value that follows `key:` or `- `. */
function parseInline(raw, line) {
  const s = stripComment(raw).trim();
  if (s === '') throw unsupported(line, 'empty value');
  if (s[0] === '[') {
    if (!s.endsWith(']')) throw unsupported(line, 'unterminated flow list');
    const inner = s.slice(1, -1);
    if (inner.trim() === '') return [];
    return splitFlowItems(inner, line).map((it) => parseScalarToken(it, line));
  }
  if (s[0] === '{') {
    if (s.replace(/\s+/g, '') === '{}') return {};
    throw unsupported(line, 'one-line map with content');
  }
  return parseScalarToken(s, line);
}

/** Split `key: value` ; returns null when the text is not a mapping entry. */
function splitKey(text, line) {
  let key;
  let restStart;
  if (text[0] === '"' || text[0] === "'") {
    const q = text[0] === '"' ? parseDoubleQuoted(text, line) : parseSingleQuoted(text, line);
    const after = q.rest;
    if (!(after === ':' || after.startsWith(': '))) return null;
    key = q.value;
    restStart = text.length - after.length + 1;
  } else {
    let i = -1;
    for (let j = 0; j < text.length; j++) {
      if (text[j] === ':' && (j + 1 === text.length || text[j + 1] === ' ')) {
        i = j;
        break;
      }
    }
    if (i <= 0) return null;
    key = text.slice(0, i).trimEnd();
    if (/^[\[\]{}&*!|>%@`,#]/.test(key)) return null;
    restStart = i + 1;
  }
  return { key, rest: text.slice(restStart) };
}

function parse(text) {
  const lines = [];
  const rawLines = String(text).replace(/^\uFEFF/, '').split(/\r\n|\n/);
  let seenContent = false;
  rawLines.forEach((raw, i) => {
    const n = i + 1;
    if (raw.trim() === '') return;
    const lead = raw.match(/^[ \t]*/)[0];
    const body = raw.slice(lead.length).replace(/\s+$/, '');
    if (body.startsWith('#')) return;
    if (lead.includes('\t')) throw unsupported(n, 'tab in indentation');
    if (lead.length === 0 && (body === '---' || body.startsWith('--- ') || body === '...')) {
      if (body === '---' && !seenContent) return;
      throw unsupported(n, 'multiple documents or document marker');
    }
    seenContent = true;
    lines.push({ n, indent: lead.length, text: body });
  });
  if (lines.length === 0) return null;

  let pos = 0;

  function parseBlock() {
    const first = lines[pos];
    return isDash(first.text) ? parseList(first.indent) : parseMap(first.indent);
  }

  function parseMap(ind) {
    const obj = {};
    while (pos < lines.length) {
      const ln = lines[pos];
      if (ln.indent < ind) break;
      if (ln.indent > ind) throw unsupported(ln.n, 'unexpected indentation');
      if (isDash(ln.text)) throw unsupported(ln.n, 'list item where a key was expected');
      const kv = splitKey(ln.text, ln.n);
      if (!kv) throw unsupported(ln.n, 'line is not a "key: value" entry');
      if (Object.prototype.hasOwnProperty.call(obj, kv.key)) {
        throw unsupported(ln.n, `duplicate key "${kv.key}"`);
      }
      const rest = stripComment(kv.rest).trim();
      if (rest === '') {
        const next = lines[pos + 1];
        if (next && next.indent > ind) {
          pos++;
          obj[kv.key] = parseBlock();
        } else if (next && next.indent === ind && isDash(next.text)) {
          pos++;
          obj[kv.key] = parseList(ind);
        } else {
          pos++;
          obj[kv.key] = null;
        }
      } else {
        obj[kv.key] = parseInline(kv.rest, ln.n);
        pos++;
      }
    }
    return obj;
  }

  function parseList(ind) {
    const arr = [];
    while (pos < lines.length) {
      const ln = lines[pos];
      if (ln.indent !== ind || !isDash(ln.text)) break;
      const after = ln.text.slice(1);
      const content = after.trim();
      const contentNoComment = stripComment(content).trim();
      if (contentNoComment === '') {
        const next = lines[pos + 1];
        if (next && next.indent > ind) {
          pos++;
          arr.push(parseBlock());
        } else {
          pos++;
          arr.push(null);
        }
        continue;
      }
      if (isDash(content)) throw unsupported(ln.n, 'nested list on one line');
      const kv = splitKey(content, ln.n);
      if (kv && content[0] !== '[' && content[0] !== '{') {
        const col = ind + 1 + (after.length - after.trimStart().length);
        lines[pos] = { n: ln.n, indent: col, text: content };
        arr.push(parseMap(col));
        continue;
      }
      arr.push(parseInline(content, ln.n));
      pos++;
      const next = lines[pos];
      if (next && next.indent > ind) throw unsupported(next.n, 'unexpected indentation');
    }
    return arr;
  }

  const value = parseBlock();
  if (pos < lines.length) throw unsupported(lines[pos].n, 'unexpected content');
  return value;
}

module.exports = { parse, YamlUnsupportedError };
