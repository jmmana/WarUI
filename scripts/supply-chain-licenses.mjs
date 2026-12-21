

import { join } from 'node:path';

/** SPDX identifiers whose terms are compatible with distributing an Apache-2.0 work. */
export const DEFAULT_ALLOWED_LICENSES = Object.freeze([
  '0BSD',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'CC0-1.0',
  'ISC',
  'MIT',
  'Unlicense',
  'Zlib',
]);

/** Parses an SPDX license expression (OR, AND, WITH, parentheses) and tests it against an allowlist. */
export function licenseAllowed(expression, allowed = DEFAULT_ALLOWED_LICENSES) {
  if (typeof expression !== 'string' || !expression.trim()) return false;
  const allow = new Set(allowed.map((id) => id.toLowerCase()));
  const tokens = expression.match(/\(|\)|[^\s()]+/gu) ?? [];
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  function atom() {
    const token = next();
    if (token === undefined) throw new Error('unexpected end');
    if (token === '(') {
      const value = or();
      if (next() !== ')') throw new Error('missing )');
      return value;
    }
    if (['AND', 'OR', 'WITH', ')'].includes(token.toUpperCase()))
      throw new Error(`unexpected ${token}`);
    let id = token.replace(/\+$/u, '');
    if (peek()?.toUpperCase() === 'WITH') {
      next();
      next();
      // an exception clause narrows nothing we can verify, so the base license decides
    }
    return allow.has(id.toLowerCase());
  }
  function and() {
    let value = atom();
    while (peek()?.toUpperCase() === 'AND') {
      next();
      const right = atom();
      value = value && right;
    }
    return value;
  }
  function or() {
    let value = and();
    while (peek()?.toUpperCase() === 'OR') {
      next();
      const right = and();
      value = value || right;
    }
    return value;
  }
  try {
    const result = or();
    return pos === tokens.length && result;
  } catch {
    return false;
  }
}

export function normalizeLicense(pkg) {
  const field = pkg.license ?? pkg.licenses;
  if (typeof field === 'string') return field;
  if (field && typeof field === 'object' && !Array.isArray(field))
    return typeof field.type === 'string' ? field.type : undefined;
  if (Array.isArray(field)) {
    const ids = field
      .map((f) => (typeof f === 'string' ? f : f?.type))
      .filter(Boolean);
    return ids.length ? ids.join(' OR ') : undefined;
  }
  return undefined;
}
