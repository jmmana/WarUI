import type { WarPivotGridStateDiagnostic } from './pivot-state-types.js';

// security

export interface WarPivotGridStateSecurity {
  maxBytes?: number;
  maxDepth?: number;
  allowCustomFormatters?: boolean;
  trustedSources?: readonly string[];
}


const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);


/** Copies `input` without forbidden keys, limited in depth; reports what was dropped. */
export function sanitize(
  input: unknown,
  sec: WarPivotGridStateSecurity,
  diagnostics: WarPivotGridStateDiagnostic[],
): unknown {
  const maxDepth = sec.maxDepth ?? 32;
  const walk = (v: unknown, depth: number, path: string): unknown => {
    if (depth > maxDepth) {
      diagnostics.push({
        code: 'too-deep',
        path,
        severity: 'error',
        message: `Nesting deeper than ${maxDepth} levels.`,
      });
      return undefined;
    }
    if (Array.isArray(v))
      return v.map((x, i) => walk(x, depth + 1, `${path}[${i}]`));
    if (v && typeof v === 'object') {
      const out: Record<string, unknown> = Object.create(null) as Record<
        string,
        unknown
      >;
      for (const k of Object.keys(v)) {
        if (FORBIDDEN.has(k)) {
          diagnostics.push({
            code: 'forbidden-key',
            path: `${path}.${k}`,
            severity: 'warning',
            message: `The key "${k}" was removed.`,
          });
          continue;
        }
        out[k] = walk(
          (v as Record<string, unknown>)[k],
          depth + 1,
          `${path}.${k}`,
        );
      }
      return out;
    }
    if (typeof v === 'function') return undefined;
    return v;
  };
  const plain = walk(input, 0, '$');
  return plain === undefined ? undefined : JSON.parse(JSON.stringify(plain));
}


/** Deepest nesting of braces and brackets in raw JSON text. */
function nestingDepth(text: string): number {
  // Depth is measured on the raw text, before the parser builds the objects.
  let d = 0;
  let max = 0;
  let inStr = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '{' || c === '[') {
      d++;
      if (d > max) max = d;
    } else if (c === '}' || c === ']') d--;
  }
  return max;
}

/** Parses text with a size and depth check before the result is used. */
export function parseState(
  text: string,
  sec: WarPivotGridStateSecurity,
  diagnostics: WarPivotGridStateDiagnostic[],
): unknown {
  const maxBytes = sec.maxBytes ?? 1_000_000;
  if (text.length > maxBytes) {
    diagnostics.push({
      code: 'too-large',
      path: '$',
      severity: 'error',
      message: `The state is larger than ${maxBytes} bytes.`,
    });
    return undefined;
  }
  const max = nestingDepth(text);
  if (max > (sec.maxDepth ?? 32)) {
    diagnostics.push({
      code: 'too-deep',
      path: '$',
      severity: 'error',
      message: `Nesting deeper than ${sec.maxDepth ?? 32} levels.`,
    });
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    diagnostics.push({
      code: 'not-json',
      path: '$',
      severity: 'error',
      message: 'The state is not valid JSON.',
    });
    return undefined;
  }
}
