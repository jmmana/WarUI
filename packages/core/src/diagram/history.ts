/** Rich undo/redo history (DIAG-A12 F01-F18, F25-F28). */
export interface DiagramHistoryCommand {
  type?: string;
  label?: string;
  execute(): void;
  undo(): void;
  redo?(): void;
  /** Commands with the same key merge inside the merge window (F06, F09). */
  mergeKey?: string;
  merge?(next: DiagramHistoryCommand): boolean;
  /** Selection to restore (F12) and bounds to reveal (F13). */
  selection?: string[];
  bounds?: { x: number; y: number; width: number; height: number };
  user?: string;
  /** Approximate memory cost for the budget (F28). */
  cost?: number;
  payload?: unknown;
}
export interface DiagramHistoryEvent {
  kind: 'before' | 'after';
  action: 'execute' | 'undo' | 'redo';
  command: DiagramHistoryCommand;
}
export interface DiagramHistoryOptions {
  limit?: number;
  mergeWindowMs?: number;
  memoryBudget?: number;
  now?: () => number;
  onEvent?: (e: DiagramHistoryEvent) => boolean | void;
  onSelection?: (ids: string[]) => void;
  onReveal?: (b: NonNullable<DiagramHistoryCommand['bounds']>) => void;
  onError?: (error: unknown, command: DiagramHistoryCommand) => void;
  announce?: (message: string) => void;
  messages?: { undo?: (l: string) => string; redo?: (l: string) => string };
  /** Redo policy after a new edit (F17). */
  keepRedo?: boolean;
}
interface Entry {
  command: DiagramHistoryCommand;
  at: number;
}
interface Frame {
  label: string;
  commands: DiagramHistoryCommand[];
}

