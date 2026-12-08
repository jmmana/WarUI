/**
 * Tree data and master-detail for `<war-grid>`: builds the headless
 * `createTreeGrid` kit (and `createDetailPanels`) from the element's rows and
 * columns, shows the tree rows in a grid and draws them as a treegrid.
 */
import { createGrid, type ColumnDef, type GridApi } from './create-grid.js';
import {
  createDetailPanels,
  type DetailPanelsOptions,
} from './detail-panels.js';
import {
  createTreeGrid,
  type TreeColumnSpec,
  type TreeGrid,
  type TreeGridOptions,
  type TreeViewRow,
} from './tree-grid.js';
import { formatCellText } from './local-data.js';
import type { CellSpan } from './column-spans.js';
import type { GridViewOptions } from './view/grid-view.js';

type Row = Record<string, unknown>;

/** A line of the tree grid: a tree row (or its loading, error and load-more rows) or a detail panel. */
export type WarGridTreeLine<TRow extends object = Row> =
  TreeViewRow<TRow> | { readonly kind: 'detail'; readonly id: string };

/** The headless tree kit behind `<war-grid tree-data>`. */
export type WarGridTree<TRow extends object = Row> = TreeGrid<TRow>;

/** Texts of the tree rows; replace them to translate. */
export interface WarGridTreeTexts {
  readonly expand: (label: string) => string;
  readonly collapse: (label: string) => string;
  readonly openDetail: (label: string) => string;
  readonly select: (label: string) => string;
  readonly loading: string;
  readonly loadError: string;
  readonly retry: string;
  readonly loadMore: string;
}

export const defaultTreeTexts: WarGridTreeTexts = {
  expand: (label) => `Expand ${label}`,
  collapse: (label) => `Collapse ${label}`,
  openDetail: (label) => `Details of ${label}`,
  select: (label) => `Select ${label}`,
  loading: 'Loading…',
  loadError: 'Could not load.',
  retry: 'Retry',
  loadMore: 'Load more',
};

/**
 * Tree data of `<war-grid>`. Everything `createTreeGrid` takes (parent ids or
 * paths, expansion, lazy children, filtering, selection, aggregates,
 * persistence) except the rows, which come from `rowData`. With neither
 * `getParentId` nor `getDataPath`, every row is a root.
 */
export interface WarGridTreeOptions<TRow extends object = Row> extends Partial<
  Omit<TreeGridOptions<TRow>, 'rows'>
> {
  /** Adds a tri-state checkbox to tree rows. */
  readonly checkboxes?: boolean;
  /** Texts of the toggles, loading rows and checkboxes. */
  readonly texts?: Partial<WarGridTreeTexts>;
}

/**
 * Master-detail of `<war-grid>`: a panel under a row, filled by `render`.
 * Takes everything `createDetailPanels` takes except the callbacks the element owns.
 */
export type WarGridDetailOptions<TData = unknown> = Omit<
  DetailPanelsOptions<TData>,
  'onChange' | 'returnFocus' | 'document'
>;

/** The detail panels behind `<war-grid detail>`: open, close, focus, heights. */
export type WarGridDetailPanels = ReturnType<
  typeof createDetailPanels<unknown>
>;

/** Detail of the `war-tree-expand-change` event. */
export interface WarGridTreeExpandChangeDetail {
  readonly rowId: string;
  readonly expanded: boolean;
  readonly level: number;
  readonly source: 'user' | 'api' | 'filter' | 'data' | 'load';
}

export interface TreeBinding<TRow extends object> {
  readonly kit: TreeGrid<TRow>;
  readonly details: WarGridDetailPanels | undefined;
  readonly grid: GridApi<WarGridTreeLine<TRow>>;
  readonly lines: () => readonly WarGridTreeLine<TRow>[];
  /** Redraws after the kit or the open panels changed. */
  refresh(): void;
  /** Called once the view exists, to move focus and to react to changes. */
  bind(focusRow: (rowId: string, columnId: string) => void): void;
}

interface TreeInput<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly columns: readonly ColumnDef<TRow>[];
  readonly getRowId?: ((row: TRow, position: number) => unknown) | undefined;
  readonly tree: WarGridTreeOptions<TRow> | undefined;
  readonly detail: WarGridDetailOptions | undefined;
  readonly doc: Document;
}

const plain = (value: unknown): string => formatCellText(value);

const aggregateNames = new Set(['sum', 'avg', 'min', 'max', 'count']);

