/** Embedded languages inside string literals (CODEV-A02-F12, CODEV-A05-F13): an overlay, never a change of the text. */
import { tokenize } from './registry.js';
import type { TokenOverlay } from './extras.js';

export interface EmbeddedRule {
  /** Language of the code inside the string. */
  language: string;
  dialect?: string;
  /** Tested against the text before the string literal; the string is embedded when it matches. */
  after: RegExp;
}

/** T-SQL dynamic SQL: `sp_executesql N'...'` and `EXEC('...')` (CODEV-A05-F13). */
export const dynamicSqlRule: EmbeddedRule = {
  language: 'tsql',
  after: /(?:sp_executesql\s+(?:@stmt\s*=\s*)?|EXEC(?:UTE)?\s*\(\s*)$/i,
};

const MAX_INNER = 20_000;

/**
 * Returns overlays for the code inside string literals matched by a rule. Doubled quotes of the
 * host string are honoured when the inner text is computed, and no overlay leaves the string.
 * The inner tokens carry the `meta` modifier.
 */
export function embeddedOverlays(
  text: string,
  host: { language: string; dialect?: string },
  rules: readonly EmbeddedRule[],
): TokenOverlay[] {
  if (!rules.length || typeof text !== 'string') return [];
  const out: TokenOverlay[] = [];
  for (const t of tokenize(text, host)) {
    if (t.category !== 'string' || t.end - t.start < 3) continue;
    const before = text.slice(Math.max(0, t.start - 80), t.start);
    const rule = rules.find((r) => r.after.test(before));
    if (!rule) continue;
    const raw = text.slice(t.start, t.end);
    const open = raw.indexOf("'");
    if (open < 0) continue;
    const closed = raw.length > open + 1 && raw.endsWith("'");
    const bodyEnd = closed ? raw.length - 1 : raw.length;
    // inner[i] sits at host offset map[i]; a doubled quote counts as one inner character.
    let inner = '';
    const map: number[] = [];
    for (let i = open + 1; i < bodyEnd && inner.length < MAX_INNER; i++) {
      map.push(t.start + i);
      inner += raw[i];
      if (raw[i] === "'" && raw[i + 1] === "'") i++;
    }
    const hostEnd = t.start + bodyEnd;
    for (const k of tokenize(inner, {
      language: rule.language,
      ...(rule.dialect ? { dialect: rule.dialect } : {}),
    })) {
      if (k.category === 'text') continue;
      const start = map[k.start];
      const last = map[k.end - 1];
      if (start === undefined || last === undefined) continue;
      const end = Math.min(
        hostEnd,
        last + 1 + (text[last + 1] === "'" && text[last] === "'" ? 1 : 0),
      );
      if (end > start)
        out.push({
          start,
          end,
          category: k.category,
          modifiers: [...k.modifiers, 'meta'],
        });
    }
  }
  return out;
}
