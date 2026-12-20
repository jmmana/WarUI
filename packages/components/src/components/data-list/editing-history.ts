// ----------------------------------------------------------------- history

export interface WarDataListHistoryEntry {
  label: string;
  undo: () => void;
  redo: () => void;
}


export class WarDataListHistory {
  private past: WarDataListHistoryEntry[] = [];
  private future: WarDataListHistoryEntry[] = [];
  private group?: WarDataListHistoryEntry[];
  private groupLabel = '';
  limit: number;
  constructor(limit = 100) {
    this.limit = limit;
  }
  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }
  get undoLabel(): string | undefined {
    return this.past[this.past.length - 1]?.label;
  }
  get redoLabel(): string | undefined {
    return this.future[this.future.length - 1]?.label;
  }
  get size(): number {
    return this.past.length;
  }
  begin(label = 'Transaction'): void {
    if (this.group) return;
    this.group = [];
    this.groupLabel = label;
  }
  end(): void {
    const group = this.group;
    this.group = undefined;
    if (!group?.length) return;
    this.push({
      label: this.groupLabel,
      undo: () => [...group].reverse().forEach((entry) => entry.undo()),
      redo: () => group.forEach((entry) => entry.redo()),
    });
  }
  push(entry: WarDataListHistoryEntry): void {
    if (this.group) {
      this.group.push(entry);
      return;
    }
    this.past.push(entry);
    this.future = [];
    if (this.limit > 0 && this.past.length > this.limit)
      this.past.splice(0, this.past.length - this.limit);
  }
  undo(): WarDataListHistoryEntry | undefined {
    const entry = this.past.pop();
    if (!entry) return undefined;
    entry.undo();
    this.future.push(entry);
    return entry;
  }
  redo(): WarDataListHistoryEntry | undefined {
    const entry = this.future.pop();
    if (!entry) return undefined;
    entry.redo();
    this.past.push(entry);
    return entry;
  }
  clear(): void {
    this.past = [];
    this.future = [];
    this.group = undefined;
  }
}
