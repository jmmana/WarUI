import { GridConfigError } from './create-grid.js';

export type TextOverflow = 'ellipsis' | 'clip';

export interface TextColumnOptions {
  /** The text type is the default column type. */
  readonly type?: 'text';
  /** Defaults to 'ellipsis'. */
  readonly textOverflow?: TextOverflow;
  /** Wrap long text instead of truncating it. Defaults to false. */
  readonly wrapText?: boolean;
  /** Let rows grow to fit wrapped text. Only effective with wrapText. */
  readonly autoRowHeight?: boolean;
  /** A locale tag or a ready Intl.Collator used for sorting. */
  readonly collator?: string | Intl.Collator;
  /** Shown for null, undefined and the empty string. Defaults to an em dash. */
  readonly emptyPlaceholder?: string;
  /** Converts non-string values. Defaults to String(). */
  readonly formatter?: (value: unknown) => string;
}

export interface TextCellDisplay {
  readonly empty: boolean;
  /** The value as text, or the placeholder when empty. */
  readonly text: string;
  /** Screen reader text: the value, or 'empty' for the placeholder. */
  readonly label: string;
}

export interface TextColumn {
  readonly type: 'text';
  getDisplay(value: unknown): TextCellDisplay;
  /** Inline CSS properties for the cell content element. */
  getCellStyle(): Readonly<Record<string, string>>;
  /** 'auto' when rows grow to fit wrapped text, otherwise 'fixed'. */
  getRowHeightMode(): 'auto' | 'fixed';
  /** Collation comparison. Empty values sort last. */
  compare(left: unknown, right: unknown): number;
  /** Returns a sorted copy. Empty values stay last in both directions. */
  sort<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    direction?: 'asc' | 'desc',
  ): T[];
  setLocale(locale: string | Intl.Collator): void;
  getLocale(): string;
  /** Renders with textContent only. HTML-like strings appear literally. */
  renderCell(element: HTMLElement, value: unknown): void;
  /** Sets the title tooltip when truncated text overflows, removes it otherwise. */
  syncTitle(element: HTMLElement): void;
}

const hidden =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

function makeCollator(
  input: string | Intl.Collator | undefined,
): Intl.Collator {
  if (input === undefined) return new Intl.Collator();
  if (typeof input !== 'string') return input;
  try {
    return new Intl.Collator(input);
  } catch {
    throw new GridConfigError('collator', `invalid locale "${input}"`);
  }
}

/** Creates the built-in text column behaviour: rendering, overflow and collation sorting. */
export function createTextColumn(options: TextColumnOptions = {}): TextColumn {
  if (options.type !== undefined && options.type !== 'text')
    throw new GridConfigError('type', 'expected "text"');
  const overflow = options.textOverflow ?? 'ellipsis';
  if (overflow !== 'ellipsis' && overflow !== 'clip')
    throw new GridConfigError('textOverflow', 'expected "ellipsis" or "clip"');
  const wrap = options.wrapText === true;
  const auto = wrap && options.autoRowHeight === true;
  const placeholder = options.emptyPlaceholder ?? '\u2014';
  const format = options.formatter ?? ((value: unknown) => String(value));
  let collator = makeCollator(options.collator);

  const isEmpty = (value: unknown) =>
    value === null || value === undefined || value === '';
  const display = (value: unknown): TextCellDisplay => {
    if (isEmpty(value))
      return { empty: true, text: placeholder, label: 'empty' };
    const text = typeof value === 'string' ? value : format(value);
    return { empty: false, text, label: text };
  };
  const style = (): Record<string, string> =>
    wrap
      ? { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }
      : {
          whiteSpace: 'pre',
          overflow: 'hidden',
          textOverflow: overflow,
        };
  const compare = (left: unknown, right: unknown): number => {
    const a = isEmpty(left);
    const b = isEmpty(right);
    if (a || b) return a === b ? 0 : a ? 1 : -1;
    return collator.compare(display(left).text, display(right).text);
  };

  return {
    type: 'text',
    getDisplay: display,
    getCellStyle: style,
    getRowHeightMode: () => (auto ? 'auto' : 'fixed'),
    compare,
    sort(rows, getValue, direction = 'asc') {
      const sign = direction === 'desc' ? -1 : 1;
      return rows
        .map((row, index) => ({ row, index, value: getValue(row) }))
        .sort((x, y) => {
          const a = isEmpty(x.value);
          const b = isEmpty(y.value);
          if (a || b) return a === b ? x.index - y.index : a ? 1 : -1;
          return sign * compare(x.value, y.value) || x.index - y.index;
        })
        .map((entry) => entry.row);
    },
    setLocale(locale) {
      collator = makeCollator(locale);
    },
    getLocale: () => collator.resolvedOptions().locale,
    renderCell(element, value) {
      const shown = display(value);
      Object.assign(element.style, style());
      if (shown.empty) {
        const glyph = element.ownerDocument.createElement('span');
        glyph.setAttribute('aria-hidden', 'true');
        glyph.textContent = shown.text;
        const label = element.ownerDocument.createElement('span');
        label.style.cssText = hidden;
        label.textContent = shown.label;
        element.replaceChildren(glyph, label);
        element.dataset.empty = 'true';
        element.style.color = 'var(--war-grid-muted, #6b7280)';
        element.removeAttribute('title');
        delete element.dataset.fullText;
        return;
      }
      element.textContent = shown.text;
      delete element.dataset.empty;
      element.style.color = '';
      element.dataset.fullText = shown.text;
      if (!wrap && overflow === 'ellipsis') element.title = shown.text;
      else element.removeAttribute('title');
    },
    syncTitle(element) {
      const full = element.dataset.fullText;
      if (full === undefined || wrap || overflow !== 'ellipsis') return;
      if (element.isConnected && element.scrollWidth <= element.clientWidth)
        element.removeAttribute('title');
      else element.title = full;
    },
  };
}
