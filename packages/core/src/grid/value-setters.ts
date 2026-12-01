import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError, type GridApi } from './create-grid.js';
import { checkFieldPath } from './field-path.js';
import type { RowNode } from './identity.js';

export interface ValueSetterColumnDef<TRow extends object> {
  readonly id: string;
  /** Top-level key or dot path written by the default setter. */
  readonly field?: string;
  /** Converts raw input to a typed value. Runs before the setter. */
  readonly valueParser?: (params: ValueSetterParams<TRow>) => unknown;
  /** Writes the value into the row. Returns true when the data changed. */
  readonly valueSetter?: (params: ValueSetterParams<TRow>) => boolean;
}

export interface ValueSetterParams<TRow extends object> {
  readonly oldValue: unknown;
  /** The raw input for a parser, the parsed value for a setter. */
  readonly newValue: unknown;
  readonly data: TRow;
  readonly node: RowNode<TRow>;
  readonly colDef: ValueSetterColumnDef<TRow>;
}

export interface CellValueChanged<TRow extends object> {
  readonly rowId: string;
  readonly colId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
  readonly data: TRow;
}

export type CellEditRejectReason = 'invalid' | 'rejected' | 'unchanged';

export interface CellEditResult {
  readonly changed: boolean;
  readonly reason?: CellEditRejectReason;
  /** Polite live-region text for a rejected edit, otherwise empty. */
  readonly message: string;
}

export interface ValueSettersOptions<TRow extends object> {
  readonly columns: readonly ValueSetterColumnDef<TRow>[];
  readonly onCellValueChanged?: (event: CellValueChanged<TRow>) => void;
  readonly onEditRejected?: (event: {
    readonly rowId: string;
    readonly colId: string;
    readonly reason: CellEditRejectReason;
    readonly message: string;
  }) => void;
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface ValueSetters {
  /** Runs the parser, then the setter, then refreshes and fires the event. */
  setDataValue(rowId: string, columnId: string, input: unknown): CellEditResult;
}

/** Parser and setter pipeline for edited cells. */
export function createValueSetters<TRow extends object>(
  api: GridApi<TRow>,
  options: ValueSettersOptions<TRow>,
): ValueSetters {
  const development = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const defs = new Map<string, ValueSetterColumnDef<TRow>>();
  options.columns.forEach((def, i) => {
    if (typeof def?.id !== 'string' || !def.id.trim())
      throw new GridConfigError(
        `columns[${i}].id`,
        'expected a non-empty string',
      );
    if (defs.has(def.id))
      throw new GridConfigError(`columns[${i}].id`, 'duplicate column id');
    for (const key of ['valueParser', 'valueSetter'] as const)
      if (def[key] !== undefined && typeof def[key] !== 'function')
        throw new GridConfigError(
          `columns[${i}].${key}`,
          'expected a function',
        );
    if (def.field !== undefined) {
      const problem = checkFieldPath(def.field, false);
      if (problem) throw new GridConfigError(`columns[${i}].field`, problem);
    }
    defs.set(def.id, def);
  });

  const defaultSetter = (
    def: ValueSetterColumnDef<TRow>,
    params: ValueSetterParams<TRow>,
  ): boolean => {
    if (def.field === undefined) return false;
    if (Object.is(params.oldValue, params.newValue)) return false;
    const segments = def.field.split('.');
    const last = segments.pop() as string;
    try {
      let target = params.data as Record<string, unknown>;
      for (const segment of segments) {
        let next = target[segment];
        if (typeof next !== 'object' || next === null) {
          next = {};
          target[segment] = next;
        }
        target = next as Record<string, unknown>;
      }
      target[last] = params.newValue;
      return true;
    } catch (error) {
      if (development)
        warn(
          `Cannot write "${def.id}": the row data is read-only (${String(error)}).`,
        );
      return false;
    }
  };

  return {
    setDataValue(rowId, columnId, input) {
      const def = defs.get(columnId);
      if (!def)
        throw new GridConfigError('columnId', `unknown column "${columnId}"`);
      const node = api.getRowNode(String(rowId));
      if (!node) throw new GridConfigError('rowId', `unknown row "${rowId}"`);
      const data = node.data;
      const oldValue = api.getCellValue(data, columnId);
      const reject = (reason: CellEditRejectReason, text: string) => {
        const message = `Change to ${columnId} rejected: ${text}`;
        options.onEditRejected?.({
          rowId: node.id,
          colId: columnId,
          reason,
          message,
        });
        return { changed: false, reason, message } as CellEditResult;
      };
      let parsed: unknown = input;
      if (def.valueParser) {
        try {
          parsed = def.valueParser({
            oldValue,
            newValue: input,
            data,
            node,
            colDef: def,
          });
        } catch {
          return reject('invalid', 'the value could not be parsed');
        }
      }
      if (typeof parsed === 'number' && Number.isNaN(parsed))
        return reject('invalid', 'the value is not a valid number');
      const params: ValueSetterParams<TRow> = {
        oldValue,
        newValue: parsed,
        data,
        node,
        colDef: def,
      };
      let changed: boolean;
      try {
        changed = def.valueSetter
          ? def.valueSetter(params) === true
          : defaultSetter(def, params);
      } catch {
        return reject('rejected', 'the setter failed');
      }
      if (!changed) {
        if (!def.valueSetter && Object.is(oldValue, parsed))
          return { changed: false, reason: 'unchanged', message: '' };
        return reject('rejected', 'the value was not accepted');
      }
      api.setRows([...api.getState().rows]);
      api.flush();
      options.onCellValueChanged?.({
        rowId: node.id,
        colId: columnId,
        oldValue,
        newValue: parsed,
        data,
      });
      return { changed: true, message: '' };
    },
  };
}
