import { SORT_GUARD } from './tree-columns-ui-types.js';
import { TreeColumnsUiSizing } from './tree-columns-ui-sizing.js';

/** Pointer, keyboard and scroll handling of the column headers. */
export abstract class TreeColumnsUiPointer extends TreeColumnsUiSizing {
  // --------------------------------------------------------------- gestures

  protected cell(event: Event): HTMLElement | null {
    return (
      (event.target as HTMLElement).closest?.<HTMLElement>('[data-col]') ?? null
    );
  }


  onPointerDown = (event: PointerEvent): void => {
    const target = event.target as HTMLElement;
    const handle = target.closest<HTMLElement>('[data-resize]');
    if (handle) {
      const id = handle.dataset['resize']!;
      const def = this.cols.get(id);
      if (!def || def.resizable === false || this.grid.resizable === false)
        return;
      const start =
        this.layout().widths.get(id) ?? this.cols.defaultColumnWidth;
      this.gesture = {
        kind: 'resize',
        id,
        startX: event.clientX,
        start,
        moved: false,
      };
      this.fire('column-resize-start', { id, width: start });
      return;
    }
    const cell = this.cell(event);
    if (!cell || target.closest(SORT_GUARD)) return;
    const id = cell.dataset['col']!;
    if (this.grid.reorderable === false || !this.cols.canMove(id)) {
      this.gesture = {
        kind: 'reorder',
        id,
        startX: event.clientX,
        start: -1,
        moved: false,
      };
      return;
    }
    this.gesture = {
      kind: 'reorder',
      id,
      startX: event.clientX,
      start: this.cols.siblingIds(id).indexOf(id),
      moved: false,
    };
  };


  onPointerMove = (event: PointerEvent): void => {
    const g = this.gesture;
    if (!g) return;
    const dx = event.clientX - g.startX;
    if (g.kind === 'resize') {
      g.moved = true;
      this.cols.setWidth(
        g.id,
        g.start + (this.rtl ? -dx : dx),
        this.grid.resizeMode ?? 'expand',
        this.width(),
      );
      this.fire('column-resize', {
        id: g.id,
        width: this.layout().widths.get(g.id),
      });
      return;
    }
    if (Math.abs(dx) < 5 || g.start < 0) return;
    if (!g.moved)
      this.fire('column-reorder-start', { id: g.id, from: g.start });
    g.moved = true;
    const target = this.targetIndex(g.id, g.start, this.rtl ? -dx : dx);
    const siblings = this.cols.siblingIds(g.id);
    const valid =
      target !== g.start && this.cols.canMove(siblings[target] ?? '');
    this.dropTarget = valid ? siblings[target] : undefined;
    this.grid.requestUpdate();
  };


  protected targetIndex(id: string, from: number, dx: number): number {
    const siblings = this.cols.siblingIds(id);
    const widths = this.layout().widths;
    const widthOf = (sid: string) => {
      const def = this.cols.get(sid);
      return def?.children
        ? (this.cols.groupCells(widths).cells.find((c) => c.id === sid)
            ?.width ?? 0)
        : (widths.get(sid) ?? 0);
    };
    let remaining = Math.abs(dx);
    let at = from;
    const dir = dx >= 0 ? 1 : -1;
    for (;;) {
      const next = siblings[at + dir];
      if (next === undefined) break;
      const w = widthOf(next);
      if (remaining < w / 2) break;
      remaining -= w;
      at += dir;
    }
    return at;
  }


  onPointerUp = (event: PointerEvent): void => {
    const g = this.gesture;
    this.gesture = undefined;
    if (!g) return;
    if (g.kind === 'resize') {
      const now = this.layout().widths.get(g.id) ?? g.start;
      this.fire('column-resize-end', {
        id: g.id,
        oldWidth: g.start,
        newWidth: now,
      });
      return;
    }
    const dx = event.clientX - g.startX;
    this.dropTarget = undefined;
    if (!g.moved || Math.abs(dx) < 5) {
      this.fire('column-click', { id: g.id });
      this.grid.requestUpdate();
      return;
    }
    const to = this.targetIndex(g.id, g.start, this.rtl ? -dx : dx);
    const ok = to !== g.start && this.cols.move(g.id, to);
    this.fire('column-reorder-end', {
      id: g.id,
      from: g.start,
      to: ok ? to : g.start,
    });
    this.grid.requestUpdate();
  };


  onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.gesture) {
      const g = this.gesture;
      this.gesture = undefined;
      this.dropTarget = undefined;
      if (g.kind === 'resize')
        this.cols.setWidth(g.id, g.start, 'expand', this.width());
      this.fire('column-reorder-cancel', { id: g.id });
      this.grid.requestUpdate();
      return;
    }
    const target = event.target as HTMLElement;
    const handle = target.closest<HTMLElement>('[data-resize]');
    if (handle && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      const id = handle.dataset['resize']!;
      const step = event.shiftKey || event.altKey ? 1 : 10;
      const dir = (event.key === 'ArrowRight' ? 1 : -1) * (this.rtl ? -1 : 1);
      const old = this.layout().widths.get(id) ?? 0;
      this.fire('column-resize-start', { id, width: old });
      this.cols.setWidth(
        id,
        old + dir * step,
        this.grid.resizeMode ?? 'expand',
        this.width(),
      );
      const now = this.layout().widths.get(id) ?? old;
      this.fire('column-resize', { id, width: now });
      this.fire('column-resize-end', { id, oldWidth: old, newWidth: now });
      return;
    }
    const cell = this.cell(event);
    if (
      cell &&
      event.altKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      target === cell
    ) {
      event.preventDefault();
      const id = cell.dataset['col']!;
      const from = this.cols.siblingIds(id).indexOf(id);
      const dir = (event.key === 'ArrowRight' ? 1 : -1) * (this.rtl ? -1 : 1);
      this.fire('column-reorder-start', { id, from });
      const ok = this.cols.move(id, from + dir);
      this.fire('column-reorder-end', { id, from, to: ok ? from + dir : from });
    }
  };


  onDblClick = (event: MouseEvent): void => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-resize]',
    );
    if (handle) this.autoSizeColumn(handle.dataset['resize']!);
  };


  scrollLeft = 0;

  onScrollX = (left: number): void => {
    this.scrollLeft = left;
    const next = Math.abs(left) > 0;
    if (next !== this.scrolledX) {
      this.scrolledX = next;
      this.grid.requestUpdate();
    }
  };
}
