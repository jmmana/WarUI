import { GridConfigError } from './create-grid.js';
import { deepEqual } from './row-delta.js';

/** Where a change came from. Edits do not flash unless `flashOnEdit` is set. */
export type FlashChangeSource = 'update' | 'edit' | 'manual';

export interface FlashChange {
  readonly rowId: string;
  readonly columnId: string;
  readonly previousValue: unknown;
  readonly value: unknown;
  /** Defaults to 'update'. */
  readonly source?: FlashChangeSource;
}

export type FlashDirection = 'up' | 'down' | 'neutral';

/** Per-column flash settings. They override the grid-wide options. */
export interface ColumnFlashOptions {
  readonly enableCellChangeFlash?: boolean;
  readonly flashDuration?: number;
  readonly fadeDuration?: number;
}

/** What the renderer paints on one cell. `undefined` clears it. */
export interface FlashPaint {
  readonly rowId: string;
  readonly columnId: string;
  readonly direction: FlashDirection;
  /** True under prefers-reduced-motion: show a static marker, no animation. */
  readonly reducedMotion: boolean;
  readonly flashDuration: number;
  readonly fadeDuration: number;
  /** Increases on each restart of the same cell, so a renderer can retrigger the animation. */
  readonly restart: number;
  /** Extra class names from `flashClassRules`. */
  readonly classes: readonly string[];
  /** True when class rules replaced the default highlight. */
  readonly custom: boolean;
  /** Arrow glyph and hidden text when `showChangeIndicator` is on and the direction is known. */
  readonly indicator?: { readonly glyph: string; readonly text: string };
}

export interface CellFlashedEvent extends FlashChange {
  readonly direction: FlashDirection;
}

export interface CellFlasherOptions {
  /** Grid-wide default. Columns override it. Defaults to false. */
  readonly enableCellChangeFlash?: boolean;
  /** Milliseconds at full highlight. Defaults to 500. */
  readonly flashDuration?: number;
  /** Milliseconds of the fade-out after the flash. Defaults to 1000. */
  readonly fadeDuration?: number;
  /** Flash edit-originated changes too. Defaults to false. */
  readonly flashOnEdit?: boolean;
  readonly getColumn?: (columnId: string) => ColumnFlashOptions | undefined;
  /** False for cells that are not rendered. They never flash later when scrolled in. */
  readonly isVisible?: (rowId: string, columnId: string) => boolean;
  /** Defaults to the `prefers-reduced-motion: reduce` media query. */
  readonly prefersReducedMotion?: () => boolean;
  readonly paint: (
    paint: FlashPaint | undefined,
    cell: {
      readonly rowId: string;
      readonly columnId: string;
    },
  ) => void;
  readonly onCellFlashed?: (event: CellFlashedEvent) => void;
  /** Polite live-region text, only for a change in the focused cell. */
  readonly announce?: (text: string) => void;
  readonly getFocusedCell?: () =>
    { rowId: string; columnId: string } | undefined;
  readonly formatAnnouncement?: (change: FlashChange) => string;
  /** Resolves direction and styling. Used by directional flashing. */
  readonly style?: (change: FlashChange) => {
    readonly direction: FlashDirection;
    /** True when the values compare equal after parsing: nothing flashes. */
    readonly suppress?: boolean;
    /** Class names that replace the default highlight. */
    readonly classes?: readonly string[];
    readonly indicator?: { readonly glyph: string; readonly text: string };
  };
  /** Cap for simultaneous flashes. The oldest ones are dropped. Defaults to 5000. */
  readonly maxActive?: number;
}

export interface FlashCellsParams {
  readonly rowIds?: readonly string[];
  readonly rowNodes?: readonly { readonly id: string }[];
  readonly columns?: readonly string[];
}

export interface CellFlasher {
  /** Decides and starts a flash for a change. Returns true when a flash started. */
  cellChanged(change: FlashChange): boolean;
  /** Adapts the `onCellValueChanged` event of the value setters. */
  cellValueChanged(event: {
    readonly rowId: string;
    readonly colId: string;
    readonly oldValue: unknown;
    readonly newValue: unknown;
    readonly source: string;
  }): boolean;
  /** Flashes cells regardless of change and of the enable flags. Returns how many started. */
  flashCells(
    params: FlashCellsParams & {
      readonly cells?: readonly { rowId: string; columnId: string }[];
    },
  ): number;
  getActiveCount(): number;
  clear(): void;
  dispose(): void;
}

const key = (rowId: string, columnId: string) => `${rowId}\u0000${columnId}`;

const checkMs = (name: string, v: number | undefined, fallback: number) => {
  if (v === undefined) return fallback;
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0)
    throw new GridConfigError(name, 'expected a non-negative number');
  return v;
};

