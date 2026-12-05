import type { GridApi } from '../create-grid.js';
import type { RenderFrame, RendererAdapter } from '../renderer.js';
import type { GridSort } from '../state.js';

/** Serialisable snapshot of the reference view; identical across adapters for identical props. */
export interface GridAdapterView {
  readonly instanceId: string;
  readonly label: string;
  readonly columns: readonly {
    readonly id: string;
    readonly header: string;
    readonly sort?: 'ascending' | 'descending';
  }[];
  readonly rows: readonly {
    readonly id: string;
    readonly cells: readonly string[];
    readonly selected: boolean;
  }[];
  /** Rows after filtering and grouping, before paging. */
  readonly rowCount: number;
  readonly sort: readonly GridSort[];
  readonly selection: readonly string[];
  readonly pageSize?: number;
  readonly pageIndex?: number;
}

export interface GridView {
  readonly renderer: RendererAdapter;
  /** Re-renders the last frame (for example after a label change). */
  refresh(): void;
  isRendered(): boolean;
  destroy(): void;
}

interface ViewOptions {
  readonly label: () => string;
  readonly selectionMode: () => 'none' | 'single' | 'multi';
  readonly onFrame: (frame: RenderFrame, view: GridAdapterView) => void;
}

const freeze = Object.freeze;

/**
 * Reference DOM view shared by every adapter, so the ARIA output never depends
 * on the framework. WAI-ARIA grid pattern: one tab stop (roving tabindex),
 * arrow keys, Home/End, Enter or Space on a header sorts, Space selects a row.
 */
