import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  breakpointFor,
  columnsFor,
  defaultBreakpoints,
  placement,
  responsive,
  type WarGridSystemBreakpoints,
  type WarGridSystemCellSpec,
} from './grid-system-model.js';
import { gridSystemStyles } from './grid-system-styles.js';
import { en as gridSystemMessages } from '@warlockcode/warui-core/i18n/messages/grid-system';
import { registerMessages } from '../../base/messages.js';

registerMessages('grid-system', 'en', gridSystemMessages);

export interface WarGridSystemCell {
  id: string | number;
  text?: string;
  /** Columns to span, optionally per breakpoint: `12 md:6 lg:4`. */
  span?: string | number;
  rowSpan?: string | number;
  start?: number;
  end?: number;
  offset?: string | number;
  area?: string;
  order?: string | number;
  hideBelow?: string;
  showAbove?: string;
  alignSelf?: string;
  aspectRatio?: number;
  tooltip?: string;
  sticky?: boolean;
  spacer?: boolean;
  divider?: boolean;
}

export interface WarGridSystemLayout {
  order: string[];
  cells: { key: string; span: number; rowSpan: number }[];
}

const CONTAINERS: Record<string, string> = {
  sm: '540px',
  md: '720px',
  lg: '960px',
  xl: '1140px',
};

/**
 * @tag war-grid-system
 *
 * A responsive layout grid. Children are cells and accept `data-span`
 * (`12 md:6`), `data-row-span`, `data-start`, `data-end`, `data-offset`,
 * `data-area`, `data-order`, `data-hide-below`, `data-show-above`,
 * `data-align-self`, `data-aspect-ratio`, `data-tooltip`, `data-sticky`,
 * `data-spacer`, `data-divider` and `data-key`.
 *
 * @fires war-breakpoint-change - The grid crossed a breakpoint.
 * @fires war-layout-change - Cells moved or changed size.
 * @fires war-cell-move - A cell was moved.
 * @fires war-cell-resize - A cell changed its span.
 * @csspart base
 * @csspart container
 * @csspart cell
 * @csspart overlay
 * @csspart badge
 * @csspart empty
 * @slot - The cells.
 * @slot empty - Content of the empty state.
 * @cssprop --war-grid-system-gap - Space between cells.
 * @cssprop --war-grid-system-cell-bg - Cell background.
 * @cssprop --war-grid-system-cell-radius - Cell corners.
 */
export class WarGridSystem extends WarKitElement {
  static readonly suffix = 'grid-system';

  static override styles = [WarKitElement.styles as never, gridSystemStyles];

  static override properties = {
    ...WarKitElement.properties,
    columns: { type: Number },
    columnsAt: { type: Object, attribute: 'columns-at' },
    breakpoints: { type: Object },
    template: {},
    minColumnWidth: { type: Number, attribute: 'min-column-width' },
    fit: {},
    rows: {},
    autoRows: { attribute: 'auto-rows' },
    gap: {},
    rowGap: { attribute: 'row-gap' },
    columnGap: { attribute: 'column-gap' },
    fluidGap: { type: Boolean, attribute: 'fluid-gap' },
    container: {},
    areas: { type: Array },
    dense: { type: Boolean },
    aspectRatio: { type: Number, attribute: 'aspect-ratio' },
    justify: {},
    align: {},
    equalHeight: { type: Boolean, attribute: 'equal-height' },
    subgrid: { type: Boolean, reflect: true },
    mode: {},
    stackBelow: { type: Number, attribute: 'stack-below' },
    containerQuery: { type: Boolean, attribute: 'container-query' },
    orientationColumns: { type: Object, attribute: 'orientation-columns' },
    printColumns: { type: Number, attribute: 'print-columns' },
    debug: { type: Boolean },
    overlay: { type: Boolean },
    items: { type: Array },
    reorderable: { type: Boolean },
    resizableCells: { type: Boolean, attribute: 'resizable-cells' },
    animated: { type: Boolean },
    tooltips: { type: Boolean },
    overflow: { reflect: true },
    virtual: { type: Boolean, reflect: true },
    masonry: { type: Boolean, reflect: true },
  };