export function createTreeBinding<TRow extends object>(
  input: TreeInput<TRow>,
): TreeBinding<TRow> {
  const { checkboxes: _c, texts: _t, columns: own, ...rest } = input.tree ?? {};
  void _c;
  void _t;
  const idOf = input.getRowId;
  let focusRow: (rowId: string, columnId: string) => void = () => undefined;
  const first = input.columns[0]?.id ?? 'id';
  const specs: TreeColumnSpec<TRow>[] =
    (own as TreeColumnSpec<TRow>[] | undefined) ??
    input.columns.map((column) => {
      const aggregate = (column as { aggregate?: unknown }).aggregate;
      return {
        id: column.id,
        ...(column.header !== undefined && { header: column.header }),
        ...(typeof aggregate === 'string' &&
          aggregateNames.has(aggregate) && {
            aggFunc: aggregate as 'sum',
          }),
      };
    });
  const getValue = (row: TRow, columnId: string): unknown => {
    const column = input.columns.find((item) => item.id === columnId);
    if (column?.valueGetter) return column.valueGetter(row);
    const field = typeof column?.field === 'string' ? column.field : columnId;
    return (row as Record<string, unknown>)[field];
  };
  const kit = createTreeGrid<TRow>({
    defaultExpandedLevel: 2,
    getValue,
    ...(idOf && {
      getRowId: (row: TRow) => String(idOf(row, input.rows.indexOf(row))),
    }),
    ...rest,
    rows: input.rows,
    columns: specs,
  });

  const holder: { binding?: TreeBinding<TRow> } = {};
  const details = input.detail
    ? createDetailPanels<unknown>({
        ...input.detail,
        document: input.doc,
        returnFocus: (id) => focusRow(id, first),
        onChange: () => holder.binding?.refresh(),
      })
    : undefined;
  const lines = (): WarGridTreeLine<TRow>[] =>
    kit
      .getRows()
      .flatMap((row): WarGridTreeLine<TRow>[] =>
        details?.isOpen(row.id)
          ? [row, { kind: 'detail', id: `detail:${row.id}` }]
          : [row],
      );
  let current = lines();
  const texts = () => ({ ...defaultTreeTexts, ...input.tree?.texts });
  const text = (line: WarGridTreeLine<TRow>, columnId: string): string => {
    if (line.kind === 'detail') return '';
    if (columnId === first) {
      if (line.kind === 'loading') return texts().loading;
      if (line.kind === 'error') return texts().loadError;
      if (line.kind === 'loadMore') return texts().loadMore;
      const own =
        line.data === undefined ? undefined : getValue(line.data, first);
      return own === undefined || own === null
        ? kit.getLabel(line.id)
        : plain(own);
    }
    if (line.kind !== 'row') return '';
    const raw =
      kit.getAggregates(line.id)[columnId] ??
      (line.data === undefined ? undefined : getValue(line.data, columnId));
    return raw === undefined || raw === null ? '' : plain(raw);
  };
  const grid = createGrid<WarGridTreeLine<TRow>>({
    batching: 'sync',
    rows: current,
    columns: input.columns.map((column) => ({
      id: column.id,
      ...(column.header !== undefined && { header: column.header }),
      ...(column.width !== undefined && { width: column.width }),
      sortable: true,
      valueGetter: (line: WarGridTreeLine<TRow>) => text(line, column.id),
    })),
    getRowId: (line) => line.id,
    manualSorting: true,
  });
  grid.subscribe(
    (state) => state.query.sort,
    () => kit.setSort(grid.getSortModel()),
  );
  let bound = false;
  const binding: TreeBinding<TRow> = {
    kit,
    details,
    grid,
    lines: () => current,
    refresh() {
      current = lines();
      if (!grid.isDisposed()) grid.setRows([...current]);
    },
    bind(focus) {
      focusRow = focus;
      if (bound) return;
      bound = true;
      kit.on('changed', () => binding.refresh());
    },
  };
  holder.binding = binding;
  return binding;
}

type Hooks<TRow extends object> = Partial<
  GridViewOptions<WarGridTreeLine<TRow>>
>;

const button = (
  doc: Document,
  label: string,
  name: string,
  run: () => void,
): HTMLButtonElement => {
  const b = doc.createElement('button');
  b.type = 'button';
  b.tabIndex = -1;
  b.className = 'wg-toggle';
  b.textContent = label;
  b.setAttribute('aria-label', name);
  b.addEventListener('click', (event) => {
    event.stopPropagation();
    run();
  });
  return b;
};

