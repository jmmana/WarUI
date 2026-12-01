import { GridConfigError, type GridApi } from './create-grid.js';
import { createGridFromConfig, type GridConfig } from './config.js';
import { formatCellText } from './local-data.js';

const containers = new WeakMap<HTMLElement, unknown>();
let active = 0;

/** Number of mounted grids that have not been destroyed. */
export function getActiveGridCount(): number {
  return active;
}

/** Thrown by every method of a mounted grid after `destroy()`. */
export class GridDestroyedError extends Error {
  override name = 'GridDestroyedError';
  readonly code = 'GRID_DESTROYED' as const;

  constructor() {
    super('GRID_DESTROYED: This mounted grid has been destroyed.');
  }
}

/** Thrown when a container already hosts a mounted grid. */
export class GridContainerInUseError extends Error {
  override name = 'GridContainerInUseError';
  readonly code = 'GRID_CONTAINER_IN_USE' as const;

  constructor() {
    super('GRID_CONTAINER_IN_USE: The container already hosts a grid.');
  }
}

export interface MountedGrid<TRow extends object> {
  /** The headless grid currently behind the mounted DOM. */
  getGrid(): GridApi<TRow>;
  /** The element with role="grid" that the mount added to the container. */
  getRoot(): HTMLElement;
  /** Merges columns, rowData or defaultColDef into the config and re-renders. */
  updateConfig(
    patch: Partial<
      Pick<GridConfig<TRow>, 'columns' | 'rowData' | 'defaultColDef'>
    >,
  ): void;
  /** Removes DOM nodes and listeners. A second call does nothing. */
  destroy(): void;
  /** Never throws. */
  isDestroyed(): boolean;
}

/** Mounts a basic grid into a container synchronously. */
export function mountGrid<TRow extends object>(
  container: HTMLElement,
  config: GridConfig<TRow>,
): MountedGrid<TRow> {
  if (!container || typeof container.appendChild !== 'function')
    throw new GridConfigError('container', 'expected an element');
  if (containers.has(container)) throw new GridContainerInUseError();
  let current = config;
  let grid = createGridFromConfig(current);
  let destroyed = false;
  const doc = container.ownerDocument;
  const root = doc.createElement('div');
  root.setAttribute('role', 'grid');

  const render = () => {
    const rows = grid.getVisibleRows();
    const columns = current.columns;
    root.setAttribute('aria-rowcount', String(rows.length + 1));
    root.setAttribute('aria-colcount', String(columns.length));
    const head = doc.createElement('div');
    head.setAttribute('role', 'row');
    for (const column of columns) {
      const cell = doc.createElement('span');
      cell.setAttribute('role', 'columnheader');
      cell.textContent = column.headerName ?? column.id;
      head.append(cell, ' ');
    }
    root.replaceChildren(
      head,
      ...rows.map((row) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        for (const column of columns) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = formatCellText(grid.getCellValue(row, column.id));
          line.append(cell, ' ');
        }
        return line;
      }),
    );
  };
  const onResize = () => render();
  render();
  container.append(root);
  window.addEventListener('resize', onResize);
  containers.set(container, root);
  active++;

  const alive = () => {
    if (destroyed) throw new GridDestroyedError();
  };
  return {
    getGrid() {
      alive();
      return grid;
    },
    getRoot() {
      alive();
      return root;
    },
    updateConfig(patch) {
      alive();
      const next = { ...current, ...patch };
      const replacement = createGridFromConfig(next);
      grid.dispose();
      grid = replacement;
      current = next;
      render();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      window.removeEventListener('resize', onResize);
      try {
        grid.dispose();
      } finally {
        root.remove();
        containers.delete(container);
        active--;
      }
    },
    isDestroyed: () => destroyed,
  };
}
