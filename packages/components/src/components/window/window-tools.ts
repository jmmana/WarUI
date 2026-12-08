/** Adapters, registration, test helpers and reference states for `war-window`. */
import { defineWarElement } from '../../base/registration.js';
import { WarWindow, type WarWindowSnapshot } from './war-window.js';
import type { WarWindowBounds } from './window-geometry.js';

export interface WarWindowAdapter<T> {
  toBounds(model: T): WarWindowBounds;
  fromBounds(bounds: WarWindowBounds): T;
}

export interface WarWindowRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Converts between window bounds and common layout models, both ways. */
export const windowAdapters = {
  rect: {
    toBounds: (r: WarWindowRect) => ({
      x: r.left,
      y: r.top,
      width: r.right - r.left,
      height: r.bottom - r.top,
    }),
    fromBounds: (b: WarWindowBounds) => ({
      left: b.x,
      top: b.y,
      right: b.x + b.width,
      bottom: b.y + b.height,
    }),
  } satisfies WarWindowAdapter<WarWindowRect>,
  tuple: {
    toBounds: ([x, y, width, height]: readonly number[]) => ({
      x: x ?? 0,
      y: y ?? 0,
      width: width ?? 0,
      height: height ?? 0,
    }),
    fromBounds: (b: WarWindowBounds) => [b.x, b.y, b.width, b.height],
  } satisfies WarWindowAdapter<readonly number[]>,
};

/** Registers a second copy of the element under another prefix. */
export function registerWarWindow(
  prefix: string,
  registry?: CustomElementRegistry,
): string {
  const scoped = registry ?? globalThis.customElements;
  const tag = `${prefix}-window`;
  if (scoped?.get(tag)) return tag;
  return defineWarElement('window', class extends WarWindow {}, {
    prefix,
    ...(registry ? { registry } : {}),
  });
}

const key = (target: Element, name: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }),
  );

/** Drives a window the way a user would, without touching its markup. */
export const windowTestUtils = {
  async ready(window: WarWindow): Promise<void> {
    await window.updateComplete;
  },
  setData(window: WarWindow, data: Partial<WarWindowSnapshot>): void {
    window.setState(data);
  },
  read(window: WarWindow): WarWindowSnapshot {
    return window.getState();
  },
  drag(window: WarWindow, dx: number, dy: number): void {
    const box = window.getBounds();
    window.setBounds({ x: box.x + dx, y: box.y + dy }, 'user');
  },
  resize(window: WarWindow, dw: number, dh: number): void {
    const box = window.getBounds();
    window.setBounds(
      { width: box.width + dw, height: box.height + dh },
      'user',
    );
  },
  press(window: WarWindow, name: string, init?: KeyboardEventInit): void {
    key(window, name, init);
  },
};

/** States worth a screenshot and an accessibility check. */
export const windowReferenceStates: readonly {
  name: string;
  properties: Partial<WarWindow>;
}[] = [
  { name: 'default', properties: {} },
  { name: 'modal', properties: { modal: true } },
  { name: 'maximized', properties: { windowState: 'maximized' } },
  { name: 'busy', properties: { busy: true } },
  { name: 'dirty-with-badge', properties: { dirty: true, badge: '3' } },
  { name: 'collapsed', properties: { collapsed: true } },
  { name: 'frameless', properties: { frameless: true } },
  { name: 'high-contrast', properties: { theme: 'high-contrast' } },
  { name: 'resizable-grips', properties: { resizable: true, grips: true } },
];