export function createGridView<TRow extends object>(
  core: GridApi<TRow>,
  container: HTMLElement,
  options: ViewOptions,
): GridView {
  const doc = container.ownerDocument;
  const root = doc.createElement('div');
  root.setAttribute('role', 'grid');
  root.dataset.warGridView = '';
  let frame: RenderFrame | undefined;
  let current: GridAdapterView | undefined;
  let position = { row: 0, column: 0 };
  let destroyed = false;

  const snapshot = (next: RenderFrame): GridAdapterView => {
    const state = core.getState();
    const pipeline = state.query.pipeline;
    return freeze({
      instanceId: core.getInstanceId(),
      label: options.label(),
      columns: freeze(
        core
          .getColumns()
          .filter((column) => !column.hidden)
          .map((column) => {
            const aria = core.getAriaSort(column.id);
            return freeze({
              id: column.id,
              header: column.header ?? column.id,
              ...((aria === 'ascending' || aria === 'descending') && {
                sort: aria,
              }),
            });
          }),
      ),
      rows: freeze(
        next.rows.map((row) =>
          freeze({
            id: row.id,
            selected: row.selected,
            cells: freeze(
              row.cells
                .filter((_, index) => !state.columns[index]?.hidden)
                .map((value) => (value === null ? '' : String(value))),
            ),
          }),
        ),
      ),
      rowCount: core.getStageRows('flatten').length,
      sort: freeze([...state.query.sort]),
      selection: freeze([...state.selection.rowIds]),
      ...(pipeline.pageSize !== undefined && { pageSize: pipeline.pageSize }),
      ...(pipeline.pageIndex !== undefined && {
        pageIndex: pipeline.pageIndex,
      }),
    });
  };

  const cells = () =>
    Array.from(root.children).map((row) => Array.from(row.children));

  const paint = (view: GridAdapterView) => {
    const hadFocus = root.contains(doc.activeElement);
    const multi = options.selectionMode() === 'multi';
    root.setAttribute('aria-label', view.label);
    root.setAttribute('aria-rowcount', String(view.rowCount + 1));
    root.setAttribute('aria-colcount', String(view.columns.length));
    if (multi) root.setAttribute('aria-multiselectable', 'true');
    else root.removeAttribute('aria-multiselectable');
    const offset = (view.pageIndex ?? 0) * (view.pageSize ?? 0);
    const header = doc.createElement('div');
    header.setAttribute('role', 'row');
    header.setAttribute('aria-rowindex', '1');
    header.style.display = 'flex';
    view.columns.forEach((column, index) => {
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'columnheader');
      cell.setAttribute('aria-colindex', String(index + 1));
      if (column.sort) cell.setAttribute('aria-sort', column.sort);
      cell.textContent = column.header;
      cell.style.flex = '1';
      cell.style.fontWeight = '600';
      header.append(cell);
    });
    const rows = view.rows.map((row, r) => {
      const line = doc.createElement('div');
      line.setAttribute('role', 'row');
      line.setAttribute('aria-rowindex', String(offset + r + 2));
      if (options.selectionMode() !== 'none')
        line.setAttribute('aria-selected', String(row.selected));
      line.dataset.rowId = row.id;
      line.style.display = 'flex';
      row.cells.forEach((text, c) => {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-colindex', String(c + 1));
        cell.textContent = text;
        cell.style.flex = '1';
        line.append(cell);
      });
      return line;
    });
    root.replaceChildren(header, ...rows);
    position = {
      row: Math.min(position.row, rows.length),
      column: Math.min(position.column, Math.max(0, view.columns.length - 1)),
    };
    roving(hadFocus);
  };

  const roving = (focus: boolean) => {
    cells().forEach((row, r) =>
      row.forEach((cell, c) => {
        (cell as HTMLElement).tabIndex =
          r === position.row && c === position.column ? 0 : -1;
      }),
    );
    if (focus)
      (
        cells()[position.row]?.[position.column] as HTMLElement | undefined
      )?.focus();
  };

  const activate = (row: number, column: number) => {
    if (row === 0) {
      const id = current?.columns[column]?.id;
      if (id !== undefined && core.isSortable(id)) core.toggleSort(id);
      return;
    }
    const mode = options.selectionMode();
    const target = current?.rows[row - 1];
    if (!target || mode === 'none') return;
    const selected = core.getState().selection.rowIds;
    const has = selected.includes(target.id);
    core.setSelection(
      mode === 'single'
        ? has
          ? []
          : [target.id]
        : has
          ? selected.filter((id) => id !== target.id)
          : [...selected, target.id],
    );
  };

  const locate = (target: EventTarget | null) => {
    const cell = (target as Element | null)?.closest?.(
      '[role=gridcell],[role=columnheader]',
    );
    if (!cell || !root.contains(cell)) return undefined;
    const row = cell.parentElement;
    return {
      row: Array.from(root.children).indexOf(row as Element),
      column: Array.from(row?.children ?? []).indexOf(cell),
    };
  };

  root.addEventListener('click', (event) => {
    const at = locate(event.target);
    if (!at || at.row < 0) return;
    position = at;
    roving(true);
    activate(at.row, at.column);
  });
  root.addEventListener('keydown', (event) => {
    const rows = cells();
    const last = rows.length - 1;
    const width = rows[0]?.length ?? 0;
    let { row, column } = position;
    switch (event.key) {
      case 'ArrowDown':
        row = Math.min(last, row + 1);
        break;
      case 'ArrowUp':
        row = Math.max(0, row - 1);
        break;
      case 'ArrowRight':
        column = Math.min(width - 1, column + 1);
        break;
      case 'ArrowLeft':
        column = Math.max(0, column - 1);
        break;
      case 'Home':
        column = 0;
        if (event.ctrlKey) row = 0;
        break;
      case 'End':
        column = width - 1;
        if (event.ctrlKey) row = last;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        activate(row, column);
        return;
      default:
        return;
    }
    event.preventDefault();
    position = { row, column };
    roving(true);
  });
  container.append(root);

  const renderer: RendererAdapter = {
    role: 'grid',
    render(next) {
      if (destroyed) return;
      frame = next;
      current = snapshot(next);
      paint(current);
      options.onFrame(next, current);
    },
  };

  return {
    renderer,
    refresh() {
      if (frame) renderer.render(frame, new AbortController().signal);
    },
    isRendered: () => frame !== undefined,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      try {
        if (!core.isDisposed()) core.detachRenderer(renderer);
      } finally {
        root.remove();
      }
    },
  };
}
