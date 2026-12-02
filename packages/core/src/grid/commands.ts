import type { GridApi } from './create-grid.js';

/** Operations of the structured command catalogue. */
export const commandOps = [
  'sort',
  'filter',
  'group',
  'hideColumn',
  'selectRows',
] as const;
export type CommandOp = (typeof commandOps)[number];

/**
 * A plain JSON command. `op` selects the operation, the remaining members are
 * its arguments. `id` and `meta` are echoed for correlation and ignored.
 */
export interface StructuredCommand {
  readonly op: string;
  readonly id?: string;
  readonly meta?: Readonly<Record<string, unknown>>;
  readonly [argument: string]: unknown;
}

export type CommandStatus = 'ok' | 'rejected' | 'failed';

export interface CommandResult {
  readonly status: CommandStatus;
  readonly op: string;
  readonly id?: string;
  /** True when nothing was applied and `affected` is predicted. */
  readonly dryRun: boolean;
  /** Counts: rows, groups, visibleColumns or missing, depending on the op. */
  readonly affected: Readonly<Record<string, number>>;
  /** Reason for a rejected or failed command. */
  readonly message?: string;
  readonly durationMs: number;
}

export interface CommandCheck {
  readonly ok: boolean;
  readonly reason?: string;
}

export interface ExecuteOptions {
  /** Predict the result without changing the grid. Defaults to false. */
  readonly dryRun?: boolean;
}

export interface GridCommandsOptions {
  /** Fires once per successful, applied command. Not fired for dry runs. */
  readonly onCommandExecuted?: (result: CommandResult) => void;
  /** Fires for rejected and failed commands. */
  readonly onCommandFailed?: (result: CommandResult) => void;
}

export interface GridCommands {
  /** Runs a command synchronously. Calls are applied in call order. */
  execute(command: StructuredCommand, options?: ExecuteOptions): CommandResult;
  /** Validates a command without touching any state. */
  canExecute(command: StructuredCommand): CommandCheck;
  /** Ids of columns hidden by `hideColumn` commands or the column definition. */
  getHiddenColumns(): readonly string[];
}

