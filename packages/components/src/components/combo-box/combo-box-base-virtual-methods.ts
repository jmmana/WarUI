import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { SheetDrag, cleanSnaps, releaseSheet } from './combo-sheet.js';
import { RowLayout, rowsOf, type VirtualRow } from './combo-virtual.js';
import { ComboBoxTreeMethods } from './combo-box-base-tree-methods.js';

/** The bottom sheet and the virtual list. */
export abstract class ComboBoxVirtualMethods extends ComboBoxTreeMethods {
  protected abstract renderListStartBase(): unknown;

  protected sheetDrag: SheetDrag | undefined;

  protected get sheetMode(): boolean {
    return this.popupMode === 'bottomSheet';
  }

  /** The snap point the sheet is at now (a fraction of the viewport height). */
  get sheetSnap(): number {
    return this.sheetFraction || this.sheetInitialSnap;
  }

  /** Moves the sheet to a snap point. */
  snapSheetTo(fraction: number): void {
    const next = cleanSnaps(this.sheetSnapPoints).includes(fraction)
      ? fraction
      : cleanSnaps(this.sheetSnapPoints)[0]!;
    if (next === this.sheetFraction) return;
    this.sheetFraction = next;
    this.emit('sheet-snap-change', { snap: next });
  }

  protected viewportHeight(): number {
    const view = this.ownerDocument.defaultView;
    return view?.visualViewport?.height ?? view?.innerHeight ?? 800;
  }

  protected onHandleDown = (event: PointerEvent): void => {
    const handle = event.currentTarget as HTMLElement;
    this.sheetDrag ??= new SheetDrag(() => this.viewportHeight());
    this.sheetDrag.start(event.clientY, this.sheetSnap, event.timeStamp);
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };

  protected onHandleMove = (event: PointerEvent): void => {
    if (!this.sheetDrag || event.buttons === 0) return;
    this.sheetFraction = this.sheetDrag.move(event.clientY, event.timeStamp);
  };

  protected onHandleUp = (): void => {
    const drag = this.sheetDrag;
    if (!drag) return;
    const result = releaseSheet(
      this.sheetSnapPoints,
      drag.fraction,
      drag.velocity,
      this.sheetDismissOnSwipe,
    );
    this.sheetDrag = undefined;
    if ('dismiss' in result) {
      this.sheetFraction = this.sheetInitialSnap;
      this.setOpen(false);
      this.emit('sheet-snap-change', { snap: 0 });
      return;
    }
    this.sheetFraction = 0;
    this.snapSheetTo(result.snap);
  };

  protected override renderListStart(): unknown {
    const rest = this.renderListStartBase();
    if (!this.sheetMode) return rest;
    return html`<div
        part="sheet-handle"
        role="separator"
        aria-orientation="horizontal"
        aria-valuenow=${Math.round(this.sheetSnap * 100)}
        @pointerdown=${this.onHandleDown}
        @pointermove=${this.onHandleMove}
        @pointerup=${this.onHandleUp}
        @pointercancel=${this.onHandleUp}
      ></div>
      ${rest}`;
  }

  protected layout: RowLayout | undefined;

  protected layoutRows: readonly VirtualRow<OptionItem<unknown>>[] = [];

  protected layoutKey = '';

  protected readonly heightById = new Map<string, number>();

  protected watchWidth: ResizeObserver | undefined;

  protected lastWidth = 0;

  protected override get virtualActive(): boolean {
    return this.virtualScroll && !this.collapsibleGroups;
  }

  /** Rows with a measured height (variable-height lists). */
  get measuredRows(): number {
    return this.layout?.measuredCount ?? 0;
  }

  /** Rows currently in the DOM window. */
  get renderedRows(): number {
    return this.renderRoot.querySelectorAll('[data-vrow]').length;
  }

  /** Total height the layout currently assumes for the whole list. */
  get virtualHeight(): number {
    return this.layout?.total ?? 0;
  }

