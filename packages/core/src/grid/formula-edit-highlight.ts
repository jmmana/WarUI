export interface WarGridFormulaRefHighlight {
  readonly ref: string;
  readonly start: number;
  readonly end: number;
  readonly colorIndex: number;
}

/** Finds A1-style references in formula text and assigns a colour slot per distinct reference. */
export function highlightFormulaReferences(
  text: string,
): WarGridFormulaRefHighlight[] {
  const slots = new Map<string, number>();
  return [
    ...text.matchAll(/\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?/g),
  ].map((m) => {
    const ref = m[0].replace(/\$/g, '');
    if (!slots.has(ref)) slots.set(ref, slots.size % 8);
    return {
      ref,
      start: m.index,
      end: m.index + m[0].length,
      colorIndex: slots.get(ref) ?? 0,
    };
  });
}

/** Point mode: clicking a cell while editing inserts its reference at the caret. */
export function insertPointReference(
  text: string,
  caret: number,
  ref: string,
): { text: string; caret: number } {
  const before = text.slice(0, caret);
  const canPoint = /[=(,+\-*/^&<>]\s*$/.test(before);
  if (!canPoint) return { text, caret };
  return { text: before + ref + text.slice(caret), caret: caret + ref.length };
}