  declare columns: number;
  declare columnsAt: Record<string, number> | null;
  declare breakpoints: WarGridSystemBreakpoints;
  declare template: string;
  declare minColumnWidth: number;
  declare fit: 'auto-fit' | 'auto-fill';
  declare rows: string;
  declare autoRows: string;
  declare gap: string;
  declare rowGap: string;
  declare columnGap: string;
  declare fluidGap: boolean;
  declare container: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'fluid';
  declare areas: string[];
  declare dense: boolean;
  declare aspectRatio: number;
  declare justify: string;
  declare align: string;
  declare equalHeight: boolean;
  declare subgrid: boolean;
  declare mode: 'grid' | 'dashboard';
  declare stackBelow: number;
  declare containerQuery: boolean;
  declare orientationColumns: Record<string, number> | null;
  declare printColumns: number;
  declare debug: boolean;
  declare overlay: boolean;
  declare items: WarGridSystemCell[];
  declare reorderable: boolean;
  declare resizableCells: boolean;
  declare animated: boolean;
  declare tooltips: boolean;
  /** What a cell does with content wider than itself: `wrap`, `truncate` or `scroll`. */
  declare overflow: 'wrap' | 'truncate' | 'scroll';
  /** Cells outside the viewport skip rendering (content-visibility) while keeping their size and focus. */
  declare virtual: boolean;
  /** Cells of different heights are packed into columns; the document order is kept. */
  declare masonry: boolean;

  private width = 0;
  private current = 'base';
  private trackCount = 12;
  private frame = 0;
  private sizes: ResizeObserver | undefined;
  private mutations: MutationObserver | undefined;
  private payload = new Map<HTMLElement, WarGridSystemCell>();
  private spans = new Map<string, { span: number; rowSpan: number }>();
  private rects = new Map<HTMLElement, DOMRect>();
  private restored = false;
  private tip: HTMLElement | null = null;

  constructor() {
    super();
    this.columns = 12;
    this.columnsAt = null;
    this.breakpoints = { ...defaultBreakpoints };
    this.template = '';
    this.minColumnWidth = 0;
    this.fit = 'auto-fit';
    this.rows = '';
    this.autoRows = '';
    this.gap = '';
    this.rowGap = '';
    this.columnGap = '';
    this.fluidGap = false;
    this.container = 'none';
    this.areas = [];
    this.dense = false;
    this.aspectRatio = 0;
    this.justify = '';
    this.align = '';
    this.equalHeight = true;
    this.subgrid = false;
    this.mode = 'grid';
    this.stackBelow = 0;
    this.containerQuery = true;
    this.orientationColumns = null;
    this.printColumns = 0;
    this.debug = false;
    this.overlay = false;
    this.items = [];
    this.reorderable = false;
    this.resizableCells = false;
    this.animated = false;
    this.tooltips = false;
    this.overflow = 'wrap';
    this.virtual = false;
    this.masonry = false;
  }

