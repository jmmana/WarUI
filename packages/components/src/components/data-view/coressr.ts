import type { CoreColumn } from './corestate.js';
import type { CoreInstance } from './core.js';

export interface SsrOptions<TItem extends Record<string, unknown>> {
  items: TItem[];
  columns: CoreColumn<TItem>[];
  getItemId: (item: TItem) => string | number;
  layout?: string;
  ssr?: { initialWindow?: number; serializeState?: boolean };
  state?: unknown;
}

/** True when there is no DOM, so code that needs one must not run. */
export const isServer = (): boolean => typeof document === 'undefined';

const escapeHtml = (value: unknown): string =>
  (typeof value === 'object' && value !== null
    ? JSON.stringify(value)
    : (typeof value === 'string' ? value : JSON.stringify(value ?? ''))
  )
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function* chunks<TItem extends Record<string, unknown>>(
  options: SsrOptions<TItem>,
): Generator<string> {
  const windowSize = options.ssr?.initialWindow ?? options.items.length;
  const rows = options.items.slice(0, windowSize);
  yield `<div role="grid" data-war-hydration="1" data-war-count="${options.items.length}" aria-rowcount="${options.items.length + 1}" aria-colcount="${options.columns.length}"${options.layout ? ` data-layout="${escapeHtml(options.layout)}"` : ''}>`;
  yield `<div role="row">${options.columns
    .map(
      (c) =>
        `<div role="columnheader" aria-sort="none">${escapeHtml(c.header ?? c.field)}</div>`,
    )
    .join('')}</div>`;
  for (const item of rows)
    yield `<div role="row" data-key="${escapeHtml(options.getItemId(item))}">${options.columns
      .map((c) => `<div role="gridcell">${escapeHtml(item[c.field])}</div>`)
      .join('')}</div>`;
  yield '</div>';
  if (options.ssr?.serializeState)
    yield `<script type="application/json" data-war-state>${JSON.stringify(options.state ?? {}).replaceAll('<', '\\u003c')}</script>`;
}

/** Static HTML for the first window; no DOM or custom element needed. */
export function renderToString<TItem extends Record<string, unknown>>(
  options: SsrOptions<TItem>,
): string {
  return [...chunks(options)].join('');
}

/** The same markup as an async iterable, for streaming responses. */
export async function* renderToStream<TItem extends Record<string, unknown>>(
  options: SsrOptions<TItem>,
): AsyncGenerator<string> {
  for (const chunk of chunks(options)) {
    await Promise.resolve();
    yield chunk;
  }
}

export interface HydrateOptions {
  strategy?: 'eager' | 'idle' | 'visible' | 'interaction';
  onMismatch?: (detail: { expected: number; found: number }) => void;
}

/** Hydrates server markup: checks it, mounts the live view once, then drops the static copy. */
export function hydrate<TItem extends Record<string, unknown>>(
  container: HTMLElement,
  instance: CoreInstance<TItem>,
  options: HydrateOptions = {},
): { cancel(): void; done: Promise<void> } {
  const grid = container.querySelector<HTMLElement>('[data-war-hydration]');
  let cancelled = false;
  const cleanups: (() => void)[] = [];
  const run = (): void => {
    if (cancelled) return;
    cleanups.forEach((fn) => fn());
    const expected = instance.store.getSnapshot().items.length;
    const found = Number(grid?.getAttribute('data-war-count') ?? -1);
    if (grid && found !== expected) options.onMismatch?.({ expected, found });
    instance.mount(container);
    grid?.remove();
    container.removeAttribute('data-war-hydrating');
    container.dispatchEvent(new CustomEvent('hydrated', { bubbles: true }));
    resolve();
  };
  let resolve: () => void = () => undefined;
  const done = new Promise<void>((r) => (resolve = r));
  container.setAttribute('data-war-hydrating', '');
  const strategy = options.strategy ?? 'eager';
  if (strategy === 'idle') {
    const id = setTimeout(run, 0);
    cleanups.push(() => clearTimeout(id));
  } else if (
    strategy === 'visible' &&
    typeof IntersectionObserver !== 'undefined'
  ) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) run();
    });
    observer.observe(container);
    cleanups.push(() => observer.disconnect());
  } else if (strategy === 'interaction') {
    for (const type of ['pointerdown', 'focusin', 'keydown']) {
      container.addEventListener(type, run, { once: true });
      cleanups.push(() => container.removeEventListener(type, run));
    }
  } else run();
  return {
    done,
    cancel() {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    },
  };
}
