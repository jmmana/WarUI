export interface WarGridSheetRef {
  readonly sheet: string;
  readonly cell: string;
}

/** Parses SheetName!A1 and quoted-name references; unquoted refs return undefined sheet. */
export function parseSheetRef(ref: string): { sheet?: string; cell: string } {
  const m = /^(?:'((?:[^']|'')+)'|([A-Za-z_][\w.]*))!(.+)$/.exec(ref);
  if (!m) return { cell: ref };
  return { sheet: (m[1] ?? m[2] ?? '').replace(/''/g, "'"), cell: m[3] ?? '' };
}

/** Sheet registry: lookup, rename with reference rewrite, and removal giving #REF!. */
export function createSheetRegistry(
  sheets: Record<string, Record<string, unknown>>,
) {
  const data = new Map(Object.entries(sheets));
  const quote = (n: string) =>
    /^[A-Za-z_][\w.]*$/.test(n) ? n : `'${n.replace(/'/g, "''")}'`;
  return {
    get(ref: string, current: string): unknown {
      const p = parseSheetRef(ref);
      const sheet = data.get(p.sheet ?? current);
      return sheet ? sheet[p.cell] : '#REF!';
    },
    rename(
      oldName: string,
      newName: string,
      formulas: readonly string[],
    ): string[] {
      const v = data.get(oldName);
      if (v) {
        data.delete(oldName);
        data.set(newName, v);
      }
      return formulas.map((f) =>
        f.split(`${quote(oldName)}!`).join(`${quote(newName)}!`),
      );
    },
    remove(name: string) {
      data.delete(name);
    },
    names: () => [...data.keys()],
  };
}
