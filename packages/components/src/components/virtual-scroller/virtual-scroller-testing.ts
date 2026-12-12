import type {
  WarVirtualizer,
  WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';

/** A scroll element with no browser behind it, for tests in any runner. */
export interface WarMockScrollElement extends WarVirtualizerScrollElement {
  scrollTop: number;
  scrollLeft: number;
  clientHeight: number;
  clientWidth: number;
  listeners: Map<string, Set<() => void>>;
}

/** Builds a mock element with the given viewport. */
export function mockLayout(
  viewport: { width?: number; height?: number } = {},
): WarMockScrollElement {
  const listeners = new Map<string, Set<() => void>>();
  return {
    scrollTop: 0,
    scrollLeft: 0,
    clientHeight: viewport.height ?? 400,
    clientWidth: viewport.width ?? 300,
    listeners,
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(listener);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
  };
}

const fire = (element: WarMockScrollElement, type: string): void => {
  for (const listener of element.listeners.get(type) ?? []) listener();
};

/** Resizes the mock viewport and tells the virtualizer. */
export function setViewport(
  element: WarMockScrollElement,
  size: { width?: number; height?: number },
): void {
  if (size.width !== undefined) element.clientWidth = size.width;
  if (size.height !== undefined) element.clientHeight = size.height;
  fire(element, 'resize');
}

/** Moves the mock element, as a user scroll would. */
export function scrollTo(element: WarMockScrollElement, offset: number): void {
  element.scrollTop = offset;
  fire(element, 'scroll');
}

/** Lets queued measurements and callbacks run. */
export async function flushMeasurements(
  virtualizer: WarVirtualizer<never> | WarVirtualizer,
): Promise<void> {
  await new Promise((done) => setTimeout(done, 0));
  virtualizer.flush();
}

/** Resolves when the predicate holds for the range, or rejects with a reason. */
export function waitForRange(
  virtualizer: WarVirtualizer<never> | WarVirtualizer,
  predicate: (range: { start: number; end: number }) => boolean,
  options: { timeout?: number } = {},
): Promise<{ start: number; end: number }> {
  const timeout = options.timeout ?? 1000;
  return new Promise((resolve, reject) => {
    const check = (): boolean => {
      const range = virtualizer.getRange();
      if (!predicate(range)) return false;
      resolve(range);
      return true;
    };
    if (check()) return;
    const stop = virtualizer.subscribe(() => {
      if (check()) {
        clearTimeout(timer);
        stop();
      }
    });
    const timer = setTimeout(() => {
      stop();
      const range = virtualizer.getRange();
      reject(
        new Error(
          `waitForRange timed out after ${timeout}ms; the range is ${range.start}-${range.end}`,
        ),
      );
    }, timeout);
  });
}

import {
  fixtureRegistry,
  type WarFixtureName,
} from './virtual-scroller-dev.js';

type ScrollerLike = HTMLElement & {
  updateComplete: Promise<boolean>;
  getVisibleRange(): { start: number; end: number };
  scrollToIndex(index: number, options?: unknown): Promise<unknown>;
  scrollToKey(key: unknown, options?: unknown): Promise<unknown>;
};

const frame = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

/** Moves a scroller as a user would, then lets it react. */
export async function simulateScroll(
  scroller: ScrollerLike,
  offset: number,
): Promise<void> {
  const viewport = scroller.shadowRoot?.querySelector<HTMLElement>('.viewport');
  if (!viewport) return;
  viewport.scrollTop = offset;
  viewport.dispatchEvent(new Event('scroll'));
  await scroller.updateComplete;
  await frame();
}

/** Scrolls to an index and waits until the range stops changing. */
export async function scrollToIndexAndSettle(
  scroller: ScrollerLike,
  index: number,
  options: unknown = { align: 'start' },
): Promise<void> {
  await scroller.scrollToIndex(index, options);
  let last = '';
  for (let i = 0; i < 20; i++) {
    await scroller.updateComplete;
    await frame();
    const now = JSON.stringify(scroller.getVisibleRange());
    if (now === last) return;
    last = now;
  }
}

/** A page object for a scroller; it uses the public scroll API only. */
export function createScrollerPageObject(scroller: ScrollerLike): {
  rows(): HTMLElement[];
  findRowByKey(key: unknown): Promise<HTMLElement | null>;
  scrollRowIntoView(index: number): Promise<HTMLElement | null>;
} {
  const rows = (): HTMLElement[] => [
    ...(scroller.shadowRoot?.querySelectorAll<HTMLElement>('[data-war-key]') ??
      []),
  ];
  return {
    rows,
    async findRowByKey(key) {
      await scroller.scrollToKey(key, { align: 'start' });
      await scroller.updateComplete;
      await frame();
      return rows().find((row) => row.dataset.warKey === String(key)) ?? null;
    },
    async scrollRowIntoView(index) {
      await scrollToIndexAndSettle(scroller, index);
      return (
        rows().find((row) => row.dataset.warIndex === String(index)) ?? null
      );
    },
  };
}

/** Builds one named fixture; `data-war-fixture-ready` tells a tool when to shoot. */
export async function createVisualFixture(
  name: WarFixtureName,
  doc: Document = document,
): Promise<ScrollerLike> {
  const fixture = fixtureRegistry[name];
  const element = doc.createElement('war-virtual-scroller') as ScrollerLike;
  Object.assign(element, fixture.props, {
    items: Array.from({ length: fixture.count }, (_, i) => i),
    label: name,
  });
  element.dataset.warFixture = name;
  doc.body.append(element);
  await element.updateComplete;
  await frame();
  element.setAttribute('data-war-fixture-ready', '');
  return element;
}