/** Renderer hooks that draw tree rows and detail panels over the application's hooks. */
export function treeHooks<TRow extends object>(
  doc: Document,
  binding: TreeBinding<TRow>,
  options: WarGridTreeOptions<TRow> | undefined,
  columns: readonly ColumnDef<TRow>[],
  hooks: Hooks<TRow>,
  isTree: boolean,
): Hooks<TRow> {
  const { kit, details } = binding;
  const texts = { ...defaultTreeTexts, ...options?.texts };
  const first = columns[0]?.id ?? 'id';
  const highlight = (host: HTMLElement, value: string) => {
    const query = kit.getFilterText();
    const at = query ? value.toLowerCase().indexOf(query) : -1;
    if (at < 0) return void host.append(value);
    const mark = doc.createElement('mark');
    mark.textContent = value.slice(at, at + query.length);
    host.append(value.slice(0, at), mark, value.slice(at + query.length));
  };
  return {
    ...hooks,
    ...(isTree && { gridRole: 'treegrid' as const }),
    ...(details && {
      rowHeight: (line: WarGridTreeLine<TRow>, index: number) =>
        line.kind === 'detail'
          ? details.getHeight(line.id.slice(7))
          : (hooks.rowHeight?.(line, index) ?? 34),
      cellSpan: (rowIndex: number, colIndex: number): CellSpan => {
        if (binding.lines()[rowIndex]?.kind !== 'detail')
          return { colSpan: 1, rowSpan: 1 };
        return colIndex === 0
          ? { colSpan: columns.length, rowSpan: 1 }
          : { colSpan: 1, rowSpan: 1, anchor: { row: rowIndex, col: 0 } };
      },
    }),
    rowClass: (line) =>
      line.kind === 'detail'
        ? 'wg-detail'
        : line.context
          ? 'wg-context'
          : hooks.rowClass?.(line),
    rowAttributes: (line) =>
      line.kind === 'detail' || !isTree
        ? line.kind === 'detail'
          ? {
              'aria-level': undefined,
              'aria-expanded': undefined,
              'aria-setsize': undefined,
              'aria-posinset': undefined,
            }
          : {}
        : {
            'aria-level': line.level,
            'aria-setsize': line.setsize,
            'aria-posinset': line.posinset,
            'aria-expanded': line.expandable
              ? String(line.expanded)
              : undefined,
          },
    renderCell(host, line, columnId, value) {
      if (line.kind === 'detail') {
        if (columnId !== first || !details) return true;
        host.style.cssText = 'width:100%;height:100%;display:block';
        host.append(details.element(line.id.slice(7)));
        return true;
      }
      if (hooks.renderCell?.(host, line, columnId, value) === true) return true;
      if (columnId !== first) return false;
      const wrap = doc.createElement('span');
      if (isTree) wrap.style.paddingInlineStart = `${(line.level - 1) * 18}px`;
      if (line.kind === 'loadMore' || line.kind === 'error') {
        const parent = line.parentId!;
        const label = line.kind === 'error' ? texts.retry : texts.loadMore;
        wrap.append(button(doc, label, label, () => void kit.load(parent)));
        if (line.kind === 'error') wrap.prepend(`${texts.loadError} `);
        host.append(wrap);
        return true;
      }
      if (line.expandable)
        wrap.append(
          button(
            doc,
            line.expanded ? '▾' : '▸',
            (line.expanded ? texts.collapse : texts.expand)(String(value)),
            () => kit.toggleRow(line.id, 'user'),
          ),
          ' ',
        );
      if (details && line.kind === 'row')
        wrap.append(
          button(
            doc,
            details.isOpen(line.id) ? '⊖' : '⊕',
            texts.openDetail(String(value)),
            () => details.toggle(line.id),
          ),
          ' ',
        );
      if (options?.checkboxes && line.kind === 'row') {
        const box = doc.createElement('input');
        box.type = 'checkbox';
        box.tabIndex = -1;
        const state = kit.getSelectionState(line.id);
        box.checked = state === 'all';
        box.indeterminate = state === 'some';
        box.setAttribute('aria-label', texts.select(String(value)));
        box.addEventListener('click', (event) => {
          event.stopPropagation();
          kit.toggleSelection(line.id);
        });
        wrap.append(box, ' ');
      }
      highlight(wrap, String(value));
      host.append(wrap);
      return true;
    },
  };
}

/** Treegrid keys on the first column; Enter reaches a detail panel or Load more. */
export function attachTreeKeys<TRow extends object>(
  gridElement: HTMLElement,
  binding: TreeBinding<TRow>,
  firstColumn: string,
  view: {
    getActiveCell():
      { rowId?: string | undefined; columnId: string } | undefined;
    focusRow(rowId: string, columnId?: string): boolean;
  },
): () => void {
  const { kit, details } = binding;
  const onKey = (event: KeyboardEvent) => {
    const active = view.getActiveCell();
    const line = binding.lines().find((l) => l.id === active?.rowId);
    if (!active || !line || line.kind === 'detail') return;
    if ((event.target as Element).closest('[role=region]')) return;
    const stop = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (event.key === 'Enter') {
      if (line.kind !== 'row') {
        stop();
        void kit.load(line.parentId!);
      } else if (details) {
        stop();
        if (details.isOpen(line.id)) details.focus(line.id);
        else details.expand(line.id);
      }
      return;
    }
    if (event.key === 'Escape' && details?.isOpen(line.id)) {
      stop();
      details.collapse(line.id);
      return;
    }
    if (active.columnId !== firstColumn || line.kind !== 'row') return;
    const next = kit.handleKey(line.id, event.key);
    if (next === undefined) return;
    stop();
    view.focusRow(next, firstColumn);
  };
  gridElement.addEventListener('keydown', onKey, true);
  return () => gridElement.removeEventListener('keydown', onKey, true);
}
