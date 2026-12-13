/** Pure entry pipeline for WarMultiSelect created values. */

export interface MultiSelectEntryRules {
  normalize?: (raw: string) => string;
  validate?: (text: string) => string | boolean | void;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

export type MultiSelectEntryResult =
  { ok: true; text: string } | { ok: false; text: string; error: string };

/** Splits pasted text on the delimiters (default newline, comma, tab, semicolon and full-width commas), trims, drops empties. */
export function multiSelectSplitPaste(
  text: string,
  delimiters: string = '\n,\t;，、；',
): readonly string[] {
  const set = new Set(delimiters.replace(/\\n/g, '\n').replace(/\\t/g, '\t'));
  const out: string[] = [];
  let cur = '';
  for (const ch of text.replace(/\r/g, '')) {
    if (set.has(ch)) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map((t) => t.trim()).filter((t) => t !== '');
}

/** Runs normalize, built-in constraints, then the custom validator. */
export function multiSelectCheckEntry(
  raw: string,
  rules: MultiSelectEntryRules = {},
): MultiSelectEntryResult {
  const text = (rules.normalize ? rules.normalize(raw) : raw).trim();
  const fail = (error: string): MultiSelectEntryResult => ({
    ok: false,
    text,
    error,
  });
  if (text === '') return fail('empty');
  if (rules.minLength !== undefined && text.length < rules.minLength)
    return fail('too-short');
  if (rules.maxLength !== undefined && text.length > rules.maxLength)
    return fail('too-long');
  if (rules.pattern !== undefined && !new RegExp(rules.pattern, 'u').test(text))
    return fail('pattern');
  const v = rules.validate?.(text);
  if (typeof v === 'string') return fail(v);
  if (v === false) return fail('invalid');
  return { ok: true, text };
}

export interface MultiSelectPasteSummary {
  added: readonly string[];
  rejected: readonly { text: string; error: string }[];
  duplicates: readonly string[];
}

/** Runs each token independently; returns a summary of what a bulk paste did. */
export function multiSelectPasteSummary(
  tokens: readonly string[],
  existing: readonly string[],
  rules: MultiSelectEntryRules = {},
): MultiSelectPasteSummary {
  const added: string[] = [];
  const rejected: { text: string; error: string }[] = [];
  const duplicates: string[] = [];
  const seen = new Set(existing);
  for (const token of tokens) {
    const r = multiSelectCheckEntry(token, rules);
    if (!r.ok) rejected.push({ text: r.text, error: r.error });
    else if (seen.has(r.text)) duplicates.push(r.text);
    else {
      seen.add(r.text);
      added.push(r.text);
    }
  }
  return { added, rejected, duplicates };
}
