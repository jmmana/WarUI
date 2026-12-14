export interface CellNote {
  readonly rowId: string;
  readonly columnId: string;
  readonly text: string;
  readonly saved: boolean;
}

export interface CellNotesProvider {
  save(
    notes: readonly { rowId: string; columnId: string; text: string }[],
  ): Promise<void>;
}

export interface CellNotes {
  set(rowId: string, columnId: string, text: string): void;
  get(rowId: string, columnId: string): CellNote | undefined;
  /** True when the cell shows the indicator. */
  hasNote(rowId: string, columnId: string): boolean;
  remove(rowId: string, columnId: string): boolean;
  /** Removes the notes of deleted rows. */
  removeRow(rowId: string): void;
  list(): readonly CellNote[];
  /** Sends the unsaved notes to the provider. Failed ones stay unsaved. */
  flush(): Promise<{ saved: number; failed: boolean }>;
}

export function createCellNotes(provider?: CellNotesProvider): CellNotes {
  const notes = new Map<string, CellNote>();
  const key = (r: string, c: string) => JSON.stringify([r, c]);
  return {
    set(rowId, columnId, text) {
      if (text.trim() === '') {
        notes.delete(key(rowId, columnId));
        return;
      }
      notes.set(key(rowId, columnId), { rowId, columnId, text, saved: false });
    },
    get: (r, c) => notes.get(key(r, c)),
    hasNote: (r, c) => notes.has(key(r, c)),
    remove: (r, c) => notes.delete(key(r, c)),
    removeRow(rowId) {
      for (const [k, n] of notes) if (n.rowId === rowId) notes.delete(k);
    },
    list: () => [...notes.values()],
    async flush() {
      const pending = [...notes.values()].filter((n) => !n.saved);
      if (pending.length === 0 || !provider) return { saved: 0, failed: false };
      try {
        await provider.save(
          pending.map(({ rowId, columnId, text }) => ({
            rowId,
            columnId,
            text,
          })),
        );
      } catch {
        return { saved: 0, failed: true };
      }
      for (const n of pending) {
        const current = notes.get(key(n.rowId, n.columnId));
        if (current && current.text === n.text)
          notes.set(key(n.rowId, n.columnId), { ...current, saved: true });
      }
      return { saved: pending.length, failed: false };
    },
  };
}
