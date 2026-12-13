import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;

export interface WarDataViewKeyboardNavigation {
  enabled?: boolean;
  pageRows?: number;
  wrap?: boolean;
}

interface KeysHost extends HTMLElement {
  keyboardNavigation?: WarDataViewKeyboardNavigation;
  virtualization?: { keepFocusedRendered?: boolean };
  visibleKeys(): Key[];
  scrollToIndex(
    index: number,
    options: { align: 'auto'; focus?: boolean },
  ): Promise<void>;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

const focused = new WeakMap<object, number>();
export const focusedIndexOf = (host: object): number => focused.get(host) ?? 0;

/** Target index for a navigation key; null when the key is not handled. */
export function targetIndex(
  index: number,
  key: string,
  count: number,
  pageRows = 10,
  wrap = false,
): number | null {
  if (count <= 0) return null;
  const last = count - 1;
  const bound = (n: number): number =>
    wrap ? ((n % count) + count) % count : Math.max(0, Math.min(last, n));
  switch (key) {
    case 'ArrowDown':
      return bound(index + 1);
    case 'ArrowUp':
      return bound(index - 1);
    case 'Home':
      return 0;
    case 'End':
      return last;
    case 'PageDown':
      return Math.min(last, index + pageRows);
    case 'PageUp':
      return Math.max(0, index - pageRows);
    default:
      return null;
  }
}

/** Roving tabindex: exactly one row has tabindex 0. */
export const rovingTabindex = (host: object, index: number): '0' | '-1' =>
  index === focusedIndexOf(host) ? '0' : '-1';

/** Moves the focused index, scrolls it into view and focuses its row. */
export async function focusIndex(host: KeysHost, index: number): Promise<void> {
  const count = host.visibleKeys().length;
  if (!count) return;
  const next = Math.max(0, Math.min(count - 1, Math.trunc(index)));
  const previous = focusedIndexOf(host);
  focused.set(host, next);
  if (next !== previous)
    host.emit('focused-index-change', { index: next, previous });
  host.requestUpdate();
  await host.scrollToIndex(next, { align: 'auto', focus: true });
}

/** Extends a window so the focused row stays rendered while it holds focus. */
export function retainFocused(
  window: { start: number; end: number },
  index: number,
  keep: boolean,
): { start: number; end: number } {
  if (!keep) return window;
  return {
    start: Math.min(window.start, index),
    end: Math.max(window.end, index + 1),
  };
}

const attached = new WeakSet<object>();

/** After render: attaches the keyboard handler once when enabled. */
export function syncKeyboard(host: KeysHost): void {
  if (!host.keyboardNavigation?.enabled || attached.has(host)) return;
  attached.add(host);
  host.addEventListener('keydown', (event) => {
    const options = host.keyboardNavigation;
    const target = targetIndex(
      focusedIndexOf(host),
      (event as KeyboardEvent).key,
      host.visibleKeys().length,
      options?.pageRows,
      options?.wrap,
    );
    if (target === null) return;
    event.preventDefault();
    void focusIndex(host, target);
  });
}

dataViewFeatures.focusedIndexOf = focusedIndexOf;
dataViewFeatures.retainFocused = retainFocused;
registerDataViewFeatures({
  focusIndex,
  rovingTabindex,
  syncKeyboard,
  targetIndex,
});
