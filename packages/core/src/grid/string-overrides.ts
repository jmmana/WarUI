export type StringTable = Readonly<Record<string, string>>;

/** Replaces {name} placeholders. Unknown names stay as written so gaps are visible. */
export function interpolate(
  template: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : whole,
  );
}

/** A grid's own strings: per-grid overrides win over the base table, then the key itself. */
export function createStringTable(
  base: StringTable,
  overrides: StringTable = {},
) {
  let current = { ...overrides };
  return {
    t(key: string, values?: Readonly<Record<string, string | number>>): string {
      return interpolate(current[key] ?? base[key] ?? key, values);
    },
    override(next: StringTable): void {
      current = { ...next };
    },
    has(key: string): boolean {
      return key in current || key in base;
    },
  };
}