interface Plan {
  readonly predicted: Record<string, number>;
  apply(): void;
  actual(): Record<string, number>;
}
type Planned = { readonly plan: Plan } | { readonly reason: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const now = (): number =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();

/** Dispatches plain JSON commands to a grid. No AI is involved. */
export function createGridCommands<TRow extends object>(
  api: GridApi<TRow>,
  options: GridCommandsOptions = {},
): GridCommands {
  const hidden = new Set<string>(
    api
      .getColumns()
      .filter((c) => c.hidden)
      .map((c) => c.id),
  );
  const column = (value: unknown): string | undefined =>
    typeof value === 'string' && api.getColumns().some((c) => c.id === value)
      ? value
      : undefined;
  const notify = (
    fn: ((r: CommandResult) => void) | undefined,
    r: CommandResult,
  ) => {
    try {
      fn?.(r);
    } catch (error) {
      console.error(error);
    }
  };

  function plan(command: unknown): Planned {
    if (!isRecord(command) || typeof command.op !== 'string')
      return { reason: 'expected an object with a string "op"' };
    if (!(commandOps as readonly string[]).includes(command.op))
      return { reason: `unknown op "${command.op}"` };
    if (api.getDataState().loading)
      return { reason: 'data is loading, try again when it has loaded' };
    switch (command.op) {
      case 'sort': {
        const id = column(command.column);
        if (id === undefined) return { reason: 'unknown column' };
        const direction = command.direction ?? 'asc';
        if (direction !== 'asc' && direction !== 'desc')
          return { reason: 'direction must be "asc" or "desc"' };
        return {
          plan: {
            predicted: { rows: api.getRowCount() },
            apply: () => api.setSort([{ columnId: id, direction }]),
            actual: () => ({ rows: api.getRowCount() }),
          },
        };
      }
      case 'filter': {
        const id = column(command.column);
        if (id === undefined) return { reason: 'unknown column' };
        const text = command.text;
        if (typeof text !== 'string')
          return { reason: 'text must be a string' };
        const query = text.toLowerCase();
        const count = api.getState().rows.filter((row) => {
          if (!query) return true;
          const v = api.getCellValue(row, id);
          return (
            (typeof v === 'string' || typeof v === 'number') &&
            String(v).toLowerCase().includes(query)
          );
        }).length;
        return {
          plan: {
            predicted: { rows: count },
            apply: () => {
              const rest: Record<string, unknown> = {
                ...api.getState().query.pipeline,
              };
              delete rest.filter;
              delete rest.filterText;
              api.setPipeline(
                text ? { ...rest, filterText: { columnId: id, text } } : rest,
              );
            },
            actual: () => ({ rows: api.getRowCount() }),
          },
        };
      }
      case 'group': {
        const raw: unknown =
          typeof command.column === 'string'
            ? [command.column]
            : command.columns;
        if (!Array.isArray(raw)) return { reason: 'columns must be an array' };
        const ids: string[] = [];
        for (const item of raw as unknown[]) {
          const id = column(item);
          const def = api.getColumns().find((c) => c.id === id);
          if (id === undefined || def?.groupable === false)
            return { reason: 'unknown or non-groupable column' };
          if (!ids.includes(id)) ids.push(id);
        }
        const first = ids[0];
        const groups =
          first === undefined
            ? 0
            : new Set(
                api.getRowModel().sort.map((r) => api.getCellValue(r, first)),
              ).size;
        return {
          plan: {
            predicted: { groups },
            apply: () => api.setGroupBy(ids),
            actual: () => ({ groups: api.getGroupedRows().length }),
          },
        };
      }
      case 'hideColumn': {
        const id = column(command.column);
        if (id === undefined) return { reason: 'unknown column' };
        const after = () =>
          api.getColumns().length - new Set([...hidden, id]).size;
        return {
          plan: {
            predicted: { visibleColumns: after() },
            apply: () => {
              hidden.add(id);
            },
            actual: () => ({
              visibleColumns: api.getColumns().length - hidden.size,
            }),
          },
        };
      }
      default: {
        const ids: unknown = command.ids;
        if (
          !Array.isArray(ids) ||
          (ids as unknown[]).some((i) => typeof i !== 'string')
        )
          return { reason: 'ids must be an array of strings' };
        const unique = [...new Set(ids as string[])];
        const existing = unique.filter((i) => api.getRowNode(i) !== undefined);
        const missing = unique.length - existing.length;
        return {
          plan: {
            predicted: { rows: existing.length, missing },
            apply: () => api.setSelection(existing),
            actual: () => ({
              rows: api.getState().selection.rowIds.length,
              missing,
            }),
          },
        };
      }
    }
  }

  return {
    canExecute(command) {
      try {
        const planned = plan(command);
        return 'reason' in planned
          ? { ok: false, reason: planned.reason }
          : { ok: true };
      } catch (error) {
        return {
          ok: false,
          reason: error instanceof Error ? error.message : String(error),
        };
      }
    },
    execute(command, opts = {}) {
      const started = now();
      const dryRun = opts.dryRun === true;
      const op =
        isRecord(command) && typeof command.op === 'string' ? command.op : '';
      const id =
        isRecord(command) && typeof command.id === 'string'
          ? { id: command.id }
          : {};
      const done = (
        status: CommandStatus,
        affected: Record<string, number>,
        message?: string,
      ): CommandResult => {
        const result: CommandResult = {
          status,
          op,
          ...id,
          dryRun,
          affected,
          ...(message !== undefined && { message }),
          durationMs: now() - started,
        };
        if (status === 'ok') {
          if (!dryRun) notify(options.onCommandExecuted, result);
        } else notify(options.onCommandFailed, result);
        return result;
      };
      try {
        const planned = plan(command);
        if ('reason' in planned) return done('rejected', {}, planned.reason);
        if (dryRun) return done('ok', planned.plan.predicted);
        planned.plan.apply();
        api.flush();
        return done('ok', planned.plan.actual());
      } catch (error) {
        return done(
          'failed',
          {},
          error instanceof Error ? error.message : String(error),
        );
      }
    },
    getHiddenColumns: () => [...hidden],
  };
}
