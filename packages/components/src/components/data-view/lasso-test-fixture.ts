/** Shared setup of the lasso tests. */
import { vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';

/** happy-dom lays nothing out: item n sits at x 0-100, y 20n to 20n+10. */
export function setRects(): void {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const key = this.getAttribute('data-key');
      const [top, height] = key === null ? [0, 400] : [Number(key) * 20, 10];
      return new DOMRect(0, top, 100, height);
    },
  );
}

/** Creates a connected list of six items with lasso selection on. */
export function createView(props: Partial<WarDataView> = {}): WarDataView {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    layout: 'list',
    selectionMode: 'multiple',
    lassoSelection: true,
    data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
    ...props,
  });
  setRects();
  document.body.append(element);
  return element;
}

/** Sends one mouse pointer event. */
export function emitPointer(
  target: EventTarget,
  type: string,
  x: number,
  y: number,
  init: PointerEventInit = {},
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      buttons: type === 'pointerup' ? 0 : 1,
      ...init,
    }),
  );
}

/** Returns the item list, whose empty space starts a drag. */
export const getItems = (element: WarDataView): HTMLElement =>
  element.shadowRoot!.querySelector<HTMLElement>('[part~="items"]')!;

/** Drags from the empty space right of the items into them. */
export function emitDrag(
  element: WarDataView,
  from: number,
  to: number,
  init: PointerEventInit = {},
): void {
  emitPointer(getItems(element), 'pointerdown', 150, from, init);
  emitPointer(window, 'pointermove', 50, to, init);
  emitPointer(window, 'pointerup', 50, to, init);
}

/** Holds animation frames until the test runs them. */
export function createFrames(): () => void {
  let queue: FrameRequestCallback[] = [];
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) =>
    queue.push(run),
  );
  vi.stubGlobal('cancelAnimationFrame', () => {
    queue = [];
  });
  return () => {
    const run = queue;
    queue = [];
    for (const frame of run) frame(0);
  };
}

/** Returns the selected keys in order. */
export const getKeys = (element: WarDataView) =>
  [...element.selectedKeys].sort();
