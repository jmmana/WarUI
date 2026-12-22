import { stackDividerFlags } from '../../divider/divider-contexts.js';
import type { StackHost } from '../stack-host.js';
import { round } from '../stack-shared.js';
import type { DividerBox } from '../stack-types.js';

/** Box of the divider between two neighbouring items, relative to the items area. */
function measureBox(
  a: DOMRect,
  b: DOMRect,
  outer: DOMRect,
  layout: { horizontal: boolean; rtl: boolean; wrap: boolean },
): DividerBox {
  const sized = a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0;
  if (layout.horizontal) {
    const first = a.left <= b.left ? a : b;
    const second = first === a ? b : a;
    const x = (first.right + second.left) / 2;
    const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    const top = Math.min(a.top, b.top);
    return {
      pos: round(layout.rtl ? outer.right - x : x - outer.left),
      start: round(top - outer.top),
      len: round(Math.max(a.bottom, b.bottom) - top),
      off: layout.wrap && sized && overlap <= 0,
    };
  }
  const first = a.top <= b.top ? a : b;
  const second = first === a ? b : a;
  const y = (first.bottom + second.top) / 2;
  const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  return {
    pos: round(y - outer.top),
    start: 0,
    len: round(outer.width),
    off: layout.wrap && sized && overlap <= 0,
  };
}

/** Measures the gap between neighbouring items; rendering stays purely decorative. */
export function measureDividers(host: StackHost): void {
  const base = host.renderRoot.querySelector<HTMLElement>('.base');
  const boxes: DividerBox[] = [];
  if (base && host.hasDivider()) {
    const items = host.visibleItems();
    const layout = {
      horizontal: host.getAxis().startsWith('row'),
      wrap: host.wrap === true,
      rtl:
        host.ownerDocument.defaultView?.getComputedStyle(base).direction ===
        'rtl',
    };
    const outer = base.getBoundingClientRect();
    for (let i = 0; i + 1 < items.length; i++) {
      const a = items[i]!.getBoundingClientRect();
      const b = items[i + 1]!.getBoundingClientRect();
      boxes.push(measureBox(a, b, outer, layout));
    }
  }
  if (JSON.stringify(boxes) !== JSON.stringify(host.dividerBoxes))
    host.dividerBoxes = boxes;
}

/** Marks the children that draw a divider: visible ones after the first, not at a wrapped line start. */
export function setDividedItems(host: StackHost): void {
  const children = Array.from(host.children).filter(
    (child) => !child.hasAttribute('slot'),
  );
  const horizontal = host.getAxis().startsWith('row');
  const flags = stackDividerFlags(
    children.map((child) => {
      const el = child as HTMLElement;
      const visible =
        !child.hasAttribute('hidden') &&
        el.style?.display !== 'none' &&
        !child.hasAttribute('data-war-empty');
      const line = host.wrap ? (horizontal ? el.offsetTop : el.offsetLeft) : 0;
      return { visible, line };
    }),
  );
  children.forEach((child, i) =>
    child.toggleAttribute('data-war-divided', host.divider && flags[i]!),
  );
}
