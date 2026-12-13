export interface PickerColumn {
  readonly id: string;
  readonly header?: string;
}

export interface GridPickerOptions<T extends Record<string, unknown>> {
  readonly pickerColumns: readonly PickerColumn[];
  readonly pickerData: readonly T[] | ((text: string) => Promise<readonly T[]>);
  readonly valueField: keyof T & string;
  readonly displayField: keyof T & string;
  readonly multiple?: boolean;
  readonly pickerPageSize?: number;
}

export interface GridPicker<T extends Record<string, unknown>> {
  /** Filters across all picker columns. Remote sources receive the text. */
  filter(text: string): Promise<readonly T[]>;
  page(index: number): readonly T[];
  /** Keyboard model: returns the new highlighted index. */
  move(key: 'ArrowDown' | 'ArrowUp' | 'Home' | 'End'): number;
  /** Enter picks the highlighted row. Escape closes without picking. */
  press(key: 'Enter' | 'Escape'): {
    picked?: readonly string[];
    closed: boolean;
  };
  pick(index: number): readonly string[];
  /** Cell text for a stored value. Unknown values show the raw value. */
  display(value: unknown): string;
  readonly value: () => readonly string[];
  readonly highlighted: () => number;
}

const cellText = (v: unknown): string =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
    ? String(v)
    : '';

export function createGridPicker<T extends Record<string, unknown>>(
  options: GridPickerOptions<T>,
  initial: readonly string[] = [],
): GridPicker<T> {
  let rows: readonly T[] = Array.isArray(options.pickerData)
    ? options.pickerData
    : [];
  let known: readonly T[] = rows;
  let value = [...initial];
  let hi = 0;
  const size = options.pickerPageSize ?? 0;
  return {
    value: () => value,
    highlighted: () => hi,
    async filter(text) {
      const needle = text.trim().toLowerCase();
      if (typeof options.pickerData === 'function') {
        rows = await options.pickerData(text);
        known = [...known, ...rows.filter((r) => !known.includes(r))];
      } else {
        rows = options.pickerData.filter(
          (r) =>
            needle === '' ||
            options.pickerColumns.some((c) =>
              cellText(r[c.id]).toLowerCase().includes(needle),
            ),
        );
      }
      hi = 0;
      return rows;
    },
    page: (i) => (size > 0 ? rows.slice(i * size, (i + 1) * size) : rows),
    move(key) {
      const last = rows.length - 1;
      hi =
        key === 'Home'
          ? 0
          : key === 'End'
            ? last
            : Math.max(0, Math.min(last, hi + (key === 'ArrowDown' ? 1 : -1)));
      return hi;
    },
    pick(index) {
      const row = rows[index];
      if (!row) return value;
      const v = cellText(row[options.valueField]);
      value = options.multiple
        ? value.includes(v)
          ? value.filter((x) => x !== v)
          : [...value, v]
        : [v];
      return value;
    },
    press(key) {
      if (key === 'Escape') return { closed: true };
      const picked = this.pick(hi);
      return { picked, closed: !options.multiple };
    },
    display(v) {
      const row = known.find(
        (r) => cellText(r[options.valueField]) === cellText(v),
      );
      return row ? cellText(row[options.displayField]) : cellText(v);
    },
  };
}
