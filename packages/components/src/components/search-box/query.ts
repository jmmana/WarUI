/** Pure query helpers: normalising, splitting into terms and parsing operators. */

const CONTROL = /[\u0000-\u001f\u007f]/g;
const MARKUP = /[<>]/g;

/** Applies the space-separated steps: trim, collapse, lower, accents, sanitize. */
export function normalizeQuery(value: string, steps: string): string {
  let result = value;
  for (const step of steps.split(/\s+/).filter(Boolean)) {
    if (step === 'sanitize')
      result = result.replace(CONTROL, '').replace(MARKUP, '');
    else if (step === 'collapse') result = result.replace(/\s+/g, ' ');
    else if (step === 'lower') result = result.toLowerCase();
    else if (step === 'accents')
      result = result.normalize('NFD').replace(/\p{M}/gu, '');
    else if (step === 'trim') result = result.trim();
  }
  return result;
}

/** Splits a query into terms; double-quoted phrases stay together. */
export function splitTerms(value: string): string[] {
  const terms: string[] = [];
  for (const match of value.matchAll(/"([^"]*)"|(\S+)/g)) {
    const term = match[1] ?? match[2] ?? '';
    if (term) terms.push(term);
  }
  return terms;
}

export interface ParsedQuery {
  terms: string[];
  phrases: string[];
  exclude: string[];
  fields: Record<string, string[]>;
}

/** Parses `"exact phrase"`, `-excluded` and `field:value` operators. */
export function parseOperators(value: string): ParsedQuery {
  const parsed: ParsedQuery = {
    terms: [],
    phrases: [],
    exclude: [],
    fields: {},
  };
  for (const match of value.matchAll(/"([^"]*)"|(\S+)/g)) {
    if (match[1] !== undefined) {
      if (match[1]) parsed.phrases.push(match[1]);
      continue;
    }
    const token = match[2] ?? '';
    const field = /^([\p{L}_]+):(.+)$/u.exec(token);
    if (token.startsWith('-') && token.length > 1)
      parsed.exclude.push(token.slice(1));
    else if (field?.[1] && field[2])
      (parsed.fields[field[1]] ??= []).push(field[2]);
    else parsed.terms.push(token);
  }
  return parsed;
}

/** Turns pasted multi-line text into one line of terms. */
export function pasteToQuery(text: string): string {
  return text.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ');
}

/** Parses `a, b` or an array into trimmed non-empty strings. */
export function parseList(
  input: string | readonly string[] | undefined,
): string[] {
  const list =
    typeof input === 'string' ? input.split(',') : [...(input ?? [])];
  return list.map((item) => item.trim()).filter(Boolean);
}
