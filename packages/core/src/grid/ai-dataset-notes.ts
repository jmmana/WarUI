export interface WarGridAiNote {
  readonly target: string;
  readonly text: string;
}

/** Notes relevant to a query by target name or text. */
export function searchAiNotes(
  notes: readonly WarGridAiNote[],
  query: string,
): WarGridAiNote[] {
  const words = query.toLowerCase().split(/\W+/).filter(Boolean);
  return notes.filter((n) =>
    words.some(
      (w) => n.target.toLowerCase() === w || n.text.toLowerCase().includes(w),
    ),
  );
}

/** Notes whose target is not a known column. */
export function danglingAiNotes(
  notes: readonly WarGridAiNote[],
  columns: readonly string[],
): WarGridAiNote[] {
  return notes.filter((n) => n.target !== '*' && !columns.includes(n.target));
}
