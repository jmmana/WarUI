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
