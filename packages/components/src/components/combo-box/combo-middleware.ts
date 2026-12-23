/** What the element itself runs of the extension points: the middleware chain and the devtools trace. */
import type { DebugEntry, MiddlewareContext, WarComboBoxMiddleware, WarComboBoxState } from './combo-extend.js';

/** Runs `list` as an ordered `(ctx, next)` chain ending in `last`. */
export function getMiddlewareChain(
  list: readonly WarComboBoxMiddleware[],
): (ctx: MiddlewareContext, last: () => void) => void {
  return (ctx, last) => {
    const dispatch = (i: number): void => {
      const layer = list[i];
      if (!layer) {
        last();
        return;
      }
      let isCalled = false;
      layer(ctx, () => {
        if (isCalled) return;
        isCalled = true;
        dispatch(i + 1);
      });
      if (!isCalled) ctx.stopped = true;
    };
    dispatch(0);
  };
}

/** Local-only recorder behind `inspect()`. It never leaves the page. */
export class DebugLog {
  entries: DebugEntry[] = [];
  snapshots: WarComboBoxState[] = [];
  paused = false;
  private seq = 0;

  record(
    kind: DebugEntry['kind'],
    name: string,
    data: unknown,
  ): DebugEntry | undefined {
    if (this.paused) return undefined;
    const entry = { seq: ++this.seq, kind, name, data };
    this.entries.push(entry);
    if (this.entries.length > 500) this.entries.shift();
    return entry;
  }

  snapshot(state: WarComboBoxState): void {
    if (this.paused) return;
    this.snapshots.push({ ...state });
    if (this.snapshots.length > 100) this.snapshots.shift();
  }

  clear(): void {
    this.entries = [];
    this.snapshots = [];
  }

  export(): string {
    return JSON.stringify(
      { entries: this.entries, snapshots: this.snapshots },
      null,
      2,
    );
  }
}
