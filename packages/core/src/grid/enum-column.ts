import { GridConfigError } from './create-grid.js';

export type EnumDisplayMode = 'text' | 'badge' | 'dot';

/** Built-in color tokens. Every foreground/background pair meets WCAG AA (4.5:1). */
export const enumColorTokens = Object.freeze({
  neutral: Object.freeze({ bg: '#e5e7eb', fg: '#1f2937' }),
  info: Object.freeze({ bg: '#dbeafe', fg: '#1e3a8a' }),
  success: Object.freeze({ bg: '#dcfce7', fg: '#14532d' }),
  warning: Object.freeze({ bg: '#fef3c7', fg: '#78350f' }),
  danger: Object.freeze({ bg: '#fee2e2', fg: '#7f1d1d' }),
  accent: Object.freeze({ bg: '#ede9fe', fg: '#4c1d95' }),
});

export type EnumColorToken = keyof typeof enumColorTokens;

const luminance = (hex: string): number => {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};

/** WCAG contrast ratio of two #rrggbb colors. */
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export interface EnumOptionInput {
  readonly value: string | number;
  readonly label: string;
  readonly color?: EnumColorToken;
  readonly icon?: string;
}

export type EnumOptionsInput =
  readonly EnumOptionInput[] | Readonly<Record<string, string>>;

/** How a code that is not among the options is shown. */
export type EnumUnknownValue = 'raw' | 'blank' | ((value: unknown) => string);

export interface EnumColumnOptions {
  readonly type?: 'enum';
  readonly options: EnumOptionsInput;
  /** Defaults to 'badge'. */
  readonly enumDisplay?: EnumDisplayMode;
  /** Sort by the declared option order. Unknown values sort last. Defaults to false. */
  readonly sortByOptionOrder?: boolean;
  /** Defaults to 'raw'. */
  readonly unknownValue?: EnumUnknownValue;
  /** Locale for alphabetical sorting. */
  readonly locale?: string;
  readonly onWarning?: (message: string) => void;
}

export interface EnumItem {
  readonly value: unknown;
  /** Visible text. Empty for blank values. */
  readonly text: string;
  /** Accessible text. Unknown codes read 'CODE (unknown)'. */
  readonly label: string;
  readonly known: boolean;
  readonly empty: boolean;
  readonly color: EnumColorToken;
  readonly bg: string;
  readonly fg: string;
  readonly icon: string | undefined;
}

export interface EnumColumn {
  readonly type: 'enum';
  /** Normalized options in declared order. */
  getOptions(): readonly {
    readonly value: string | number;
    readonly label: string;
    readonly color: EnumColorToken;
    readonly icon: string | undefined;
  }[];
  /** Choices for the filter and editor. */
  getChoices(): readonly { value: string | number; label: string }[];
  getItem(value: unknown): EnumItem;
  /** One item per code. Arrays give several items. Blank entries are skipped. */
  getItems(value: unknown): readonly EnumItem[];
  getText(value: unknown): string;
  /** Sort key: the option rank with sortByOptionOrder, otherwise the text. */
  getSortKey(value: unknown): number | string;
  compare(left: unknown, right: unknown): number;
  /** Sorted copy. Unknown and blank values stay last in both directions in option order mode. */
  sort<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    direction?: 'asc' | 'desc',
  ): T[];
  setOptions(options: EnumOptionsInput): void;
  setDisplay(mode: EnumDisplayMode): void;
  getDisplayMode(): EnumDisplayMode;
  setSortByOptionOrder(on: boolean): void;
  /** Renders with textContent only. */
  renderCell(element: HTMLElement, value: unknown): void;
}

interface Opt {
  readonly value: string | number;
  readonly label: string;
  readonly color: EnumColorToken;
  readonly icon: string | undefined;
}

const hidden =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

function safeText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  if (typeof value === 'object' && value !== null) {
    try {
      return JSON.stringify(value) ?? '';
    } catch {
      return '';
    }
  }
  return '';
}

