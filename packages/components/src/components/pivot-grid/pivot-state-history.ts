import type { WarPivotGridStatePayload } from './pivot-state-types.js';
import { clone, stable } from './pivot-state-slices.js';

// history

export interface WarPivotGridHistoryOptions {
  enabled?: boolean;
  limit?: number;
  groupWindowMs?: number;
  shortcuts?: boolean;
  panel?: boolean;
}


export interface WarPivotGridHistoryEntry {
  label: string;
  reason: string;
  at: number;
  state?: WarPivotGridStatePayload;
}


export class StateHistory {
  private undoStack: {
    label: string;
    reason: string;
    at: number;
    state: WarPivotGridStatePayload;
  }[] = [];
  private redoStack: {
    label: string;
    reason: string;
    at: number;
    state: WarPivotGridStatePayload;
  }[] = [];
  private tx:
    | { label: string; state: WarPivotGridStatePayload; depth: number }
    | undefined;
  constructor(private opts: () => WarPivotGridHistoryOptions) {}
  get limit(): number {
    return this.opts().limit ?? 50;
  }
  get inTransaction(): boolean {
    return !!this.tx;
  }
  /** Records `before` as the state to return to. */
  record(
    before: WarPivotGridStatePayload,
    label: string,
    reason: string,
    now = Date.now(),
  ): void {
    if (this.tx) return;
    const win = this.opts().groupWindowMs ?? 0;
    const last = this.undoStack[this.undoStack.length - 1];
    this.redoStack = [];
    if (win > 0 && last && now - last.at <= win) {
      last.at = now;
      return;
    }
    this.undoStack.push({ label, reason, at: now, state: clone(before) });
    while (this.undoStack.length > this.limit) this.undoStack.shift();
  }
  begin(label: string, before: WarPivotGridStatePayload): void {
    if (this.tx) this.tx.depth++;
    else this.tx = { label, state: clone(before), depth: 1 };
  }
  commit(current: WarPivotGridStatePayload, now = Date.now()): void {
    if (!this.tx) return;
    if (--this.tx.depth > 0) return;
    const t = this.tx;
    this.tx = undefined;
    if (stable(current) !== stable(t.state)) {
      this.redoStack = [];
      this.undoStack.push({
        label: t.label,
        reason: 'transaction',
        at: now,
        state: t.state,
      });
      while (this.undoStack.length > this.limit) this.undoStack.shift();
    }
  }
  rollback(): WarPivotGridStatePayload | undefined {
    const t = this.tx;
    this.tx = undefined;
    return t?.state;
  }
  undo(
    current: WarPivotGridStatePayload,
  ): WarPivotGridStatePayload | undefined {
    const e = this.undoStack.pop();
    if (!e) return undefined;
    this.redoStack.push({ ...e, state: clone(current) });
    return e.state;
  }
  redo(
    current: WarPivotGridStatePayload,
  ): WarPivotGridStatePayload | undefined {
    const e = this.redoStack.pop();
    if (!e) return undefined;
    this.undoStack.push({ ...e, state: clone(current) });
    return e.state;
  }
  /** Moves to the entry at `index` of the undo stack in one step. */
  goTo(
    index: number,
    current: WarPivotGridStatePayload,
  ): WarPivotGridStatePayload | undefined {
    if (index < 0 || index >= this.undoStack.length) return undefined;
    let target: WarPivotGridStatePayload | undefined;
    let cur = current;
    while (this.undoStack.length > index) {
      const e = this.undoStack.pop();
      if (!e) break;
      this.redoStack.push({ ...e, state: clone(cur) });
      cur = e.state;
      target = e.state;
    }
    return target;
  }
  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }
  get sizes(): { undo: number; redo: number } {
    return { undo: this.undoStack.length, redo: this.redoStack.length };
  }
  list(withState = false): WarPivotGridHistoryEntry[] {
    return this.undoStack.map((e) => ({
      label: e.label,
      reason: e.reason,
      at: e.at,
      ...(withState ? { state: clone(e.state) } : {}),
    }));
  }
}
