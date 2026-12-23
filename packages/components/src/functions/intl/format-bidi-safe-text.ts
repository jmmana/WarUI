import type { BidiSanitized, WarButtonBidiMode } from '../../components/button/button-strings.js';
import { BIDI_CONTROLS, BIDI_NAMES } from '../../components/button/button-strings.js';

/** Strips every bidi control, or balances open ones at the end. */
export function formatBidiSafeText(
  text: string,
  mode: WarButtonBidiMode,
): BidiSanitized {
  if (mode === 'off') return { text, removed: 0, kinds: [] };
  if (mode === 'strip') {
    const kinds = new Set<string>();
    const clean = text.replace(BIDI_CONTROLS, (char) => {
      kinds.add(BIDI_NAMES[char] ?? char);
      return '';
    });
    return {
      text: clean,
      removed: text.length - clean.length,
      kinds: [...kinds],
    };
  }
  let embeddings = 0;
  let isolates = 0;
  for (const char of text) {
    if ('‪‫‭‮'.includes(char)) embeddings++;
    else if (char === '‬') embeddings = Math.max(0, embeddings - 1);
    else if ('⁦⁧⁨'.includes(char)) isolates++;
    else if (char === '⁩') isolates = Math.max(0, isolates - 1);
  }
  const kinds: string[] = [];
  if (embeddings) kinds.push('PDF');
  if (isolates) kinds.push('PDI');
  return {
    text: text + '‬'.repeat(embeddings) + '⁩'.repeat(isolates),
    removed: 0,
    kinds,
  };
}
