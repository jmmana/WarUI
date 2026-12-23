import { type WarGridSystemCell, type WarGridSystemLayout } from './grid-system-types.js';
import { responsive } from './grid-system-model.js';
import { getGridSystemHost } from './grid-system-host.js';
import { GridSystemBaseLayout } from './grid-system-base-layout.js';

/** Layout persistence, moving, resizing and measuring of the grid system. */
export abstract class GridSystemBaseApi extends GridSystemBaseLayout {
  // ------------------------------------------------------------- layout

  /** The order and size of every cell. @exception sync-public-contract */
  getLayout(): WarGridSystemLayout {
    const host = getGridSystemHost(this);
    const cells = host.cells();
    return {
      order: cells.map((cell) => host.keyOf(cell)),
      cells: cells.map((cell) => {
        const key = host.keyOf(cell);
        const manual = host.spans.get(key);
        return {
          key,
          span:
            manual?.span ??
            host.num(
              responsive(
                host.read(cell, 'span'),
                host.current,
                host.breakpoints,
              ),
            ) ??
            1,
          rowSpan:
            manual?.rowSpan ??
            host.num(
              responsive(
                host.read(cell, 'rowSpan'),
                host.current,
                host.breakpoints,
              ),
            ) ??
            1,
        };
      }),
    };
  }


  /** Applies a layout read by `getLayout()`. @exception sync-public-contract */
  setLayout(layout: WarGridSystemLayout): void {
    const host = getGridSystemHost(this);
    for (const entry of layout.cells)
      host.spans.set(entry.key, { span: entry.span, rowSpan: entry.rowSpan });
    const rank = new Map(layout.order.map((key, index) => [key, index]));
    const byRank = (a: string, b: string) =>
      (rank.get(a) ?? 1e9) - (rank.get(b) ?? 1e9);
    for (const element of [...this.children]
      .filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.slot !== 'empty',
      )
      .sort((a, b) => byRank(host.keyOf(a), host.keyOf(b))))
      this.appendChild(element);
    host.items = [...host.items].sort((a, b) =>
      byRank(String(a.id), String(b.id)),
    );
    this.requestUpdate();
    host.schedule();
  }


  /** Emits the layout change and stores the layout for the public `move()` and `resizeCell()` methods. @exception sync-public-contract */
  private changed(cause: string): void {
    const host = getGridSystemHost(this);
    this.remember(cause);
    this.send('layout-change', { cause, layout: this.getLayout() });
    if (this.persistKey) this.store(this.getLayout());
    host.schedule();
  }


  /** Moves the cell at `from` to `to`. @exception sync-public-contract */
  move(from: number, to: number): boolean {
    const host = getGridSystemHost(this);
    const list = host.cells();
    const element = list[from];
    const target = list[to];
    if (!element || !target || from === to) return false;
    const lead = list.filter((cell) => !host.payload.has(cell)).length;
    if (host.payload.has(element) && host.payload.has(target)) {
      const next = [...host.items];
      const [moved] = next.splice(from - lead, 1);
      next.splice(to - lead, 0, moved!);
      host.items = next;
    } else if (!host.payload.has(element) && !host.payload.has(target)) {
      if (from < to) target.after(element);
      else target.before(element);
    } else return false;
    this.count('move');
    this.send('cell-move', { key: host.keyOf(element), from, to });
    this.speak(this.text('gridSystemMoved', { position: to + 1 }));
    this.changed('move');
    return true;
  }


  /** Changes how many columns and rows a cell covers. @exception sync-public-contract */
  resizeCell(key: string | number, span: number, rowSpan?: number): void {
    const host = getGridSystemHost(this);
    const cell = host.cells().find((c) => host.keyOf(c) === String(key));
    if (!cell) return;
    const old = host.spans.get(String(key));
    const current =
      old ?? this.getLayout().cells.find((c) => c.key === String(key))!;
    const next = {
      span: Math.max(1, Math.min(host.trackCount, Math.round(span))),
      rowSpan: Math.max(1, Math.round(rowSpan ?? current.rowSpan)),
    };
    host.spans.set(String(key), next);
    this.count('resize');
    this.send('cell-resize', { key: String(key), ...next });
    this.speak(this.text('gridSystemResized', { span: next.span }));
    this.changed('resize');
  }


  /** Stays in the core because the public API reads appendItems synchronously. @exception sync-public-contract */
  appendItems(more: WarGridSystemCell[]): void {
    const host = getGridSystemHost(this);
    host.items = [...host.items, ...more];
  }


  /** Stays in the core because the public API reads removeItem synchronously. @exception sync-public-contract */
  removeItem(key: string | number): void {
    const host = getGridSystemHost(this);
    host.items = host.items.filter((item) => String(item.id) !== String(key));
    host.spans.delete(String(key));
  }


  /** Sizes of every cell as drawn. @exception sync-public-contract */
  getMeasurements(): {
    key: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[] {
    const host = getGridSystemHost(this);
    const box = this.getBoundingClientRect();
    return host.cells()
      .filter((cell) => !cell.hidden)
      .map((cell) => {
        const r = cell.getBoundingClientRect();
        return {
          key: host.keyOf(cell),
          x: Math.round(r.left - box.left),
          y: Math.round(r.top - box.top),
          width: Math.round(r.width),
          height: Math.round(r.height),
        };
      });
  }


  /** Current values of the tokens of this element. @exception sync-public-contract */
  inspectTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      [
        'gap',
        'cell-bg',
        'cell-border',
        'cell-radius',
        'cell-padding',
        'overlay',
        'focus',
      ].map((name) => [
        `--war-grid-system-${name}`,
        style.getPropertyValue(`--war-grid-system-${name}`).trim(),
      ]),
    );
  }
}
