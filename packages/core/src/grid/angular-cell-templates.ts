export interface GridCellContext<T> {
  readonly $implicit: T;
  readonly row: T;
  readonly value: unknown;
  readonly column: string;
}

/** Mirrors the static ngTemplateContextGuard: gives templates a typed context. */
export function gridTemplateContextGuard<T>(
  _dir: unknown,
  ctx: unknown,
): ctx is GridCellContext<T> {
  return typeof ctx === 'object' && ctx !== null && '$implicit' in ctx;
}

export interface GridEditorContext<T> extends GridCellContext<T> {
  readonly commit: (value: unknown) => void;
  readonly cancel: () => void;
}

/** Embedded view pool: views are destroyed when their rows leave the viewport, so the count stays bounded. */
export class GridEmbeddedViews {
  private views = new Map<number, { destroyed: boolean }>();
  destroyedCount = 0;

  update(visibleRows: readonly number[]): void {
    const visible = new Set(visibleRows);
    for (const [row, v] of this.views) {
      if (!visible.has(row)) {
        v.destroyed = true;
        this.views.delete(row);
        this.destroyedCount += 1;
      }
    }
    for (const row of visibleRows)
      if (!this.views.has(row)) this.views.set(row, { destroyed: false });
  }

  get count(): number {
    return this.views.size;
  }
}

export function gridCreateEditorContext<T>(
  row: T,
  value: unknown,
  column: string,
  onCommit: (v: unknown) => void,
  onCancel: () => void,
): GridEditorContext<T> {
  return {
    $implicit: row,
    row,
    value,
    column,
    commit: onCommit,
    cancel: onCancel,
  };
}
