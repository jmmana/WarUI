import { GridConfigError, type GridApi } from './create-grid.js';

/** Parameters passed to a class rule or a class function. */
export interface ClassRuleParams<TRow extends object> {
  /** Cell value. Undefined for row rules. */
  readonly value: unknown;
  readonly row: TRow;
  readonly rowIndex: number;
  /** Undefined for row rules. */
  readonly columnId: string | undefined;
  readonly api: GridApi<TRow>;
  /** Value of any column for the same row, so rules can depend on other columns. */
  readonly getValue: (columnId: string) => unknown;
}

export type ClassRulePredicate<TRow extends object> = (
  params: ClassRuleParams<TRow>,
) => boolean;

export type ClassSpec<TRow extends object> =
  | string
  | readonly string[]
  | ((
      params: ClassRuleParams<TRow>,
    ) => string | readonly string[] | null | undefined);

export interface ClassRuleColumn<TRow extends object> {
  readonly id: string;
  readonly cellClass?: ClassSpec<TRow>;
  readonly classRules?: Readonly<Record<string, ClassRulePredicate<TRow>>>;
}

export interface ClassRulesOptions<TRow extends object> {
  readonly columns?: readonly ClassRuleColumn<TRow>[];
  readonly rowClass?: ClassSpec<TRow>;
  readonly rowClassRules?: Readonly<Record<string, ClassRulePredicate<TRow>>>;
  /** Receives a contained rule or class function error. Defaults to console.error. */
  readonly onError?: (event: {
    readonly columnId: string | undefined;
    readonly className: string | undefined;
    readonly error: unknown;
  }) => void;
}

export interface ClassRules<TRow extends object> {
  /** Classes of a cell: cellClass first, then matching rules. Deduplicated. */
  getCellClasses(row: TRow, columnId: string, rowIndex?: number): string[];
  getRowClasses(row: TRow, rowIndex?: number): string[];
  /** Sets the classes on an element and removes the ones this controller added earlier. */
  applyCell(
    element: HTMLElement,
    row: TRow,
    columnId: string,
    rowIndex?: number,
  ): string[];
  applyRow(element: HTMLElement, row: TRow, rowIndex?: number): string[];
  /** Re-evaluates every element applied so far with its stored row. */
  refreshCells(): void;
  /** Stops tracking an element and removes the classes it received. */
  release(element: HTMLElement): void;
  dispose(): void;
}

const validName = (name: unknown): name is string =>
  typeof name === 'string' && name !== '' && !/\s/u.test(name);

function checkStatic(spec: unknown, path: string): void {
  if (spec === undefined || typeof spec === 'function') return;
  const list: unknown[] = Array.isArray(spec) ? (spec as unknown[]) : [spec];
  for (const name of list)
    if (!validName(name))
      throw new GridConfigError(
        path,
        `invalid class name ${JSON.stringify(name) ?? 'undefined'}: expected a non-empty string without whitespace`,
      );
}

function checkRules(rules: unknown, path: string): void {
  if (rules === undefined) return;
  if (typeof rules !== 'object' || rules === null)
    throw new GridConfigError(path, 'expected an object');
  for (const [name, fn] of Object.entries(rules)) {
    if (!validName(name))
      throw new GridConfigError(
        `${path}.${String(name)}`,
        'class names must be non-empty and contain no whitespace',
      );
    if (typeof fn !== 'function')
      throw new GridConfigError(`${path}.${name}`, 'expected a function');
  }
}

