import { isGridExpressionError, parseExpression } from './expression-engine.js';

export type WarGridComputedType =
  'number' | 'string' | 'boolean' | 'empty' | 'mixed';

export interface WarGridComputedColumn {
  readonly name: string;
  readonly expression: string;
  readonly type: WarGridComputedType;
}

export interface WarGridComputedPreview {
  readonly ok: boolean;
  readonly error?: string;
  readonly type?: WarGridComputedType;
  readonly values: readonly unknown[];
}

export interface WarGridComputedChange {
  readonly kind: 'add' | 'edit' | 'remove';
  readonly name: string;
}

export interface WarGridComputedColumnBuilder {
  preview(
    expression: string,
    rows: readonly object[],
    limit?: number,
  ): WarGridComputedPreview;
  addComputedColumn(
    def: { name: string; expression: string },
    sample?: readonly object[],
  ): WarGridComputedPreview;
  editComputedColumn(
    name: string,
    expression: string,
    sample?: readonly object[],
  ): WarGridComputedPreview;
  removeComputedColumn(name: string): boolean;
  list(): readonly WarGridComputedColumn[];
  getValue(row: object, name: string): unknown;
  /** State to save with the grid state and restore later. */
  save(): string;
  load(json: string, sample?: readonly object[]): void;
  onComputedColumnChange(l: (c: WarGridComputedChange) => void): () => void;
}

export function createComputedColumnBuilder(options: {
  fields: readonly string[];
  allowedFunctions?: readonly string[];
}): WarGridComputedColumnBuilder {
  const cols = new Map<string, WarGridComputedColumn>();
  const listeners = new Set<(c: WarGridComputedChange) => void>();
  const emit = (c: WarGridComputedChange) => listeners.forEach((l) => l(c));
  const parse = (text: string) =>
    parseExpression(text, {
      fields: options.fields,
      allowedFunctions: options.allowedFunctions,
    });

  const typeOf = (values: readonly unknown[]): WarGridComputedType => {
    const kinds = new Set(
      values.filter((v) => v !== null && v !== undefined).map((v) => typeof v),
    );
    if (kinds.size === 0) return 'empty';
    if (kinds.size > 1) return 'mixed';
    const k = [...kinds][0];
    return k === 'number' || k === 'string' || k === 'boolean' ? k : 'mixed';
  };

  const preview: WarGridComputedColumnBuilder['preview'] = (
    expression,
    rows,
    limit = 5,
  ) => {
    const r = parse(expression);
    if (!r.ok) return { ok: false, error: r.error.message, values: [] };
    const values = rows.slice(0, limit).map((row) => {
      const v = r.expression.evaluate(row);
      return isGridExpressionError(v) ? null : v;
    });
    return { ok: true, type: typeOf(values), values };
  };

  const names = (n: string) => n.trim();
  return {
    preview,
    addComputedColumn(def, sample = []) {
      const name = names(def.name);
      const p = preview(def.expression, sample);
      if (!name) return { ok: false, error: 'Name is required', values: [] };
      if (cols.has(name) || options.fields.includes(name))
        return {
          ok: false,
          error: `Column ${name} already exists`,
          values: [],
        };
      if (!p.ok) return p;
      cols.set(name, {
        name,
        expression: def.expression,
        type: p.type ?? 'empty',
      });
      emit({ kind: 'add', name });
      return p;
    },
    editComputedColumn(name, expression, sample = []) {
      const p = preview(expression, sample);
      if (!cols.has(name))
        return { ok: false, error: `Unknown column ${name}`, values: [] };
      if (!p.ok) return p;
      cols.set(name, { name, expression, type: p.type ?? 'empty' });
      emit({ kind: 'edit', name });
      return p;
    },
    removeComputedColumn(name) {
      const ok = cols.delete(name);
      if (ok) emit({ kind: 'remove', name });
      return ok;
    },
    list: () => [...cols.values()],
    getValue(row, name) {
      const c = cols.get(name);
      if (!c) return undefined;
      const r = parse(c.expression);
      if (!r.ok) return undefined;
      const v = r.expression.evaluate(row);
      return isGridExpressionError(v) ? undefined : v;
    },
    save: () => JSON.stringify([...cols.values()]),
    load(json, sample = []) {
      cols.clear();
      let arr: unknown;
      try {
        arr = JSON.parse(json);
      } catch {
        return;
      }
      if (!Array.isArray(arr)) return;
      for (const c of arr as WarGridComputedColumn[]) {
        if (typeof c?.name !== 'string' || typeof c.expression !== 'string')
          continue;
        const p = preview(c.expression, sample);
        if (p.ok)
          cols.set(c.name, {
            name: c.name,
            expression: c.expression,
            type: p.type ?? c.type,
          });
      }
    },
    onComputedColumnChange(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}
