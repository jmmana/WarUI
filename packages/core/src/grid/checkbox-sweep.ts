export interface SweepRow {
  readonly key: string;
  readonly disabled?: boolean;
}

export interface CheckboxSweep {
  /** Starts on a checkbox. The initial state decides select or deselect. */
  begin(key: string): void;
  /** Pointer enters a row. Repeated crossings change nothing further. */
  visit(key: string): void;
  /** Commits one selection operation. */
  end(): { keys: readonly string[]; intent: 'select' | 'deselect' } | null;
  /** Restores the snapshot taken at begin. */
  cancelSelectionSweep(): readonly string[];
  readonly active: () => boolean;
  /** Direction to auto-scroll when the pointer is near a viewport edge. */
  autoScroll(
    pointerY: number,
    top: number,
    bottom: number,
    edge?: number,
  ): -1 | 0 | 1;
}

export function createCheckboxSweep(
  rows: readonly SweepRow[],
  getSelected: () => readonly string[],
  commit: (keys: readonly string[], intent: 'select' | 'deselect') => void,
): CheckboxSweep {
  let snapshot: readonly string[] = [];
  let intent: 'select' | 'deselect' | null = null;
  let anchor = -1;
  let visited = new Set<string>();
  const index = (key: string) => rows.findIndex((r) => r.key === key);
  const mark = (from: number, to: number) => {
    const [a, b] = from < to ? [from, to] : [to, from];
    for (let i = a; i <= b; i++) {
      const r = rows[i]!;
      if (!r.disabled) visited.add(r.key);
    }
  };
  return {
    active: () => intent !== null,
    begin(key) {
      const i = index(key);
      if (i < 0 || rows[i]!.disabled) return;
      snapshot = [...getSelected()];
      intent = snapshot.includes(key) ? 'deselect' : 'select';
      anchor = i;
      visited = new Set();
      mark(i, i);
    },
    visit(key) {
      const i = index(key);
      if (intent === null || i < 0) return;
      mark(anchor, i);
    },
    end() {
      if (intent === null) return null;
      const result = { keys: [...visited], intent };
      intent = null;
      commit(result.keys, result.intent);
      return result;
    },
    cancelSelectionSweep() {
      intent = null;
      visited = new Set();
      return snapshot;
    },
    autoScroll(y, top, bottom, edge = 24) {
      if (intent === null) return 0;
      if (y < top + edge) return -1;
      if (y > bottom - edge) return 1;
      return 0;
    },
  };
}