/** Declarative cell and row classes driven by rules, with cleanup of removed classes. */
export function createClassRules<TRow extends object>(
  api: GridApi<TRow>,
  options: ClassRulesOptions<TRow> = {},
): ClassRules<TRow> {
  const columns = new Map<string, ClassRuleColumn<TRow>>();
  (options.columns ?? []).forEach((column, i) => {
    const path = `columns[${i}]`;
    if (!api.getColumns().some((c) => c.id === column.id))
      throw new GridConfigError(`${path}.id`, `unknown column "${column.id}"`);
    checkStatic(column.cellClass, `${path}.cellClass`);
    checkRules(column.classRules, `${path}.classRules`);
    columns.set(column.id, column);
  });
  checkStatic(options.rowClass, 'rowClass');
  checkRules(options.rowClassRules, 'rowClassRules');

  const report = (
    columnId: string | undefined,
    className: string | undefined,
    error: unknown,
  ) => {
    try {
      if (options.onError) options.onError({ columnId, className, error });
      else console.error('classRules failed:', error);
    } catch (e) {
      console.error(e);
    }
  };

  function evaluate(
    spec: ClassSpec<TRow> | undefined,
    rules: Readonly<Record<string, ClassRulePredicate<TRow>>> | undefined,
    params: ClassRuleParams<TRow>,
  ): string[] {
    const out = new Set<string>();
    if (spec !== undefined) {
      try {
        const raw = typeof spec === 'function' ? spec(params) : spec;
        const list: unknown[] =
          raw === null || raw === undefined
            ? []
            : Array.isArray(raw)
              ? (raw as unknown[])
              : [raw];
        for (const name of list) {
          if (name === '') continue;
          if (validName(name)) out.add(name);
          else
            report(
              params.columnId,
              typeof name === 'string' ? name : undefined,
              new GridConfigError(
                'cellClass',
                'invalid class name: no whitespace allowed',
              ),
            );
        }
      } catch (error) {
        report(params.columnId, undefined, error);
      }
    }
    for (const [name, test] of Object.entries(rules ?? {})) {
      try {
        if (test(params)) out.add(name);
      } catch (error) {
        report(params.columnId, name, error);
      }
    }
    return [...out];
  }

  const paramsFor = (
    row: TRow,
    columnId: string | undefined,
    rowIndex: number,
  ): ClassRuleParams<TRow> => ({
    value: columnId === undefined ? undefined : api.getCellValue(row, columnId),
    row,
    rowIndex,
    columnId,
    api,
    getValue: (id) => api.getCellValue(row, id),
  });
  const cellClasses = (row: TRow, columnId: string, rowIndex: number) => {
    const column = columns.get(columnId);
    return column
      ? evaluate(
          column.cellClass,
          column.classRules,
          paramsFor(row, columnId, rowIndex),
        )
      : [];
  };
  const rowClasses = (row: TRow, rowIndex: number) =>
    evaluate(
      options.rowClass,
      options.rowClassRules,
      paramsFor(row, undefined, rowIndex),
    );

  const applied = new WeakMap<HTMLElement, readonly string[]>();
  const tracked = new Map<
    HTMLElement,
    { row: TRow; columnId: string | undefined; rowIndex: number }
  >();
  const paint = (element: HTMLElement, next: string[]) => {
    const previous = applied.get(element) ?? [];
    for (const name of previous)
      if (!next.includes(name)) element.classList.remove(name);
    for (const name of next) element.classList.add(name);
    applied.set(element, next);
    return next;
  };
  let disposed = false;
  const live = () => {
    if (disposed) throw new GridConfigError('classRules', 'already disposed');
  };
  const run = (
    element: HTMLElement,
    row: TRow,
    columnId: string | undefined,
    rowIndex: number,
  ) => {
    tracked.set(element, { row, columnId, rowIndex });
    return paint(
      element,
      columnId === undefined
        ? rowClasses(row, rowIndex)
        : cellClasses(row, columnId, rowIndex),
    );
  };

  const controller: ClassRules<TRow> = {
    getCellClasses: (row, columnId, rowIndex = 0) =>
      cellClasses(row, columnId, rowIndex),
    getRowClasses: (row, rowIndex = 0) => rowClasses(row, rowIndex),
    applyCell(element, row, columnId, rowIndex = 0) {
      live();
      if (
        !columns.has(columnId) &&
        !api.getColumns().some((c) => c.id === columnId)
      )
        throw new GridConfigError('columnId', `unknown column "${columnId}"`);
      return run(element, row, columnId, rowIndex);
    },
    applyRow(element, row, rowIndex = 0) {
      live();
      return run(element, row, undefined, rowIndex);
    },
    refreshCells() {
      live();
      for (const [element, entry] of [...tracked])
        run(element, entry.row, entry.columnId, entry.rowIndex);
    },
    release(element) {
      tracked.delete(element);
      paint(element, []);
    },
    dispose() {
      disposed = true;
      tracked.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
