import { type ReactiveController } from 'lit';
import { canFocus, type ControllerHost } from './focus-utils.js';

export interface RovingTabindexOptions {
  items: () => readonly HTMLElement[];
  columns?: number;
  orientation?: 'horizontal' | 'vertical' | 'both';
  wrap?: boolean;
  pageStep?: (direction: -1 | 1, index: number) => number;
  direction?: () => 'ltr' | 'rtl';
}

interface PositionOptions {
  count: number;
  columns: number;
  wrap?: boolean;
  rtl?: boolean;
  isEnabled: (index: number) => boolean;
}

/** Resolves arrows and row edges within a row-major layout. */
export function nextRovingIndex(
  index: number,
  key: string,
  options: PositionOptions,
): number {
  const { count, columns, wrap, rtl, isEnabled } = options;
  if (index < 0 || index >= count || !Number.isInteger(columns) || columns < 1)
    return index;
  const rowStart = Math.floor(index / columns) * columns;
  const rowEnd = Math.min(rowStart + columns, count);
  const start =
    key === 'ArrowUp' || key === 'ArrowDown' ? index % columns : rowStart;
  const end = key === 'ArrowUp' || key === 'ArrowDown' ? count : rowEnd;
  const stride = key === 'ArrowUp' || key === 'ArrowDown' ? columns : 1;
  const candidates = Array.from(
    { length: Math.ceil((end - start) / stride) },
    (_, i) => start + i * stride,
  );
  const at = candidates.indexOf(index);
  if (key === 'Home' || key === 'End') {
    return (
      (key === 'End' ? candidates.reverse() : candidates).find(isEnabled) ??
      index
    );
  }
  let step: number;
  switch (key) {
    case 'ArrowUp':
      step = -1;
      break;
    case 'ArrowDown':
      step = 1;
      break;
    case 'ArrowLeft':
      step = rtl ? 1 : -1;
      break;
    case 'ArrowRight':
      step = rtl ? -1 : 1;
      break;
    default:
      return index;
  }
  for (let move = 1; move < candidates.length; move++) {
    const position = at + move * step;
    if (!wrap && (position < 0 || position >= candidates.length)) break;
    const candidate =
      candidates[(position + candidates.length) % candidates.length];
    if (candidate !== undefined && isEnabled(candidate)) return candidate;
  }
  return index;
}

/** Maintains a single tabbable item in a one- or two-dimensional composite. */
export class RovingTabindexController implements ReactiveController {
  private current?: HTMLElement;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: RovingTabindexOptions,
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    this.host.addEventListener('keydown', this.handleKey);
    this.host.addEventListener('focusin', this.handleFocus);
  }

  hostDisconnected(): void {
    this.host.removeEventListener('keydown', this.handleKey);
    this.host.removeEventListener('focusin', this.handleFocus);
  }

  hostUpdated(): void {
    const items = this.options.items();
    if (
      !this.current ||
      !items.includes(this.current) ||
      !canFocus(this.current)
    ) {
      this.current = items.find(canFocus);
    }
    for (const item of items) item.tabIndex = item === this.current ? 0 : -1;
  }

  private readonly handleFocus = (event: FocusEvent): void => {
    const path = event.composedPath();
    const item = this.options
      .items()
      .find((candidate) => path.includes(candidate));
    if (item && canFocus(item)) {
      this.current = item;
      this.hostUpdated();
    }
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    const current = this.current;
    if (
      !current ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !event.composedPath().includes(current)
    )
      return;
    const items = this.options.items();
    const index = items.indexOf(current);
    const isEnabled = (index: number) => {
      const item = items[index];
      return item !== undefined && canFocus(item);
    };
    const page = event.key === 'PageUp' ? -1 : event.key === 'PageDown' ? 1 : 0;
    const rtl =
      (this.options.direction?.() ??
        this.host.ownerDocument.defaultView?.getComputedStyle(this.host)
          .direction) === 'rtl';
    let key = event.key;
    if (this.options.columns === undefined) {
      const orientation = this.options.orientation ?? 'both';
      if (key === 'ArrowUp' || key === 'ArrowDown') {
        if (orientation === 'horizontal') return;
        key =
          key === 'ArrowUp'
            ? rtl
              ? 'ArrowRight'
              : 'ArrowLeft'
            : rtl
              ? 'ArrowLeft'
              : 'ArrowRight';
      } else if (
        orientation === 'vertical' &&
        (key === 'ArrowLeft' || key === 'ArrowRight')
      ) {
        return;
      }
    }
    const next = page
      ? (this.options.pageStep?.(page, index) ?? index)
      : nextRovingIndex(index, key, {
          count: items.length,
          columns: this.options.columns ?? items.length,
          wrap: this.options.wrap,
          rtl,
          isEnabled,
        });
    const item = items[next];
    if (next !== index && item && isEnabled(next)) {
      event.preventDefault();
      this.current = item;
      this.hostUpdated();
      item.focus();
    }
  };
}
