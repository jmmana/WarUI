import type { ColumnDef } from '../create-grid.js';
import type { GridSort } from '../state.js';
import {
  createGridAdapter,
  type GridAdapter,
  type GridAdapterProps,
} from './adapter.js';

type Row = Record<string, unknown>;

/** The Web Component adapter: properties map to adapter props, nothing else. */
export interface WarGridViewElement extends HTMLElement {
  rows: readonly Row[];
  columns: readonly ColumnDef<Row>[];
  sort: readonly GridSort[] | undefined;
  pageSize: number | undefined;
  pageIndex: number | undefined;
  selectionMode: 'none' | 'single' | 'multi' | undefined;
  selection: readonly string[] | undefined;
  label: string | undefined;
  getRowId: ((row: Row, index: number) => string | number) | undefined;
  readonly adapter: GridAdapter<Row>;
}

const PROPS = [
  'rows',
  'columns',
  'sort',
  'pageSize',
  'pageIndex',
  'selectionMode',
  'selection',
  'label',
  'getRowId',
] as const;

function createClass(): CustomElementConstructor {
  class Element extends HTMLElement {
    static observedAttributes = [
      'label',
      'page-size',
      'page-index',
      'selection-mode',
    ];
    #props: GridAdapterProps<Row> = { rows: [], columns: [] };
    #adapter: GridAdapter<Row> | undefined;

    get adapter(): GridAdapter<Row> {
      if (!this.#adapter || this.#adapter.isDisposed()) {
        this.#adapter = createGridAdapter(this.#props);
        this.#adapter.subscribe((view) =>
          this.dispatchEvent(
            new CustomEvent('war-grid-view-change', { detail: view }),
          ),
        );
      }
      return this.#adapter;
    }

    get rows() {
      return this.#props.rows;
    }
    set rows(value: readonly Row[]) {
      this.#set('rows', value ?? []);
    }
    get columns() {
      return this.#props.columns;
    }
    set columns(value: readonly ColumnDef<Row>[]) {
      this.#set('columns', value ?? []);
    }
    get sort() {
      return this.#props.sort;
    }
    set sort(value: readonly GridSort[] | undefined) {
      this.#set('sort', value);
    }
    get pageSize() {
      return this.#props.pageSize;
    }
    set pageSize(value: number | undefined) {
      this.#set('pageSize', value);
    }
    get pageIndex() {
      return this.#props.pageIndex;
    }
    set pageIndex(value: number | undefined) {
      this.#set('pageIndex', value);
    }
    get selectionMode() {
      return this.#props.selectionMode;
    }
    set selectionMode(value: 'none' | 'single' | 'multi' | undefined) {
      this.#set('selectionMode', value);
    }
    get selection() {
      return this.#props.selection;
    }
    set selection(value: readonly string[] | undefined) {
      this.#set('selection', value);
    }
    get label() {
      return this.#props.label;
    }
    set label(value: string | undefined) {
      this.#set('label', value);
    }
    get getRowId() {
      return this.#props.getRowId;
    }
    set getRowId(
      value: ((row: Row, index: number) => string | number) | undefined,
    ) {
      this.#set('getRowId', value);
    }

    #set(key: (typeof PROPS)[number], value: unknown) {
      const next: Record<string, unknown> = { ...this.#props };
      if (value === undefined || value === null) delete next[key];
      else next[key] = value;
      this.#props = next as unknown as GridAdapterProps<Row>;
      this.#adapter?.update(this.#props);
    }

    attributeChangedCallback(
      name: string,
      _old: string | null,
      value: string | null,
    ) {
      const number = value === null || value === '' ? undefined : Number(value);
      if (name === 'label') this.#set('label', value ?? undefined);
      else if (name === 'page-size') this.#set('pageSize', number);
      else if (name === 'page-index') this.#set('pageIndex', number);
      else this.#set('selectionMode', value ?? undefined);
    }

    connectedCallback() {
      // Properties set before the element was upgraded win over defaults.
      for (const key of PROPS) {
        if (Object.prototype.hasOwnProperty.call(this, key)) {
          const holder = this as unknown as Record<string, unknown>;
          const value = holder[key];
          delete holder[key];
          holder[key] = value;
        }
      }
      // Re-attaching to the same element after a move keeps the same core.
      void this.adapter.attach(this);
    }

    disconnectedCallback() {
      // Deferred: a move within the DOM reconnects before the disposal runs.
      this.#adapter?.detach();
    }
  }
  return Element;
}

/**
 * Registers `<war-grid-view>`, the Web Component adapter of GRID-A01-F27.
 * Registering twice is safe. Returns the tag without registering when no
 * registry exists (SSR).
 */
export function defineWarGridView(
  options: {
    readonly tagName?: string;
    readonly registry?: CustomElementRegistry;
  } = {},
): string {
  const tag = options.tagName ?? 'war-grid-view';
  const registry = options.registry ?? globalThis.customElements;
  if (!registry) return tag;
  if (!registry.get(tag)) registry.define(tag, createClass());
  return tag;
}
