export interface WarGridAiHighlightOptions {
  readonly read?: boolean;
  readonly changed?: boolean;
  readonly duration?: number;
}

/** Tracks cells touched by AI commands, with expiry and clearing. */
export function createAiHighlights(
  options: WarGridAiHighlightOptions = {},
  now: () => number = Date.now,
) {
  const items = new Map<string, { kind: 'read' | 'changed'; at: number }>();
  const duration = options.duration ?? 3000;
  return {
    mark(rowId: string, colId: string, kind: 'read' | 'changed') {
      if (kind === 'read' && !options.read) return;
      if (kind === 'changed' && options.changed === false) return;
      items.set(`${rowId}:${colId}`, { kind, at: now() });
    },
    get(rowId: string, colId: string) {
      const h = items.get(`${rowId}:${colId}`);
      if (!h) return undefined;
      if (now() - h.at > duration) {
        items.delete(`${rowId}:${colId}`);
        return undefined;
      }
      return h.kind;
    },
    clear() {
      items.clear();
    },
  };
}
