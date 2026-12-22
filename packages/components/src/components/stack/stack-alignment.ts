/** Alignment, justification and content-alignment helpers of WarStack. */

export const ALIGNS = [
  'stretch',
  'start',
  'center',
  'end',
  'baseline',
] as const;
export const JUSTIFIES = [
  'start',
  'center',
  'end',
  'between',
  'around',
  'evenly',
] as const;
export const ALIGN_CONTENTS = [
  'stretch',
  'start',
  'center',
  'end',
  'between',
  'around',
] as const;

export type WarStackAlign = (typeof ALIGNS)[number];
export type WarStackJustify = (typeof JUSTIFIES)[number];
export type WarStackAlignContent = (typeof ALIGN_CONTENTS)[number];

/** CSS keyword of each alignment word; `flex-start`/`flex-end` follow the flex axis, so they mirror in RTL and reversed axes. */
const CSS_KEYWORDS: Record<string, string> = {
  stretch: 'stretch',
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  baseline: 'baseline',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

/** CSS value of a normalised alignment word. @exception default-path */
export function alignCss(word: string): string {
  return CSS_KEYWORDS[word] ?? 'stretch';
}

/** One of, run by the default mount. @exception default-path */
export function oneOf<T extends string>(
  list: readonly T[],
  value: unknown,
): T | undefined {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : value;
  return (list as readonly unknown[]).includes(text) ? (text as T) : undefined;
}

/** Returns the cross-axis alignment, or `undefined` when the value is not one of the five. @exception default-path */
export function normalizeAlign(value: unknown): WarStackAlign | undefined {
  return oneOf(ALIGNS, value);
}

/** Returns the main-axis justification, or `undefined` when the value is not one of the six. @exception default-path */
export function normalizeJustify(value: unknown): WarStackJustify | undefined {
  return oneOf(JUSTIFIES, value);
}

/** Returns the multi-line distribution, or `undefined` when the value is not one of the six. @exception default-path */
export function normalizeAlignContent(
  value: unknown,
): WarStackAlignContent | undefined {
  return oneOf(ALIGN_CONTENTS, value);
}
