import type { GridConfig } from './config.js';
import type { GridApi } from './create-grid.js';
import { mountGrid, type MountedGrid } from './mount.js';

type Row = Record<string, unknown>;

export type WarGridSelectionMode = 'none' | 'single' | 'multiple';

export interface DefineWarGridOptions {
  /** Tag name to register. Defaults to `war-grid`. */
  readonly tagName?: string;
  readonly registry?: CustomElementRegistry;
}

/** Detail of the `war-cell-click` event. */
export interface WarCellClickDetail {
  readonly rowIndex: number;
  readonly columnId: string;
  readonly value: string;
}

/** Detail of the `war-selection-change` event. */
export interface WarSelectionChangeDetail {
  readonly rowIndices: readonly number[];
}

const css = `:host{display:block}.root{--_h:var(--war-grid-row-height,24px)}[role=row]{display:flex;align-items:center;min-height:var(--_h)}[role=columnheader],[role=gridcell]{flex:1;padding:0 6px}[role=columnheader]{font-weight:600}[role=row][aria-selected=true]{background:#8884}.root[data-theme=dark]{background:#111;color:#eee}`;

function createClass(): CustomElementConstructor {
  class WarGridElement extends HTMLElement {
    static observedAttributes = ['row-height', 'theme', 'selection-mode'];

    private readonly shadow: ShadowRoot;
    private wrapper: HTMLElement | undefined;
    private mounted: MountedGrid<Row> | undefined;
    private cfg: Partial<GridConfig<Row>> | undefined;
    private data: readonly Row[] | undefined;
    private height: number | undefined;
    private themeName: string | undefined;
    private mode: string | undefined;
    private identified = false;
    private selected: number[] = [];
    private reflecting = false;

    constructor() {
      super();
      this.shadow = this.attachShadow({ mode: 'open', delegatesFocus: true });
    }

    get config(): Partial<GridConfig<Row>> | undefined {
      return this.cfg;
    }
    set config(value: Partial<GridConfig<Row>> | undefined) {
      this.cfg = value ?? undefined;
      this.render();
    }
    get rowData(): readonly Row[] | undefined {
      return this.data;
    }
    set rowData(value: readonly Row[] | undefined) {
      this.data = value ?? undefined;
      this.selected = [];
      this.render();
    }
    get api(): GridApi<Row> | undefined {
      return this.mounted?.getGrid();
    }
    get rowHeight(): number | undefined {
      return this.height;
    }
    set rowHeight(value: number | undefined | null) {
      this.height =
        typeof value === 'number' && Number.isFinite(value) && value > 0
          ? value
          : undefined;
      this.reflect('row-height', this.height?.toString());
      this.look();
    }
    get theme(): string | undefined {
      return this.themeName;
    }
    set theme(value: string | undefined | null) {
      this.themeName = value || undefined;
      this.reflect('theme', this.themeName);
      this.look();
    }
    get selectionMode(): WarGridSelectionMode {
      if (this.mode === '') return 'single';
      return this.mode === 'single' || this.mode === 'multiple'
        ? this.mode
        : 'none';
    }
    set selectionMode(value: string | undefined | null) {
      this.mode = value ?? undefined;
      this.reflect('selection-mode', this.mode);
    }

    attributeChangedCallback(
      name: string,
      _old: string | null,
      value: string | null,
    ): void {
      if (this.reflecting) return;
      if (name === 'row-height') {
        const n = value === null || value === '' ? NaN : Number(value);
        this.height = Number.isFinite(n) && n > 0 ? n : undefined;
        this.look();
      } else if (name === 'theme') {
        this.themeName = value || undefined;
        this.look();
      } else if (name === 'selection-mode') {
        this.mode = value ?? undefined;
      }
    }

    connectedCallback(): void {
      // Lazy property pattern: values set before the element was upgraded win.
      for (const name of [
        'config',
        'rowData',
        'rowHeight',
        'theme',
        'selectionMode',
      ]) {
        if (Object.prototype.hasOwnProperty.call(this, name)) {
          const holder = this as unknown as Record<string, unknown>;
          const value = holder[name];
          delete holder[name];
          holder[name] = value;
        }
      }
      this.render();
    }

    disconnectedCallback(): void {
      this.teardown();
    }

    adoptedCallback(): void {
      this.teardown();
      if (this.isConnected) this.render();
    }

    private reflect(name: string, value: string | undefined): void {
      this.reflecting = true;
      try {
        if (value === undefined) this.removeAttribute(name);
        else if (this.getAttribute(name) !== value)
          this.setAttribute(name, value);
      } finally {
        this.reflecting = false;
      }
    }

    private look(): void {
      if (this.height === undefined)
        this.style.removeProperty('--war-grid-row-height');
      else this.style.setProperty('--war-grid-row-height', `${this.height}px`);
      if (this.wrapper) {
        if (this.themeName) this.wrapper.dataset.theme = this.themeName;
        else delete this.wrapper.dataset.theme;
      }
    }

    private teardown(): void {
      const mounted = this.mounted;
      this.mounted = undefined;
      try {
        mounted?.destroy();
      } finally {
        this.wrapper?.remove();
        this.wrapper = undefined;
      }
    }

    private build(): GridConfig<Row> {
      const base = this.cfg ?? {};
      const rowData = this.data ?? base.rowData ?? [];
      const columns =
        base.columns ??
        Object.keys(rowData[0] ?? {}).map((id) => ({ id, field: id }));
      return { ...base, columns, rowData };
    }

    private render(): void {
      if (!this.isConnected) return;
      try {
        const config = this.build();
        // updateConfig cannot add or drop row identity, so remount for it.
        // This happens when a framework assigns config after connection.
        if (this.mounted && this.identified !== Boolean(config.getRowId))
          this.teardown();
        if (this.mounted) {
          this.mounted.updateConfig({
            columns: config.columns,
            rowData: config.rowData,
          });
        } else {
          this.mount(config);
        }
        this.markSelection();
      } catch (error) {
        this.dispatchEvent(
          new CustomEvent('war-error', {
            detail: {
              message: error instanceof Error ? error.message : String(error),
            },
            bubbles: true,
            composed: true,
          }),
        );
      }
    }

    private mount(config: GridConfig<Row>): void {
      const doc = this.ownerDocument;
      const wrapper = doc.createElement('div');
      wrapper.className = 'root';
      const style = doc.createElement('style');
      style.textContent = css;
      this.shadow.replaceChildren(style, wrapper);
      this.wrapper = wrapper;
      const mounted = mountGrid<Row>(wrapper, config);
      mounted
        .getRoot()
        .setAttribute(
          'aria-label',
          this.getAttribute('aria-label') ?? 'Data grid',
        );
      wrapper.addEventListener('click', (event) => this.onClick(event));
      this.mounted = mounted;
      this.identified = Boolean(config.getRowId);
      this.look();
    }

    private rowElements(): Element[] {
      const root = this.mounted?.getRoot();
      return root ? Array.from(root.children).slice(1) : [];
    }

    private markSelection(): void {
      this.rowElements().forEach((row, index) => {
        if (this.selectionMode === 'none') row.removeAttribute('aria-selected');
        else
          row.setAttribute(
            'aria-selected',
            String(this.selected.includes(index)),
          );
      });
    }

    private onClick(event: Event): void {
      const target = event.target;
      if (!(target instanceof Element) || !this.mounted) return;
      const cell = target.closest('[role=gridcell]');
      const row = cell?.parentElement;
      if (!cell || !row) return;
      const rowIndex = this.rowElements().indexOf(row);
      if (rowIndex < 0) return;
      const columnIndex = Array.from(row.children).indexOf(cell);
      const columnId = this.build().columns[columnIndex]?.id ?? '';
      const detail: WarCellClickDetail = {
        rowIndex,
        columnId,
        value: cell.textContent ?? '',
      };
      this.dispatchEvent(
        new CustomEvent('war-cell-click', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
      const mode = this.selectionMode;
      if (mode === 'none') return;
      const has = this.selected.includes(rowIndex);
      this.selected =
        mode === 'single'
          ? [rowIndex]
          : has
            ? this.selected.filter((i) => i !== rowIndex)
            : [...this.selected, rowIndex].sort((a, b) => a - b);
      this.markSelection();
      const change: WarSelectionChangeDetail = {
        rowIndices: [...this.selected],
      };
      this.dispatchEvent(
        new CustomEvent('war-selection-change', {
          detail: change,
          bubbles: true,
          composed: true,
        }),
      );
    }
  }
  return WarGridElement;
}

/**
 * Registers the `<war-grid>` custom element. Registering twice is safe and
 * returns the tag name. Returns the tag without registering when no registry exists.
 */
export function defineWarGrid(options: DefineWarGridOptions = {}): string {
  const tag = options.tagName ?? 'war-grid';
  const registry = options.registry ?? globalThis.customElements;
  if (!registry) return tag;
  if (!registry.get(tag)) registry.define(tag, createClass());
  return tag;
}