  /** Scrolls the virtual list so the option at this position is at the top. */
  scrollToIndex(index: number): boolean {
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!this.virtualActive || !this.layout || index < 0) return false;
    const rows = this.layoutRows;
    const at = rows.findIndex((r) => r.kind === 'option' && r.option === index);
    if (at < 0) return false;
    const top = this.layout.offset(at);
    this.listScroll = top;
    if (list) list.scrollTop = top;
    return true;
  }

  protected rowHeight(row: VirtualRow<OptionItem<unknown>> | undefined): number {
    if (!row) return this.itemHeight;
    if (row.kind === 'header') return this.groupHeaderHeight || 28;
    const known = row.item ? this.heightById.get(row.item.id) : undefined;
    if (known !== undefined) return known;
    if (this.estimateItemHeight && row.item)
      return this.estimateItemHeight(row.item.item, row.option);
    if (this.estimatedItemHeight > 0) return this.estimatedItemHeight;
    return this.itemHeight || 32;
  }

  protected virtualLayout(results: readonly OptionItem<unknown>[]): RowLayout {
    const rows: VirtualRow<OptionItem<unknown>>[] = this.groupRows
      ? rowsOf<OptionItem<unknown>>(this.groupRows)
      : results.map((item, option) => ({
          kind: 'option' as const,
          option,
          group: '',
          item,
        }));
    const key = `${this.autoItemHeight}:${this.itemHeight}:${this.estimatedItemHeight}:${this.groupHeaderHeight}`;
    if (this.layout && this.layoutKey === key && this.sameRows(rows))
      return this.layout;
    this.layoutKey = key;
    this.layoutRows = rows;
    this.layout = new RowLayout(rows.length, (i) => this.rowHeight(rows[i]));
    return this.layout;
  }

  protected sameRows(rows: readonly VirtualRow<OptionItem<unknown>>[]): boolean {
    const old = this.layoutRows;
    return (
      old.length === rows.length &&
      old.every((r, i) => r.item === rows[i]?.item && r.kind === rows[i]?.kind)
    );
  }

  protected override renderVirtual(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    const layout = this.virtualLayout(results);
    const rows = this.layoutRows;
    const overscan = Math.max(0, Math.floor(this.overscan) || 0);
    const { start, end } = layout.window(
      this.listScroll,
      this.listHeight,
      overscan,
    );
    const sticky = this.stickyGroups && this.groupRows;
    const first = rows[layout.indexAt(this.listScroll)];
    const fixed = !this.autoItemHeight;
    return html`${
        sticky && first?.group
          ? html`<div
              part="sticky-wrap"
              role="presentation"
              style=${styleMap({
                position: 'sticky',
                insetBlockStart: '0',
                blockSize: '0',
                zIndex: '1',
              })}
            >
              <div part="sticky-header" role="presentation">
                ${this.groupTemplate?.(first.group, 0) ?? first.group}
              </div>
            </div>`
          : nothing
      }
      <div
        part="spacer"
        role="presentation"
        style=${styleMap({
          position: 'relative',
          blockSize: `${layout.total}px`,
        })}
      >
        <div
          part="window"
          role="presentation"
          style=${styleMap({
            position: 'absolute',
            insetInline: '0',
            insetBlockStart: `${layout.offset(start)}px`,
          })}
        >
          ${rows.slice(start, end).map((row, i) =>
            row.kind === 'header'
              ? html`<div
                  part="group-label"
                  role="presentation"
                  data-vrow=${start + i}
                  style=${styleMap({
                    blockSize: `${this.groupHeaderHeight || 28}px`,
                    boxSizing: 'border-box',
                  })}
                >
                  ${this.groupTemplate?.(row.group, 0) ?? row.group}
                </div>`
              : html`<div
                  part="virtual-row"
                  role="presentation"
                  data-vrow=${start + i}
                >
                  ${this.renderOption(row.item!, results, active, {
                    index: row.option,
                    total: results.length,
                    height: fixed ? this.rowHeight(row) : undefined,
                  })}
                </div>`,
          )}
        </div>
      </div>`;
  }

  protected override revealActive(): void {
    if (!this.virtualActive || this.tracker.index < 0 || !this.layout) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    const at = this.layoutRows.findIndex(
      (r) => r.kind === 'option' && r.option === this.tracker.index,
    );
    if (!list || at < 0) return;
    const top = this.layout.reveal(at, list.scrollTop, this.listHeight);
    if (top !== list.scrollTop) list.scrollTop = top;
    this.listScroll = top;
  }

  /** Measures the rendered rows once per render and corrects offsets. */
  protected measureRows(): void {
    const layout = this.layout;
    if (!layout || !this.autoItemHeight || !this.virtualActive || !this.open)
      return;
    let changed = false;
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-vrow]',
    )) {
      const index = Number(el.dataset.vrow);
      const height = el.offsetHeight;
      const row = this.layoutRows[index];
      if (!row || !(height > 0)) continue;
      if (layout.measure(index, height)) {
        changed = true;
        if (row.item) this.heightById.set(row.item.id, height);
        this.emit('item-measured', { index: row.option, height });
      }
    }
    if (changed) this.requestUpdate();
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (list && !this.watchWidth && typeof ResizeObserver === 'function') {
      this.watchWidth = new ResizeObserver(() => {
        const width = list.clientWidth;
        if (width === this.lastWidth) return;
        this.lastWidth = width;
        this.heightById.clear();
        layout.forget();
        this.requestUpdate();
      });
      this.watchWidth.observe(list);
      this.disposables.add(() => this.watchWidth?.disconnect());
    }
  }
}