/** Creates the built-in enum column type: code to label mapping with badges and option-order sorting. */
export function createEnumColumn(options: EnumColumnOptions): EnumColumn {
  if (options.type !== undefined && options.type !== 'enum')
    throw new GridConfigError('type', 'expected "enum"');
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const checkMode = (mode: unknown) => {
    if (mode !== 'text' && mode !== 'badge' && mode !== 'dot')
      throw new GridConfigError(
        'enumDisplay',
        'expected "text", "badge" or "dot"',
      );
  };
  let mode: EnumDisplayMode = options.enumDisplay ?? 'badge';
  checkMode(mode);
  let byOrder = options.sortByOptionOrder === true;
  const unknownValue = options.unknownValue ?? 'raw';
  const collator = new Intl.Collator(options.locale);
  let list: Opt[] = [];
  let index = new Map<string, number>();

  const load = (input: EnumOptionsInput) => {
    const next: Opt[] = [];
    const seen = new Map<string, number>();
    const add = (raw: unknown, path: string) => {
      const o = raw as Partial<EnumOptionInput> | null;
      if (
        !o ||
        typeof o !== 'object' ||
        (typeof o.value !== 'string' && typeof o.value !== 'number') ||
        typeof o.label !== 'string'
      )
        throw new GridConfigError(
          path,
          'expected { value: string | number, label: string }',
        );
      if (o.color !== undefined && !(o.color in enumColorTokens))
        throw new GridConfigError(`${path}.color`, 'unknown color token');
      const key = String(o.value);
      if (seen.has(key)) {
        warn(`options: duplicate value "${key}" ignored, the first one wins`);
        return;
      }
      seen.set(key, next.length);
      next.push({
        value: o.value,
        label: o.label,
        color: o.color ?? 'neutral',
        icon: o.icon,
      });
    };
    if (Array.isArray(input))
      (input as unknown[]).forEach((o, i) => add(o, `options[${i}]`));
    else if (typeof input === 'object' && input !== null)
      for (const [value, label] of Object.entries(
        input as Readonly<Record<string, string>>,
      ))
        add({ value, label }, `options.${value}`);
    else throw new GridConfigError('options', 'expected an array or a record');
    list = next;
    index = seen;
  };
  load(options.options);

  const isEmpty = (v: unknown) => v === null || v === undefined || v === '';
  const item = (value: unknown): EnumItem => {
    const neutral = enumColorTokens.neutral;
    if (isEmpty(value))
      return {
        value,
        text: '',
        label: 'empty',
        known: false,
        empty: true,
        color: 'neutral',
        bg: neutral.bg,
        fg: neutral.fg,
        icon: undefined,
      };
    const primitive =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'bigint' ||
      typeof value === 'boolean';
    const at = primitive ? index.get(String(value)) : undefined;
    const opt = at === undefined ? undefined : list[at];
    if (opt) {
      const t = enumColorTokens[opt.color];
      return {
        value,
        text: opt.label,
        label: opt.label,
        known: true,
        empty: false,
        color: opt.color,
        bg: t.bg,
        fg: t.fg,
        icon: opt.icon,
      };
    }
    let text = '';
    if (unknownValue === 'raw') text = safeText(value);
    else if (typeof unknownValue === 'function') {
      try {
        text = String(unknownValue(value));
      } catch {
        text = safeText(value);
      }
    }
    return {
      value,
      text,
      label: `${text || safeText(value)} (unknown)`,
      known: false,
      empty: false,
      color: 'neutral',
      bg: neutral.bg,
      fg: neutral.fg,
      icon: undefined,
    };
  };
  const items = (value: unknown): readonly EnumItem[] =>
    (Array.isArray(value) ? (value as unknown[]) : [value])
      .map(item)
      .filter((i) => !i.empty);
  const text = (value: unknown) =>
    items(value)
      .map((i) => i.text)
      .join(', ');
  const rank = (value: unknown): number => {
    const first = Array.isArray(value) ? (value as unknown[])[0] : value;
    const it = item(first);
    if (it.empty) return list.length + 1;
    return it.known ? (index.get(String(first)) ?? list.length) : list.length;
  };
  const blank = (value: unknown) => items(value).length === 0;
  const compare = (a: unknown, b: unknown): number => {
    const x = blank(a);
    const y = blank(b);
    if (x || y) return x === y ? 0 : x ? 1 : -1;
    if (byOrder) {
      const d = rank(a) - rank(b);
      if (d) return d;
    }
    return collator.compare(text(a), text(b));
  };

  const column: EnumColumn = {
    type: 'enum',
    getOptions: () => list.map((o) => ({ ...o })),
    getChoices: () => list.map((o) => ({ value: o.value, label: o.label })),
    getItem: item,
    getItems: items,
    getText: text,
    getSortKey: (value) => (byOrder ? rank(value) : text(value)),
    compare,
    sort(rows, getValue, direction = 'asc') {
      const sign = direction === 'desc' ? -1 : 1;
      return rows
        .map((row, i) => ({ row, i, value: getValue(row) }))
        .sort((p, q) => {
          const a = blank(p.value);
          const b = blank(q.value);
          if (a || b) return a === b ? p.i - q.i : a ? 1 : -1;
          if (byOrder) {
            const ua = !item(Array.isArray(p.value) ? p.value[0] : p.value)
              .known;
            const ub = !item(Array.isArray(q.value) ? q.value[0] : q.value)
              .known;
            if (ua || ub) {
              if (ua === ub) return p.i - q.i;
              return ua ? 1 : -1;
            }
          }
          return sign * compare(p.value, q.value) || p.i - q.i;
        })
        .map((e) => e.row);
    },
    setOptions: load,
    setDisplay(next) {
      checkMode(next);
      mode = next;
    },
    getDisplayMode: () => mode,
    setSortByOptionOrder(on) {
      byOrder = on;
    },
    renderCell(element, value) {
      const doc = element.ownerDocument;
      element.dataset.enumDisplay = mode;
      const found = items(value);
      if (mode === 'text') {
        element.textContent = found.map((i) => i.text).join(', ');
        return;
      }
      const nodes: (Node | string)[] = [];
      for (const it of found) {
        const wrap = doc.createElement('span');
        if (!it.known) wrap.dataset.unknown = 'true';
        if (mode === 'badge') {
          wrap.className = 'war-enum-badge';
          wrap.style.cssText = `display:inline-flex;gap:4px;align-items:center;padding:1px 8px;border-radius:999px;background:${it.bg};color:${it.fg};${it.known ? '' : 'border:1px dashed currentColor;font-style:italic;'}`;
          if (it.icon) {
            const icon = doc.createElement('span');
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = it.icon;
            wrap.append(icon);
          }
          const label = doc.createElement('span');
          label.textContent = it.text;
          wrap.append(label);
        } else {
          wrap.className = 'war-enum-dot-wrap';
          const dot = doc.createElement('span');
          dot.className = 'war-enum-dot';
          dot.setAttribute('aria-hidden', 'true');
          dot.style.cssText = `display:inline-block;width:10px;height:10px;border-radius:50%;background:${it.fg};${it.known ? '' : 'opacity:0.5;'}`;
          const label = doc.createElement('span');
          label.style.cssText = hidden;
          label.textContent = it.label;
          wrap.append(dot, label);
        }
        if (nodes.length) nodes.push(' ');
        nodes.push(wrap);
      }
      element.replaceChildren(...nodes);
    },
  };
  return column;
}
