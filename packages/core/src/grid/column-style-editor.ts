export type StyleOption =
  | 'numberFormat'
  | 'dateFormat'
  | 'positiveColor'
  | 'negativeColor'
  | 'gradient'
  | 'bar'
  | 'fontWeight'
  | 'align';

export interface UserStyle {
  readonly numberFormat?: Intl.NumberFormatOptions;
  readonly dateFormat?: Intl.DateTimeFormatOptions;
  readonly positiveColor?: string;
  readonly negativeColor?: string;
  readonly gradient?: { readonly from: string; readonly to: string };
  readonly bar?: boolean;
  readonly fontWeight?: 'normal' | 'bold';
  readonly align?: 'start' | 'center' | 'end';
}

export interface StyleColumn {
  readonly id: string;
  readonly kind: 'number' | 'date' | 'text';
  /** Options offered for this column. Default: everything that fits the kind. */
  readonly options?: readonly StyleOption[];
}

const FITS: Record<StyleColumn['kind'], readonly StyleOption[]> = {
  number: [
    'numberFormat',
    'positiveColor',
    'negativeColor',
    'gradient',
    'bar',
    'fontWeight',
    'align',
  ],
  date: ['dateFormat', 'fontWeight', 'align'],
  text: ['fontWeight', 'align'],
};

export interface ColumnStyleEditor {
  /** Options shown in the Style tab. */
  offered(columnId: string): readonly StyleOption[];
  set<K extends keyof UserStyle>(
    columnId: string,
    option: K,
    value: UserStyle[K],
  ): { ok: boolean; reason?: 'hidden' | 'invalid' };
  readonly styles: () => Readonly<Record<string, UserStyle>>;
  /** Display text and CSS-free style hints for a cell. Conditional formatting wins over user styles. */
  render(
    columnId: string,
    value: unknown,
    conditional?: { color?: string },
  ): {
    text: string;
    color?: string;
    fontWeight?: string;
    align?: string;
    barFraction?: number;
  };
  /** Included in saved state and restored exactly. */
  save(): string;
  restore(json: string): void;
}

export function createColumnStyleEditor(
  columns: readonly StyleColumn[],
  initial: Readonly<Record<string, UserStyle>> = {},
  range: { min: number; max: number } = { min: 0, max: 100 },
): ColumnStyleEditor {
  const byId = new Map(columns.map((c) => [c.id, c]));
  let styles: Record<string, UserStyle> = { ...initial };
  const offered = (id: string): readonly StyleOption[] => {
    const col = byId.get(id);
    if (!col) return [];
    const allowed = col.options ?? FITS[col.kind];
    return allowed.filter((o) => FITS[col.kind].includes(o));
  };
  return {
    offered,
    styles: () => styles,
    set(id, option, value) {
      if (!offered(id).includes(option)) return { ok: false, reason: 'hidden' };
      try {
        if (option === 'numberFormat')
          new Intl.NumberFormat('en', value as Intl.NumberFormatOptions);
        if (option === 'dateFormat')
          new Intl.DateTimeFormat('en', value as Intl.DateTimeFormatOptions);
      } catch {
        return { ok: false, reason: 'invalid' };
      }
      styles = { ...styles, [id]: { ...styles[id], [option]: value } };
      return { ok: true };
    },
    render(id, value, conditional) {
      const s = styles[id] ?? {};
      let text =
        value === null || value === undefined
          ? ''
          : typeof value === 'string'
            ? value
            : typeof value === 'number' || typeof value === 'boolean'
              ? String(value)
              : value instanceof Date
                ? value.toISOString()
                : '';
      let color: string | undefined;
      let barFraction: number | undefined;
      if (typeof value === 'number') {
        if (s.numberFormat)
          text = new Intl.NumberFormat('en', s.numberFormat).format(value);
        color =
          value < 0 ? s.negativeColor : value > 0 ? s.positiveColor : undefined;
        if (s.bar)
          barFraction = Math.min(
            1,
            Math.max(0, (value - range.min) / (range.max - range.min)),
          );
      }
      if (value instanceof Date && s.dateFormat)
        text = new Intl.DateTimeFormat('en', {
          timeZone: 'UTC',
          ...s.dateFormat,
        }).format(value);
      return {
        text,
        ...((conditional?.color ?? color)
          ? { color: conditional?.color ?? color }
          : {}),
        ...(s.fontWeight ? { fontWeight: s.fontWeight } : {}),
        ...(s.align ? { align: s.align } : {}),
        ...(barFraction !== undefined ? { barFraction } : {}),
      };
    },
    save: () => JSON.stringify(styles),
    restore(json) {
      const parsed = JSON.parse(json) as Record<string, UserStyle>;
      styles = Object.fromEntries(
        Object.entries(parsed).filter(([id]) => byId.has(id)),
      );
    },
  };
}
