/** Pure typeahead completion: finds the suggestion that extends what the user typed. */

export type AutoCompleteCompletionMatcher =
  | 'label-start'
  | 'word-start'
  | ((typed: string, labels: readonly string[]) => string | undefined);

export type AutoCompleteCaseMode =
  'preserve-typed' | 'suggestion' | 'on-commit';

export interface AutoCompleteCompletion {
  /** What the user typed. */
  typed: string;
  /** The full suggestion label that extends it. */
  label: string;
  /** The text to add after the typed text. */
  suffix: string;
}

/** The first label the typed text is a prefix of (case-insensitive), or from a word start. */
export function autoCompleteFindCompletion(
  typed: string,
  labels: readonly string[],
  matcher: AutoCompleteCompletionMatcher = 'label-start',
  caseMode: AutoCompleteCaseMode = 'preserve-typed',
): AutoCompleteCompletion | undefined {
  if (!typed) return undefined;
  const lower = typed.toLowerCase();
  let label: string | undefined;
  if (typeof matcher === 'function') label = matcher(typed, labels);
  else if (matcher === 'word-start') {
    label = labels.find((l) => {
      const words = l.toLowerCase().split(/\s+/);
      return words.some((_, i) => words.slice(i).join(' ').startsWith(lower));
    });
  } else label = labels.find((l) => l.toLowerCase().startsWith(lower));
  if (label === undefined) return undefined;
  if (matcher === 'word-start' && !label.toLowerCase().startsWith(lower)) {
    // Completion must extend the typed text, so only a label-start match completes inline.
    const exact = labels.find((l) => l.toLowerCase().startsWith(lower));
    if (!exact) return undefined;
    label = exact;
  }
  if (label.length <= typed.length) return undefined;
  const shown =
    caseMode === 'suggestion' ? label : typed + label.slice(typed.length);
  return { typed, label, suffix: shown.slice(typed.length) };
}

/** The value displayed while a completion is active. */
export function autoCompleteCompletionText(
  c: AutoCompleteCompletion,
  caseMode: AutoCompleteCaseMode = 'preserve-typed',
): string {
  return caseMode === 'suggestion' ? c.label : c.typed + c.suffix;
}

/** Named bundles of the typeahead options. */
export const autoCompletePresets = {
  search: { autofill: 'ghost', autofillCase: 'preserve-typed' },
  'form-field': { autofill: 'inline', autofillCase: 'on-commit' },
  command: { autofill: 'ghost', autofillCase: 'suggestion' },
} as const;