export class DiagramHistory {
  private entries: Entry[] = [];
  private cursor = 0;
  private savedAt = 0;
  private frames: Frame[] = [];
  private silent = 0;
  private branch: Entry[] = [];
  constructor(private readonly o: DiagramHistoryOptions = {}) {
    if (o.limit !== undefined && (!Number.isInteger(o.limit) || o.limit < 1))
      throw new RangeError('limit must be a positive integer');
  }
  private now() {
    return (this.o.now ?? Date.now)();
  }
  /** F02 */
  get canUndo() {
    return this.cursor > 0;
  }
  get canRedo() {
    return this.cursor < this.entries.length;
  }
  get depth() {
    return { undo: this.cursor, redo: this.entries.length - this.cursor };
  }
  /** F07 labelled entries with the current position. */
  get list() {
    return this.entries.map((e, i) => ({
      index: i,
      label: e.command.label ?? e.command.type ?? 'edit',
      applied: i < this.cursor,
    }));
  }
  private fire(
    kind: 'before' | 'after',
    action: DiagramHistoryEvent['action'],
    command: DiagramHistoryCommand,
  ) {
    return this.o.onEvent?.({ kind, action, command }) !== false;
  }
  private restoreView(c: DiagramHistoryCommand) {
    if (c.selection) this.o.onSelection?.(c.selection);
    if (c.bounds) this.o.onReveal?.(c.bounds);
  }
  /** F01, F03, F16: run a command and record it. A failing execute is compensated by undo. */
  execute(command: DiagramHistoryCommand): boolean {
    if (!this.fire('before', 'execute', command)) return false;
    try {
      command.execute();
    } catch (error) {
      try {
        command.undo();
      } catch {
        /* compensation is best effort */
      }
      this.o.onError?.(error, command);
      return false;
    }
    if (this.silent) return true;
    this.record(command);
    this.fire('after', 'execute', command);
    return true;
  }
  private record(command: DiagramHistoryCommand) {
    const frame = this.frames[this.frames.length - 1];
    if (frame) {
      frame.commands.push(command);
      return;
    }
    if (this.cursor < this.entries.length) {
      if (this.o.keepRedo) this.branch = this.entries.slice(this.cursor);
      this.entries.splice(this.cursor);
    }
    const last = this.entries[this.entries.length - 1];
    const t = this.now();
    if (
      last &&
      command.mergeKey &&
      last.command.mergeKey === command.mergeKey &&
      t - last.at <= (this.o.mergeWindowMs ?? 500) &&
      this.cursor === this.entries.length &&
      this.savedAt !== this.cursor
    ) {
      if (!last.command.merge?.(command)) {
        const a = last.command;
        last.command = {
          ...a,
          execute: () => {
            a.execute();
            command.execute();
          },
          undo: () => {
            command.undo();
            a.undo();
          },
          merge: undefined,
        };
      }
      last.at = t;
      return;
    }
    this.entries.push({ command, at: t });
    this.cursor = this.entries.length;
    this.trim();
    this.restoreView(command);
  }
  private trim() {
    const limit = this.o.limit ?? 100;
    while (this.entries.length > limit) {
      this.entries.shift();
      this.cursor--;
      this.savedAt--;
    }
    const budget = this.o.memoryBudget;
    if (budget !== undefined)
      while (
        this.entries.length > 1 &&
        this.entries.reduce((a, e) => a + (e.command.cost ?? 1), 0) > budget
      ) {
        this.entries.shift();
        this.cursor--;
        this.savedAt--;
      }
  }
  undo(): boolean {
    if (!this.canUndo) return false;
    const c = this.entries[this.cursor - 1]!.command;
    if (!this.fire('before', 'undo', c)) return false;
    try {
      c.undo();
    } catch (error) {
      this.o.onError?.(error, c);
      return false;
    }
    this.cursor--;
    this.restoreView(c);
    this.o.announce?.(
      (this.o.messages?.undo ?? ((l) => `Undid ${l}`))(c.label ?? 'edit'),
    );
    this.fire('after', 'undo', c);
    return true;
  }
  redo(): boolean {
    if (!this.canRedo) return false;
    const c = this.entries[this.cursor]!.command;
    if (!this.fire('before', 'redo', c)) return false;
    try {
      (c.redo ?? c.execute).call(c);
    } catch (error) {
      this.o.onError?.(error, c);
      return false;
    }
    this.cursor++;
    this.restoreView(c);
    this.o.announce?.(
      (this.o.messages?.redo ?? ((l) => `Redid ${l}`))(c.label ?? 'edit'),
    );
    this.fire('after', 'redo', c);
    return true;
  }
  /** F07 jump to a point in the history. */
  jumpTo(index: number): void {
    const target = Math.max(0, Math.min(this.entries.length, index));
    while (this.cursor > target && this.undo()) {
      /* step back */
    }
    while (this.cursor < target && this.redo()) {
      /* step forward */
    }
  }
  /** F05, F15: transactions nest; inner commits fold into the outer entry. */
  begin(label: string) {
    this.frames.push({ label, commands: [] });
  }
  commit() {
    const f = this.frames.pop();
    if (!f || !f.commands.length) return;
    const cmds = f.commands;
    this.record({
      label: f.label,
      execute: () => cmds.forEach((c) => (c.redo ?? c.execute).call(c)),
      undo: () => [...cmds].reverse().forEach((c) => c.undo()),
      selection: cmds[cmds.length - 1]?.selection,
      bounds: cmds[0]?.bounds,
    });
  }
  rollback() {
    const f = this.frames.pop();
    if (f) [...f.commands].reverse().forEach((c) => c.undo());
  }
  transaction<T>(label: string, fn: () => T): T {
    this.begin(label);
    try {
      const r = fn();
      this.commit();
      return r;
    } catch (e) {
      this.rollback();
      throw e;
    }
  }
  /** F14 changes that bypass history. */
  withoutHistory(fn: () => void) {
    this.silent++;
    try {
      fn();
    } finally {
      this.silent--;
    }
  }
  /** F11 dirty tracking. */
  markSaved() {
    this.savedAt = this.cursor;
  }
  get dirty() {
    return this.savedAt !== this.cursor;
  }
  /** F17 */
  clear() {
    this.entries = [];
    this.cursor = 0;
    this.savedAt = 0;
    this.branch = [];
  }
  clearRedo() {
    this.entries.splice(this.cursor);
  }
  get discardedRedo() {
    return this.branch.map((e) => e.command.label ?? 'edit');
  }
  /** F18 serialize with command payloads; a registry rebuilds commands. */
  serialize(): string {
    return JSON.stringify({
      cursor: this.cursor,
      saved: this.savedAt,
      entries: this.entries.map((e) => ({
        type: e.command.type,
        label: e.command.label,
        payload: e.command.payload,
        user: e.command.user,
      })),
    });
  }
  static restore(
    json: string,
    registry: Record<string, (payload: unknown) => DiagramHistoryCommand>,
    o: DiagramHistoryOptions = {},
  ): DiagramHistory {
    const h = new DiagramHistory(o);
    try {
      const d = JSON.parse(json) as {
        cursor: number;
        saved: number;
        entries: {
          type?: string;
          label?: string;
          payload?: unknown;
          user?: string;
        }[];
      };
      for (const e of d.entries) {
        const make = e.type ? registry[e.type] : undefined;
        if (!make) break;
        h.entries.push({
          command: {
            ...make(e.payload),
            label: e.label,
            user: e.user,
            type: e.type,
            payload: e.payload,
          },
          at: 0,
        });
      }
      h.cursor = Math.min(d.cursor, h.entries.length);
      h.savedAt = d.saved;
    } catch {
      /* invalid JSON restores an empty history */
    }
    return h;
  }
  /** F27 undo only the given user's latest applied operation, leaving others untouched. */
  undoUser(user: string): boolean {
    for (let i = this.cursor - 1; i >= 0; i--) {
      const e = this.entries[i]!;
      if (e.command.user !== user) continue;
      e.command.undo();
      this.entries.splice(i, 1);
      this.cursor--;
      if (this.savedAt > i) this.savedAt--;
      return true;
    }
    return false;
  }
  /** F28 total cost of retained entries. */
  get memory() {
    return this.entries.reduce((a, e) => a + (e.command.cost ?? 1), 0);
  }
}

/** F26 several history stacks, e.g. per diagram or a temporary modal editor that collapses into one parent step. */
export class DiagramHistoryGroup {
  private stacks = new Map<string, DiagramHistory>();
  get(id: string, o?: DiagramHistoryOptions) {
    return (
      this.stacks.get(id) ?? this.stacks.set(id, new DiagramHistory(o)).get(id)!
    );
  }
  /** Fold every entry of a child stack into one labelled command on the parent. */
  collapse(childId: string, parent: DiagramHistory, label: string) {
    const child = this.stacks.get(childId);
    if (!child) return false;
    const n = child.depth.undo;
    this.stacks.delete(childId);
    if (n === 0) return false;
    parent.execute({
      label,
      execute: () => child.jumpTo(n),
      undo: () => child.jumpTo(0),
    });
    return true;
  }
  ids() {
    return [...this.stacks.keys()];
  }
}