function defaultReducedMotion(): boolean {
  try {
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

/**
 * Highlights cells that change. One shared timer drives every flash, so
 * thousands of simultaneous flashes cost one timeout, not one each. The
 * renderer owns the DOM; this engine only decides and times.
 */
export function createCellFlasher(options: CellFlasherOptions): CellFlasher {
  if (typeof options?.paint !== 'function')
    throw new GridConfigError('paint', 'expected a function');
  const flashMs = checkMs('flashDuration', options.flashDuration, 500);
  const fadeMs = checkMs('fadeDuration', options.fadeDuration, 1000);
  const maxActive = options.maxActive ?? 5000;
  const reduced = options.prefersReducedMotion ?? defaultReducedMotion;
  interface Active {
    rowId: string;
    columnId: string;
    until: number;
    restart: number;
  }
  const active = new Map<string, Active>();
  const restarts = new Map<string, number>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const schedule = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (active.size === 0) return;
    let next = Infinity;
    for (const a of active.values()) if (a.until < next) next = a.until;
    timer = setTimeout(expire, Math.max(0, next - Date.now()));
  };
  const expire = () => {
    timer = undefined;
    const now = Date.now();
    for (const [k, a] of [...active]) {
      if (a.until <= now) {
        active.delete(k);
        restarts.delete(k);
        options.paint(undefined, { rowId: a.rowId, columnId: a.columnId });
      }
    }
    schedule();
  };

  type Styled = ReturnType<NonNullable<CellFlasherOptions['style']>>;
  const start = (
    change: FlashChange,
    flash: number,
    fade: number,
    styled?: Styled,
  ): void => {
    const k = key(change.rowId, change.columnId);
    const restart = (restarts.get(k) ?? 0) + 1;
    restarts.set(k, restart);
    const isReduced = reduced();
    const total = isReduced ? flash : flash + fade;
    if (active.size >= maxActive && !active.has(k)) {
      const oldest = active.entries().next().value as [string, Active];
      active.delete(oldest[0]);
      restarts.delete(oldest[0]);
      options.paint(undefined, {
        rowId: oldest[1].rowId,
        columnId: oldest[1].columnId,
      });
    }
    active.delete(k); // re-insert so the map stays in start order
    active.set(k, {
      rowId: change.rowId,
      columnId: change.columnId,
      until: Date.now() + total,
      restart,
    });
    options.paint(
      {
        rowId: change.rowId,
        columnId: change.columnId,
        direction: styled?.direction ?? 'neutral',
        reducedMotion: isReduced,
        flashDuration: flash,
        fadeDuration: isReduced ? 0 : fade,
        restart,
        classes: styled?.classes ?? [],
        custom: (styled?.classes?.length ?? 0) > 0,
        ...(styled?.indicator ? { indicator: styled.indicator } : {}),
      },
      { rowId: change.rowId, columnId: change.columnId },
    );
    options.onCellFlashed?.({
      ...change,
      direction: styled?.direction ?? 'neutral',
    });
    const focused = options.getFocusedCell?.();
    if (
      options.announce &&
      change.source !== 'manual' &&
      focused &&
      focused.rowId === change.rowId &&
      focused.columnId === change.columnId
    )
      options.announce(
        options.formatAnnouncement?.(change) ??
          `${change.columnId} changed to ${String(change.value)}`,
      );
  };

  const timing = (columnId: string) => {
    const col = options.getColumn?.(columnId);
    return {
      enabled:
        col?.enableCellChangeFlash ?? options.enableCellChangeFlash ?? false,
      flash: col?.flashDuration ?? flashMs,
      fade: col?.fadeDuration ?? fadeMs,
    };
  };

  return {
    cellChanged(change) {
      if (disposed) return false;
      const t = timing(change.columnId);
      if (!t.enabled) return false;
      if (deepEqual(change.previousValue, change.value)) return false;
      if (change.source === 'edit' && options.flashOnEdit !== true)
        return false;
      if (
        options.isVisible &&
        !options.isVisible(change.rowId, change.columnId)
      )
        return false;
      const styled = options.style?.(change);
      if (styled?.suppress) return false;
      start(change, t.flash, t.fade, styled);
      schedule();
      return true;
    },
    cellValueChanged(e) {
      return this.cellChanged({
        rowId: e.rowId,
        columnId: e.colId,
        previousValue: e.oldValue,
        value: e.newValue,
        source: e.source === 'edit' ? 'edit' : 'update',
      });
    },
    flashCells(params) {
      if (disposed) return 0;
      let n = 0;
      const cells: { rowId: string; columnId: string }[] = [
        ...(params.cells ?? []),
      ];
      const rows = [
        ...(params.rowIds ?? []),
        ...(params.rowNodes ?? []).map((r) => r.id),
      ];
      for (const rowId of rows)
        for (const columnId of params.columns ?? [])
          cells.push({ rowId, columnId });
      for (const c of cells) {
        if (options.isVisible && !options.isVisible(c.rowId, c.columnId))
          continue;
        const t = timing(c.columnId);
        start(
          {
            rowId: c.rowId,
            columnId: c.columnId,
            previousValue: undefined,
            value: undefined,
            source: 'manual',
          },
          t.flash,
          t.fade,
        );
        n += 1;
      }
      schedule();
      return n;
    },
    getActiveCount: () => active.size,
    clear() {
      for (const a of active.values())
        options.paint(undefined, { rowId: a.rowId, columnId: a.columnId });
      active.clear();
      restarts.clear();
      schedule();
    },
    dispose() {
      if (disposed) return;
      this.clear();
      disposed = true;
    },
  };
}
