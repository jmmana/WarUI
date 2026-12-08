export interface CellTypeDefinition {
  readonly formatter?: (value: unknown) => string;
  readonly parser?: (text: string) => unknown;
  readonly comparator?: (a: unknown, b: unknown) => number;
  /** Rendering and editing are described by name so any renderer adapter can resolve them. */
  readonly renderer?: string;
  readonly editor?: string;
}

export interface CellTypeRegistry {
  registerCellType(name: string, definition: CellTypeDefinition): void;
  unregisterCellType(name: string): boolean;
  /** Resolves a type: this registry first, then its parent (page level). Unknown types fall back to 'text' with a warning. */
  resolve(name: string | undefined): CellTypeDefinition & { readonly name: string };
}

const show = (v: unknown): string => (v === null || v === undefined ? '' : typeof v === 'string' ? v : JSON.stringify(v));
const textType: CellTypeDefinition = { formatter: show, parser: (t) => t, comparator: (a, b) => show(a).localeCompare(show(b)) };

/** Page-level registry: every grid created with `createCellTypeRegistry(pageRegistry)` sees its types. */
export function createCellTypeRegistry(parent?: CellTypeRegistry, onWarning: (message: string) => void = () => {}): CellTypeRegistry {
  const types = new Map<string, CellTypeDefinition>([['text', textType]]);
  const self: CellTypeRegistry = {
    registerCellType(name, definition) { types.set(name, definition); },
    unregisterCellType: (name) => name !== 'text' && types.delete(name),
    resolve(name) {
      const key = name ?? 'text';
      const own = types.get(key);
      if (own && (key !== 'text' || !parent)) return { ...own, name: key };
      if (parent && key !== 'text') {
        const inherited = parent.resolve(key);
        if (inherited.name === key) return inherited;
      }
      if (key !== 'text') onWarning(`unknown cell type "${key}"; using text`);
      return { ...textType, name: 'text' };
    },
  };
  return self;
}

export interface TypedColumn { readonly id: string; readonly cellType?: string; readonly valueFormatter?: (value: unknown, row: never) => string }

/** Adds the formatter of each column's cell type. An explicit valueFormatter on the column wins. */
export function applyCellTypes<T extends TypedColumn>(columns: readonly T[], registry: CellTypeRegistry): (T & { readonly comparator?: (a: unknown, b: unknown) => number })[] {
  return columns.map((c) => {
    if (!c.cellType) return c;
    const type = registry.resolve(c.cellType);
    return { ...c, ...(!c.valueFormatter && type.formatter && { valueFormatter: type.formatter }), ...(type.comparator && { comparator: type.comparator }) };
  });
}
