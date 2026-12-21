import { CONTAINERS, type Masonry } from './grid-system-types.js';
import { columnsFor, breakpointFor, responsive, type WarGridSystemCellSpec, placement } from './grid-system-model.js';
import { getGridSystemHost, type GridSystemHost } from './grid-system-host.js';
import { GridSystemBaseCells } from './grid-system-base-cells.js';

/** Column resolution and layout application of the grid system. */
export abstract class GridSystemBaseLayout extends GridSystemBaseCells {
  /** Columns in use at the moment. @exception sync-public-contract */
  get columnCount(): number {
    const host = getGridSystemHost(this);
    return host.trackCount;
  }


  /** Name of the current breakpoint. @exception sync-public-contract */
  get breakpoint(): string {
    const host = getGridSystemHost(this);
    return host.current;
  }


  /** Resolves the number of columns for the current width. @exception default-path */
  private resolveColumns(): number {
    const host = getGridSystemHost(this);
    if (host.stackBelow > 0 && host.width < host.stackBelow) return 1;
    let columns = columnsFor(
      host.current,
      host.columns,
      host.columnsAt,
      host.breakpoints,
    );
    if (host.orientationColumns) {
      const view =
        globalThis.innerHeight > globalThis.innerWidth
          ? 'portrait'
          : 'landscape';
      const forced = host.orientationColumns[view];
      if (forced) columns = forced;
    }
    return Math.max(1, Math.round(columns) || 1);
  }


  /** Measures the grid, resolves the columns and writes the layout to the grid element. @exception default-path */
  private apply(): void {
    const host = getGridSystemHost(this);
    if (!this.isConnected) return;
    const grid = this.renderRoot.querySelector<HTMLElement>('.grid');
    if (!grid) return;
    host.width = host.measure();
    this.trackBreakpoint(host);
    host.trackCount = this.resolveColumns();
    const columns = host.trackCount;
    const stacked = host.stackBelow > 0 && host.width < host.stackBelow;
    host.rects = new Map();
    if (host.animated)
      for (const cell of host.cells())
        host.rects.set(cell, cell.getBoundingClientRect());
    this.applyGridStyle(host, grid, columns, stacked);
    for (const cell of host.cells()) {
      this.applyCellPlacement(host, cell, columns, stacked);
      this.applyCellVisibility(host, cell);
    }
    this.labelVisibleCells(host);
    this.pack(grid);
    if (host.animated) this.flip();
    host.requestStats();
  }

  /** Sends `breakpoint-change` when the width crossed into another breakpoint. @exception default-path */
  private trackBreakpoint(host: GridSystemHost): void {
    const name = breakpointFor(host.width, host.breakpoints);
    if (name === host.current) return;
    const from = host.current;
    host.current = name;
    this.send('breakpoint-change', {
      from,
      to: name,
      width: Math.round(host.width),
    });
    this.requestUpdate();
  }

  /** Writes the tracks, gaps and container of the grid element. @exception default-path */
  private applyGridStyle(
    host: GridSystemHost,
    grid: HTMLElement,
    columns: number,
    stacked: boolean,
  ): void {
    let template = host.template;
    if (!template)
      template =
        host.minColumnWidth > 0
          ? `repeat(${host.fit}, minmax(min(${host.minColumnWidth}px, 100%), 1fr))`
          : `repeat(${columns}, minmax(0, 1fr))`;
    if (stacked) template = '1fr';
    grid.style.gridTemplateColumns = template;
    grid.style.gridTemplateRows = host.rows;
    grid.style.gridAutoRows =
      host.autoRows || (host.mode === 'dashboard' ? 'minmax(6rem, auto)' : '');
    grid.style.gridTemplateAreas = host.areas.length
      ? host.areas.map((row) => `"${row}"`).join(' ')
      : '';
    grid.style.gridAutoFlow =
      host.dense || host.mode === 'dashboard' ? 'row dense' : '';
    grid.style.justifyItems = host.justify;
    grid.style.alignItems =
      host.align || (host.equalHeight ? 'stretch' : 'start');
    const base = host.gap || 'var(--war-grid-system-gap)';
    const fluid = 'clamp(0.5rem, 2vw, 2rem)';
    const gap = host.fluidGap ? fluid : base;
    grid.style.rowGap = host.rowGap || gap;
    grid.style.columnGap = host.columnGap || gap;
    const frame = grid.parentElement!;
    const max =
      host.container === 'none' || host.container === 'fluid'
        ? ''
        : (CONTAINERS[host.container] ?? '');
    frame.style.maxInlineSize = max;
    frame.style.paddingInline = host.container === 'none' ? '' : '1rem';
  }