  // ---------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.onKey);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('pointermove', this.onHover);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    this.addEventListener('mouseover', this.onOver);
    this.addEventListener('mouseout', this.onFocusOut);
    if (typeof ResizeObserver !== 'undefined') {
      this.sizes = new ResizeObserver(() => this.schedule());
      this.sizes.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      this.mutations = new MutationObserver(() => this.schedule());
      this.mutations.observe(this, {
        childList: true,
        attributes: true,
        subtree: false,
      });
    }
    this.schedule();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.onKey);
    this.removeEventListener('pointerdown', this.onPointerDown);
    this.removeEventListener('pointermove', this.onHover);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('focusout', this.onFocusOut);
    this.removeEventListener('mouseover', this.onOver);
    this.removeEventListener('mouseout', this.onFocusOut);
    this.sizes?.disconnect();
    this.mutations?.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.restored && this.persistKey) {
      this.restored = true;
      const saved = this.load<WarGridSystemLayout | null>(null);
      if (saved) this.setLayout(saved);
    }
    this.bind();
    this.schedule();
  }

  private schedule(): void {
    if (this.frame || !this.isConnected) return;
    if (typeof requestAnimationFrame === 'undefined') return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.apply();
    });
  }

  private bind(): void {
    const nodes = Array.from(
      this.renderRoot?.querySelectorAll<HTMLElement>('.cell') ?? [],
    );
    this.payload = new Map();
    nodes.forEach((node, index) => {
      const data = this.items[index];
      if (data) this.payload.set(node, data);
    });
  }

  // ------------------------------------------------------------- cells

  private cells(): HTMLElement[] {
    const light = Array.from(this.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.slot !== 'empty',
    );
    return [
      ...light,
      ...Array.from(
        this.renderRoot?.querySelectorAll<HTMLElement>('.cell') ?? [],
      ),
    ];
  }

  private keyOf(element: HTMLElement): string {
    const data = this.payload.get(element);
    if (data) return String(data.id);
    return (
      element.dataset.key || element.id || String(this.cells().indexOf(element))
    );
  }

  private read(element: HTMLElement, name: string): string | undefined {
    const data = this.payload.get(element);
    if (data) {
      const map: Record<string, string | number | undefined> = {
        span: data.span,
        rowSpan: data.rowSpan,
        start: data.start,
        end: data.end,
        offset: data.offset,
        area: data.area,
        order: data.order,
        hideBelow: data.hideBelow,
        showAbove: data.showAbove,
        alignSelf: data.alignSelf,
        aspectRatio: data.aspectRatio,
        tooltip: data.tooltip,
      };
      const value = map[name];
      return value === undefined ? undefined : String(value);
    }
    const kebab = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    return element.getAttribute(`data-${kebab}`) ?? undefined;
  }

  private num(value: string | undefined): number | undefined {
    if (value === undefined || value === '') return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  private rank(name: string): number {
    if (name === 'base') return 0;
    const sorted = Object.entries(this.breakpoints).sort((a, b) => a[1] - b[1]);
    return sorted.findIndex(([key]) => key === name) + 1;
  }

  /** The grid width the breakpoints are measured against. */
  private measure(): number {
    if (!this.containerQuery) return globalThis.innerWidth ?? 0;
    return this.getBoundingClientRect().width || this.clientWidth;
  }

  /** Columns in use at the moment. */
  get columnCount(): number {
    return this.trackCount;
  }

  /** Name of the current breakpoint. */
  get breakpoint(): string {
    return this.current;
  }

  private resolveColumns(): number {
    if (this.stackBelow > 0 && this.width < this.stackBelow) return 1;
    let columns = columnsFor(
      this.current,
      this.columns,
      this.columnsAt,
      this.breakpoints,
    );
    if (this.orientationColumns) {
      const view =
        globalThis.innerHeight > globalThis.innerWidth
          ? 'portrait'
          : 'landscape';
      const forced = this.orientationColumns[view];
      if (forced) columns = forced;
    }
    return Math.max(1, Math.round(columns) || 1);
  }

  private apply(): void {
    if (!this.isConnected) return;
    const grid = this.renderRoot.querySelector<HTMLElement>('.grid');
    if (!grid) return;
    this.width = this.measure();
    const name = breakpointFor(this.width, this.breakpoints);
    if (name !== this.current) {
      const from = this.current;
      this.current = name;
      this.send('breakpoint-change', {
        from,
        to: name,
        width: Math.round(this.width),
      });
      this.requestUpdate();
    }
    this.trackCount = this.resolveColumns();
    const columns = this.trackCount;
    const stacked = this.stackBelow > 0 && this.width < this.stackBelow;
    this.rects = new Map();
    if (this.animated)
      for (const cell of this.cells())
        this.rects.set(cell, cell.getBoundingClientRect());
    // Grid template
    let template = this.template;
    if (!template)
      template =
        this.minColumnWidth > 0
          ? `repeat(${this.fit}, minmax(min(${this.minColumnWidth}px, 100%), 1fr))`
          : `repeat(${columns}, minmax(0, 1fr))`;
    if (stacked) template = '1fr';
    grid.style.gridTemplateColumns = template;
    grid.style.gridTemplateRows = this.rows;
    grid.style.gridAutoRows =
      this.autoRows || (this.mode === 'dashboard' ? 'minmax(6rem, auto)' : '');
    grid.style.gridTemplateAreas = this.areas.length
      ? this.areas.map((row) => `"${row}"`).join(' ')
      : '';
    grid.style.gridAutoFlow =
      this.dense || this.mode === 'dashboard' ? 'row dense' : '';
    grid.style.justifyItems = this.justify;
    grid.style.alignItems =
      this.align || (this.equalHeight ? 'stretch' : 'start');
    const base = this.gap || 'var(--war-grid-system-gap)';
    const fluid = 'clamp(0.5rem, 2vw, 2rem)';
    const gap = this.fluidGap ? fluid : base;
    grid.style.rowGap = this.rowGap || gap;
    grid.style.columnGap = this.columnGap || gap;
    const frame = grid.parentElement!;
    const max =
      this.container === 'none' || this.container === 'fluid'
        ? ''
        : (CONTAINERS[this.container] ?? '');
    frame.style.maxInlineSize = max;
    frame.style.paddingInline = this.container === 'none' ? '' : '1rem';
    // Cells
    for (const cell of this.cells()) {
      const span = responsive(
        this.read(cell, 'span'),
        this.current,
        this.breakpoints,
      );
      const rowSpan = responsive(
        this.read(cell, 'rowSpan'),
        this.current,
        this.breakpoints,
      );
      const offset = responsive(
        this.read(cell, 'offset'),
        this.current,
        this.breakpoints,
      );
      const order = responsive(
        this.read(cell, 'order'),
        this.current,
        this.breakpoints,
      );
      const key = this.keyOf(cell);
      const manual = this.spans.get(key);
      const spec: WarGridSystemCellSpec = {
        span: manual?.span ?? this.num(span) ?? 1,
        rowSpan: manual?.rowSpan ?? this.num(rowSpan) ?? 1,
        start: this.num(this.read(cell, 'start')),
        end: this.num(this.read(cell, 'end')),
        offset: this.num(offset) ?? 0,
        area: this.read(cell, 'area'),
        order: this.num(order),
      };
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
      const self = this.read(cell, 'alignSelf');
      cell.style.alignSelf = self ?? '';
      const ratio =
        this.num(this.read(cell, 'aspectRatio')) ??
        (this.aspectRatio || undefined);
      cell.style.aspectRatio = ratio ? String(ratio) : '';
      const hideBelow = this.read(cell, 'hideBelow');
      const showAbove = this.read(cell, 'showAbove');
      const rank = this.rank(this.current);
      let hidden = false;
      if (hideBelow && rank < this.rank(hideBelow)) hidden = true;
      if (showAbove && rank <= this.rank(showAbove)) hidden = true;
      cell.hidden = hidden;
      const data = this.payload.get(cell);
      if (data?.sticky || cell.hasAttribute('data-sticky'))
        cell.setAttribute('data-sticky', '');
      cell.setAttribute('part', 'cell');
      if (this.reorderable || this.resizableCells)
        cell.tabIndex = cell.tabIndex < 0 ? 0 : cell.tabIndex;
    }
    const visible = this.cells().filter((cell) => !cell.hidden);
    visible.forEach((cell, index) => {
      cell.setAttribute('aria-posinset', String(index + 1));
      cell.setAttribute('aria-setsize', String(visible.length));
      if (!cell.hasAttribute('role')) cell.setAttribute('role', 'listitem');
    });
    this.pack(grid);
    if (this.animated) this.flip();
    this.requestStats();
  }

  /** Masonry: one-pixel rows, each cell spans as many rows as its height needs. */
  private pack(grid: HTMLElement): void {
    const cells = this.cells();
    if (!this.masonry) {
      for (const cell of cells) cell.removeAttribute('data-masonry');
      return;
    }
    const gap =
      parseFloat(getComputedStyle(grid).columnGap) ||
      parseFloat(getComputedStyle(grid).rowGap) ||
      0;
    grid.style.gridAutoRows = '1px';
    grid.style.rowGap = '0';
    for (const cell of cells) {
      if (cell.hidden) continue;
      cell.setAttribute('data-masonry', '');
      cell.style.alignSelf = 'start';
      const height = cell.getBoundingClientRect().height;
      cell.style.gridRow = `span ${Math.max(1, Math.ceil(height + gap))}`;
    }
  }

  private requestStats(): void {
    this.dispatchEvent(
      new CustomEvent('war-measure', {
        detail: { width: Math.round(this.width), columns: this.trackCount },
      }),
    );
  }

  private flip(): void {
    if (this.motion === 'reduce') return;
    if (
      this.motion === 'auto' &&
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    for (const cell of this.cells()) {
      const before = this.rects.get(cell);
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

  // ------------------------------------------------------------- layout

  /** The order and size of every cell. */
  getLayout(): WarGridSystemLayout {
    const cells = this.cells();
    return {
      order: cells.map((cell) => this.keyOf(cell)),
      cells: cells.map((cell) => {
        const key = this.keyOf(cell);
        const manual = this.spans.get(key);
        return {
          key,
          span:
            manual?.span ??
            this.num(
              responsive(
                this.read(cell, 'span'),
                this.current,
                this.breakpoints,
              ),
            ) ??
            1,
          rowSpan:
            manual?.rowSpan ??
            this.num(
              responsive(
                this.read(cell, 'rowSpan'),
                this.current,
                this.breakpoints,
              ),
            ) ??
            1,
        };
      }),
    };
  }

  /** Applies a layout read by `getLayout()`. */
  setLayout(layout: WarGridSystemLayout): void {
    for (const entry of layout.cells)
      this.spans.set(entry.key, { span: entry.span, rowSpan: entry.rowSpan });
    const rank = new Map(layout.order.map((key, index) => [key, index]));
    const byRank = (a: string, b: string) =>
      (rank.get(a) ?? 1e9) - (rank.get(b) ?? 1e9);
    for (const element of [...this.children]
      .filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.slot !== 'empty',
      )
      .sort((a, b) => byRank(this.keyOf(a), this.keyOf(b))))
      this.appendChild(element);
    this.items = [...this.items].sort((a, b) =>
      byRank(String(a.id), String(b.id)),
    );
    this.requestUpdate();
    this.schedule();
  }

  private changed(cause: string): void {
    this.remember(cause);
    this.send('layout-change', { cause, layout: this.getLayout() });
    if (this.persistKey) this.store(this.getLayout());
    this.schedule();
  }

  /** Moves the cell at `from` to `to`. */
  move(from: number, to: number): boolean {
    const list = this.cells();
    const element = list[from];
    const target = list[to];
    if (!element || !target || from === to) return false;
    const lead = list.filter((cell) => !this.payload.has(cell)).length;
    if (this.payload.has(element) && this.payload.has(target)) {
      const next = [...this.items];
      const [moved] = next.splice(from - lead, 1);
      next.splice(to - lead, 0, moved!);
      this.items = next;
    } else if (!this.payload.has(element) && !this.payload.has(target)) {
      if (from < to) target.after(element);
      else target.before(element);
    } else return false;
    this.count('move');
    this.send('cell-move', { key: this.keyOf(element), from, to });
    this.speak(this.text('gridSystemMoved', { position: to + 1 }));
    this.changed('move');
    return true;
  }

  /** Changes how many columns and rows a cell covers. */
  resizeCell(key: string | number, span: number, rowSpan?: number): void {
    const cell = this.cells().find((c) => this.keyOf(c) === String(key));
    if (!cell) return;
    const old = this.spans.get(String(key));
    const current =
      old ?? this.getLayout().cells.find((c) => c.key === String(key))!;
    const next = {
      span: Math.max(1, Math.min(this.trackCount, Math.round(span))),
      rowSpan: Math.max(1, Math.round(rowSpan ?? current.rowSpan)),
    };
    this.spans.set(String(key), next);
    this.count('resize');
    this.send('cell-resize', { key: String(key), ...next });
    this.speak(this.text('gridSystemResized', { span: next.span }));
    this.changed('resize');
  }

  appendItems(more: WarGridSystemCell[]): void {
    this.items = [...this.items, ...more];
  }

  removeItem(key: string | number): void {
    this.items = this.items.filter((item) => String(item.id) !== String(key));
    this.spans.delete(String(key));
  }

  /** Sizes of every cell as drawn. */
  getMeasurements(): {
    key: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[] {
    const box = this.getBoundingClientRect();
    return this.cells()
      .filter((cell) => !cell.hidden)
      .map((cell) => {
        const r = cell.getBoundingClientRect();
        return {
          key: this.keyOf(cell),
          x: Math.round(r.left - box.left),
          y: Math.round(r.top - box.top),
          width: Math.round(r.width),
          height: Math.round(r.height),
        };
      });
  }

  /** Current values of the tokens of this element. */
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

  // ----------------------------------------------------------- keyboard

  private readonly onFocusIn = (event: FocusEvent): void => {
    if (!this.tooltips) return;
    const cell = this.cells().find((c) => c.contains(event.target as Node));
    if (cell) this.showTip(cell);
  };

  private readonly onOver = (event: MouseEvent): void => {
    if (!this.tooltips) return;
    const cell = this.cells().find((c) => c.contains(event.target as Node));
    if (cell) this.showTip(cell);
  };

  private readonly onFocusOut = (): void => {
    this.tip = null;
    this.requestUpdate();
  };

  private showTip(cell: HTMLElement): void {
    const text = this.read(cell, 'tooltip');
    this.tip = text ? cell : null;
    this.requestUpdate();
  }

  private get tipText(): string {
    return this.tip ? (this.read(this.tip, 'tooltip') ?? '') : '';
  }

  private combo(event: KeyboardEvent): string {
    return `${event.altKey ? 'Alt+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.key}`;
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    const list = this.cells().filter((cell) => !cell.hidden);
    const at = list.findIndex((cell) => cell.contains(event.target as Node));
    if (at < 0) return;
    const current = list[at]!;
    const combo = this.combo(event);
    const action = this.keys[combo];
    if (!action) return;
    event.preventDefault();
    const arrow = combo.replace(/^(Alt\+|Shift\+)/, '');
    if (combo.startsWith('Alt+') && this.reorderable) {
      const step = arrow === 'ArrowRight' || arrow === 'ArrowDown' ? 1 : -1;
      const all = this.cells();
      const target = list[at + step];
      if (target && this.move(all.indexOf(current), all.indexOf(target)))
        void this.updateComplete.then(() => current.focus());
      return;
    }
    if (combo.startsWith('Shift+') && this.resizableCells) {
      const key = this.keyOf(current);
      const now = this.getLayout().cells.find((c) => c.key === key)!;
      const rtl = this.direction === 'rtl';
      if (arrow === 'ArrowRight')
        this.resizeCell(key, now.span + (rtl ? -1 : 1));
      else if (arrow === 'ArrowLeft')
        this.resizeCell(key, now.span + (rtl ? 1 : -1));
      else if (arrow === 'ArrowDown')
        this.resizeCell(key, now.span, now.rowSpan + 1);
      else if (arrow === 'ArrowUp')
        this.resizeCell(key, now.span, now.rowSpan - 1);
      return;
    }
    if (combo === 'Home') list[0]?.focus();
    else if (combo === 'End') list[list.length - 1]?.focus();
    else this.neighbour(current, list, arrow)?.focus();
  };

  focus(options?: FocusOptions): void {
    const first = this.cells().find((cell) => !cell.hidden);
    if (first) {
      if (first.tabIndex < 0) first.tabIndex = 0;
      first.focus(options);
    } else super.focus(options);
  }

  private neighbour(
    from: HTMLElement,
    list: HTMLElement[],
    key: string,
  ): HTMLElement | undefined {
    const here = from.getBoundingClientRect();
    const rtl = this.direction === 'rtl';
    const [dx, dy] = (
      {
        ArrowRight: [rtl ? -1 : 1, 0],
        ArrowLeft: [rtl ? 1 : -1, 0],
        ArrowDown: [0, 1],
        ArrowUp: [0, -1],
      } as Record<string, [number, number]>
    )[key] ?? [0, 0];
    let best: HTMLElement | undefined;
    let score = Infinity;
    for (const cell of list) {
      if (cell === from) continue;
      const r = cell.getBoundingClientRect();
      const mx = r.left + r.width / 2 - (here.left + here.width / 2);
      const my = r.top + r.height / 2 - (here.top + here.height / 2);
      const along = mx * dx + my * dy;
      if (along <= 0) continue;
      const value = along + Math.abs(dx ? my : mx) * 2;
      if (value < score) {
        score = value;
        best = cell;
      }
    }
    return best;
  }

  // ------------------------------------------------------------ pointer

  private edge(event: PointerEvent): HTMLElement | undefined {
    const cell = this.cells().find((c) => c.contains(event.target as Node));
    if (!cell) return undefined;
    const r = cell.getBoundingClientRect();
    const rtl = this.direction === 'rtl';
    const near = rtl ? event.clientX - r.left : r.right - event.clientX;
    return near <= 12 ? cell : undefined;
  }

  private readonly onHover = (event: PointerEvent): void => {
    if (!this.resizableCells || event.buttons) return;
    this.style.cursor = this.edge(event) ? 'ew-resize' : '';
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    const list = this.cells().filter((cell) => !cell.hidden);
    if (this.resizableCells) {
      const cell = this.edge(event);
      if (cell) {
        const key = this.keyOf(cell);
        const rtl = this.direction === 'rtl';
        const start = cell.getBoundingClientRect();
        const unit =
          (start.width + 0) /
          Math.max(1, this.getLayout().cells.find((c) => c.key === key)!.span);
        cell.setAttribute('data-resizing', '');
        const move = (e: PointerEvent) => {
          const width = rtl ? start.right - e.clientX : e.clientX - start.left;
          this.resizeCell(key, Math.max(1, Math.round(width / unit)));
        };
        const up = () => {
          cell.removeAttribute('data-resizing');
          this.ownerDocument.removeEventListener('pointermove', move);
          this.ownerDocument.removeEventListener('pointerup', up);
        };
        this.ownerDocument.addEventListener('pointermove', move);
        this.ownerDocument.addEventListener('pointerup', up);
        event.preventDefault();
        return;
      }
    }
    if (!this.reorderable) return;
    const cell = list.find((c) => c.contains(event.target as Node));
    if (!cell) return;
    const origin = { x: event.clientX, y: event.clientY };
    let moved = false;
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 5) {
        moved = true;
        cell.setAttribute('data-dragging', '');
      }
    };
    const up = (e: PointerEvent) => {
      this.ownerDocument.removeEventListener('pointermove', move);
      this.ownerDocument.removeEventListener('pointerup', up);
      cell.removeAttribute('data-dragging');
      if (!moved) return;
      const target = list.find((other) => {
        const r = other.getBoundingClientRect();
        return (
          other !== cell &&
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        );
      });
      const all = this.cells();
      if (target) this.move(all.indexOf(cell), all.indexOf(target));
    };
    this.ownerDocument.addEventListener('pointermove', move);
    this.ownerDocument.addEventListener('pointerup', up);
  };

  // ------------------------------------------------------------- render

  override asText(): string[] {
    return this.cells()
      .filter((cell) => !cell.hidden)
      .map(
        (cell, index) =>
          `${index + 1}. ${cell.getAttribute('aria-label') ?? cell.textContent?.trim() ?? ''}`,
      );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      ArrowRight: this.text('gridSystemKeyMove'),
      ArrowLeft: this.text('gridSystemKeyMove'),
      ArrowDown: this.text('gridSystemKeyMove'),
      ArrowUp: this.text('gridSystemKeyMove'),
      Home: this.text('gridSystemKeyEnds'),
      End: this.text('gridSystemKeyEnds'),
      ...(this.reorderable
        ? {
            'Alt+ArrowRight': this.text('gridSystemKeyReorder'),
            'Alt+ArrowLeft': this.text('gridSystemKeyReorder'),
            'Alt+ArrowDown': this.text('gridSystemKeyReorder'),
            'Alt+ArrowUp': this.text('gridSystemKeyReorder'),
          }
        : {}),
      ...(this.resizableCells
        ? {
            'Shift+ArrowRight': this.text('gridSystemKeyResize'),
            'Shift+ArrowLeft': this.text('gridSystemKeyResize'),
            'Shift+ArrowDown': this.text('gridSystemKeyResize'),
            'Shift+ArrowUp': this.text('gridSystemKeyResize'),
          }
        : {}),
    };
  }

  private cell(item: WarGridSystemCell): TemplateResult {
    return html`<div
      class="cell"
      role="listitem"
      part="cell"
      data-key=${String(item.id)}
      ?data-spacer=${item.spacer}
      ?data-divider=${item.divider}
      aria-hidden=${item.spacer || item.divider ? 'true' : nothing}
    >
      ${this.isolate(item.text ?? String(item.id))}
    </div>`;
  }

  protected override render(): TemplateResult {
    const count =
      this.cells().length || this.children.length + this.items.length;
    const status =
      this.error || this.loading || !count ? this.renderStatus(!count) : null;
    const columns = this.trackCount;
    return this.kit(
      html`${staticHtml`<style nonce=${this.nonce || nothing}>${unsafeStatic(`.grid { grid-template-columns: repeat(${Number.isFinite(this.columns) ? Math.max(1, Math.round(this.columns)) : 1}, minmax(0, 1fr)); gap: var(--war-grid-system-gap); }`)}</style>`}
        <div class="frame" part="container">
          ${
            this.debug
              ? html`<span class="badge" part="badge"
                  >${this.current} · ${Math.round(this.width)}px · ${columns}
                  cols</span
                >`
              : nothing
          }
          ${
            this.overlay
              ? html`<div
                  class="overlay"
                  part="overlay"
                  aria-hidden="true"
                  style="grid-template-columns:repeat(${columns},1fr);column-gap:${this.columnGap || this.gap || 'var(--war-grid-system-gap)'}"
                >
                  ${Array.from({ length: columns }, () => html`<span></span>`)}
                </div>`
              : nothing
          }
          ${status ?? nothing}
          <div
            class="grid"
            role="list"
            aria-label=${this.label || this.text('gridSystemLabel')}
            aria-busy=${this.loading ? 'true' : 'false'}
          >
            <slot @slotchange=${() => this.schedule()}></slot>
            ${repeat(
              this.items,
              (item) => String(item.id),
              (item) => this.cell(item),
            )}
          </div>
          ${
            this.tip
              ? html`<div class="badge" role="tooltip" part="tooltip">
                  ${this.tipText}
                </div>`
              : nothing
          }
        </div>
        ${
          this.printColumns > 0
            ? html`<style nonce=${this.nonce || nothing}>
                @media print {
                  .grid {
                    grid-template-columns: repeat(
                      ${this.printColumns},
                      1fr
                    ) !important;
                  }
                }
              </style>`
            : nothing
        }
        ${this.renderExtras()}`,
    );
  }
}

defineWarElement('grid-system', WarGridSystem);

declare global {
  interface HTMLElementTagNameMap {
    'war-grid-system': WarGridSystem;
  }
}
