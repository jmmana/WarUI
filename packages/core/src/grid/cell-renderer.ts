import {
  GridConfigError,
  type ColumnDef,
  type GridApi,
} from './create-grid.js';
import { formatCellText } from './local-data.js';

/** Props passed to a cell renderer. The contract is identical for every framework adapter. */
export interface CellRendererProps<TRow extends object, TParams = unknown> {
  readonly value: unknown;
  /** Display text of the value. */
  readonly formattedValue: string;
  readonly row: TRow;
  readonly column: ColumnDef<TRow>;
  readonly rowIndex: number;
  readonly api: GridApi<TRow>;
  readonly params: TParams;
}

export interface CellRendererInstance<TRow extends object, TParams = unknown> {
  /** Reuses the instance for new props. Return false to request a remount. */
  refresh?(props: CellRendererProps<TRow, TParams>): boolean | void;
  /** Releases listeners and resources. */
  destroy?(): void;
}

export type CellRenderer<TRow extends object, TParams = unknown> = (
  props: CellRendererProps<TRow, TParams>,
  container: HTMLElement,
) => CellRendererInstance<TRow, TParams> | void;

export interface CellRendererColumn<TRow extends object> {
  readonly id: string;
  readonly cellRenderer?: CellRenderer<TRow, never>;
  readonly cellRendererParams?: unknown;
}

export interface CellRenderersOptions<TRow extends object> {
  readonly columns: readonly CellRendererColumn<TRow>[];
  /** Receives an error thrown by a renderer. Defaults to console.error. */
  readonly onError?: (event: {
    readonly columnId: string;
    readonly error: unknown;
  }) => void;
}

export interface CellHandle<TRow extends object> {
  /** Reuses the mounted renderer for new data, or remounts when it has no refresh hook. */
  refresh(row: TRow, rowIndex?: number): void;
  /** Destroys the renderer and clears the container. Safe to call twice. */
  unmount(): void;
}

export interface CellRenderers<TRow extends object> {
  mount(
    container: HTMLElement,
    row: TRow,
    columnId: string,
    rowIndex?: number,
  ): CellHandle<TRow>;
  /** Renderer invocations and refresh calls so far. */
  getRenderCount(): number;
  /** Number of mounted cells. */
  getMountedCount(): number;
}

/** Mounts framework-neutral cell renderers with error containment and refresh reuse. */
export function createCellRenderers<TRow extends object>(
  api: GridApi<TRow>,
  options: CellRenderersOptions<TRow>,
): CellRenderers<TRow> {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(options?.columns))
    throw new GridConfigError('columns', 'expected an array');
  const known = new Map(api.getColumns().map((c) => [c.id, c]));
  const defs = new Map<string, CellRendererColumn<TRow>>();
  options.columns.forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    if (
      def.cellRenderer !== undefined &&
      typeof def.cellRenderer !== 'function'
    )
      throw new GridConfigError(
        `columns[${i}].cellRenderer`,
        'expected a function',
      );
    defs.set(def.id, def);
  });
  let renders = 0;
  const live = new Set<() => void>();

  const controller: CellRenderers<TRow> = {
    mount(container, row, columnId, rowIndex = 0) {
      const column = known.get(columnId);
      if (!column)
        throw new GridConfigError('columnId', `unknown column "${columnId}"`);
      const def = defs.get(columnId);
      let instance: CellRendererInstance<TRow, never> | undefined;
      let open = true;
      const build = (data: TRow, index: number) => {
        const value = api.getCellValue(data, columnId);
        return {
          value,
          formattedValue: formatCellText(value),
          row: data,
          column,
          rowIndex: index,
          api,
          params: def?.cellRendererParams,
        } as CellRendererProps<TRow, never>;
      };
      const destroy = () => {
        const old = instance;
        instance = undefined;
        try {
          old?.destroy?.();
        } catch (error) {
          report(error);
        }
      };
      const report = (error: unknown) => {
        try {
          if (options.onError) options.onError({ columnId, error });
          else console.error(`cellRenderer "${columnId}" failed:`, error);
        } catch (e) {
          console.error(e);
        }
      };
      const fallback = (props: CellRendererProps<TRow, never>) => {
        container.replaceChildren();
        container.textContent = props.formattedValue;
        container.dataset.error = 'true';
      };
      const render = (props: CellRendererProps<TRow, never>) => {
        container.replaceChildren();
        delete container.dataset.error;
        if (!def?.cellRenderer) {
          container.textContent = props.formattedValue;
          return;
        }
        renders++;
        try {
          instance = def.cellRenderer(props, container) ?? undefined;
        } catch (error) {
          report(error);
          fallback(props);
        }
      };
      const unmount = () => {
        if (!open) return;
        open = false;
        live.delete(unmount);
        destroy();
        container.replaceChildren();
        delete container.dataset.error;
      };
      live.add(unmount);
      render(build(row, rowIndex));
      return {
        refresh(next, index = rowIndex) {
          if (!open) return;
          const props = build(next, index);
          if (instance?.refresh) {
            renders++;
            try {
              if (instance.refresh(props) !== false) return;
            } catch (error) {
              report(error);
              destroy();
              fallback(props);
              return;
            }
          }
          destroy();
          render(props);
        },
        unmount,
      };
    },
    getRenderCount: () => renders,
    getMountedCount: () => live.size,
  };
  api.onDispose(() => {
    for (const unmount of [...live]) unmount();
  });
  return controller;
}