  /** Resolves the span, offset and order of a cell for the breakpoint. @exception sync-public-contract */
  private resolveCellSpec(
    host: GridSystemHost,
    cell: HTMLElement,
  ): WarGridSystemCellSpec {
    const at = (name: string) =>
      responsive(host.read(cell, name), host.current, host.breakpoints);
    const manual = host.spans.get(host.keyOf(cell));
    return {
      span: manual?.span ?? host.num(at('span')) ?? 1,
      rowSpan: manual?.rowSpan ?? host.num(at('rowSpan')) ?? 1,
      start: host.num(host.read(cell, 'start')),
      end: host.num(host.read(cell, 'end')),
      offset: host.num(at('offset')) ?? 0,
      area: host.read(cell, 'area'),
      order: host.num(at('order')),
    };
  }

  /** Writes the grid area, order, alignment and ratio of one cell. @exception sync-public-contract */
  private applyCellPlacement(
    host: GridSystemHost,
    cell: HTMLElement,
    columns: number,
    stacked: boolean,
  ): void {
    const spec = this.resolveCellSpec(host, cell);
    const place = placement(
      stacked
        ? { ...spec, span: 1, offset: 0, start: undefined, end: undefined }
        : spec,
      columns,
    );
    cell.style.gridArea = place.area;
    if (!spec.area) {
      cell.style.gridColumn = place.column;
      cell.style.gridRow = place.row;
    }
    cell.style.order = place.order;
    const self = host.read(cell, 'alignSelf');
    cell.style.alignSelf = self ?? '';
    const ratio =
      host.num(host.read(cell, 'aspectRatio')) ??
      (host.aspectRatio || undefined);
    cell.style.aspectRatio = ratio ? String(ratio) : '';
  }

  /** Hides a cell outside its breakpoints and marks sticky and focusable cells. @exception sync-public-contract */
  private applyCellVisibility(host: GridSystemHost, cell: HTMLElement): void {
    const hideBelow = host.read(cell, 'hideBelow');
    const showAbove = host.read(cell, 'showAbove');
    const rank = host.rank(host.current);
    let hidden = false;
    if (hideBelow && rank < host.rank(hideBelow)) hidden = true;
    if (showAbove && rank <= host.rank(showAbove)) hidden = true;
    cell.hidden = hidden;
    const data = host.payload.get(cell);
    if (data?.sticky || cell.hasAttribute('data-sticky'))
      cell.setAttribute('data-sticky', '');
    cell.setAttribute('part', 'cell');
    if (host.reorderable || host.resizableCells)
      cell.tabIndex = cell.tabIndex < 0 ? 0 : cell.tabIndex;
  }

  /** Numbers the shown cells for assistive technology. @exception default-path */
  private labelVisibleCells(host: GridSystemHost): void {
    const visible = host.cells().filter((cell) => !cell.hidden);
    visible.forEach((cell, index) => {
      cell.setAttribute('aria-posinset', String(index + 1));
      cell.setAttribute('aria-setsize', String(visible.length));
      if (!cell.hasAttribute('role')) cell.setAttribute('role', 'listitem');
    });
  }


  /** Masonry: one-pixel rows, each cell spans as many rows as its height needs. @exception default-path */
  private pack(grid: HTMLElement): void {
    const host = getGridSystemHost(this);
    this.feature<Masonry>('masonry')?.pack(grid, host.cells(), host.masonry);
  }


  /** Stays in the core because the public API reads flip synchronously. @exception sync-public-contract */
  private flip(): void {
    const host = getGridSystemHost(this);
    if (this.motion === 'reduce') return;
    if (
      this.motion === 'auto' &&
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    for (const cell of host.cells()) {
      const before = host.rects.get(cell);
      if (!before || cell.hidden || typeof cell.animate !== 'function')
        continue;
      const after = cell.getBoundingClientRect();
      const dx = before.left - after.left;
      const dy = before.top - after.top;
      if (!dx && !dy) continue;
      cell.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 250, easing: 'ease-out' },
      );
    }
  }
}
