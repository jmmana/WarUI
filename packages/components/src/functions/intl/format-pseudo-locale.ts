import type { WarPseudoLocale } from '../../components/button/button-strings.js';
import { ACCENTS } from '../../components/button/button-strings.js';

/** Deterministic accenting, expansion and bracketing; placeholders stay. */
export function formatPseudoLocale(text: string, options: WarPseudoLocale): string {
  let out = '';
  let depth = 0;
  for (const char of text) {
    if (char === '{') depth++;
    out += depth > 0 ? char : (ACCENTS[char] ?? char);
    if (char === '}') depth = Math.max(0, depth - 1);
  }
  const extra = Math.ceil((text.length * options.expansion) / 100);
  out += '~'.repeat(extra);
  return options.markers ? `[${out}]` : out;
}
