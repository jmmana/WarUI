import type { DividerBox, WarStackItemsChangeDetail } from './stack-types.js';
import { round, ROLES } from './stack-shared.js';
import { stackDividerFlags } from '../divider/divider-contexts.js';
import { enumOr } from '../../base/variants.js';
import { isEmptyItem } from './stack-geometry.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseItems } from './stack-base-items.js';

/** Divider measuring and item refreshing of the stack. */
export abstract class WarStackBaseDividers extends WarStackBaseItems {
  /** One entry per divider with its `hidden` state; derived from the visible items. @exception default-path */
  private renderedDividers(): {
    box: DividerBox | undefined;
    hidden: boolean;
  }[] {
    const host = getStackHost(this);
    if (!this.hasDivider()) return [];
    const count = Math.max(0, this.getItemCount() - 1);
    const boxes = host.dividerBoxes;
    const wrapped =
      this.hideDividerOnWrap === true && boxes.some((box) => box.off);
    return Array.from({ length: count }, (_, i) => {
      const box = boxes[i];
      return { box, hidden: wrapped || box?.off === true };
    });
  }
  /** Measures the gap between neighbouring items; rendering stays purely decorative. @exception default-path */
  private measureDividers(): void {
    const host = getStackHost(this);
    const base = this.renderRoot.querySelector<HTMLElement>('.base');
    const boxes: DividerBox[] = [];
    if (base && this.hasDivider()) {
      const items = host.visibleItems();
      const horizontal = host.getAxis().startsWith('row');
      const outer = base.getBoundingClientRect();
      const rtl = this.ownerDocument.defaultView
        ? this.ownerDocument.defaultView.getComputedStyle(base).direction ===
          'rtl'
        : false;
      for (let i = 0; i + 1 < items.length; i++) {
        const a = items[i]!.getBoundingClientRect();
        const b = items[i + 1]!.getBoundingClientRect();
        const top = Math.min(a.top, b.top);
        const bottom = Math.max(a.bottom, b.bottom);
        const sized =
          a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0;
        if (horizontal) {
          const first = a.left <= b.left ? a : b;
          const second = first === a ? b : a;
          const x = (first.right + second.left) / 2;
          const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          boxes.push({
            pos: round(rtl ? outer.right - x : x - outer.left),
            start: round(top - outer.top),
            len: round(bottom - top),
            off: this.wrap === true && sized && overlap <= 0,
          });
        } else {
          const first = a.top <= b.top ? a : b;
          const second = first === a ? b : a;
          const y = (first.bottom + second.top) / 2;
          const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          boxes.push({
            pos: round(y - outer.top),
            start: 0,
            len: round(outer.width),
            off: this.wrap === true && sized && overlap <= 0,
          });
        }
      }
    }
    if (JSON.stringify(boxes) !== JSON.stringify(host.dividerBoxes))
      host.dividerBoxes = boxes;
  }
  /** Marks placeholder children that render nothing and emits `war-items-change` when the count changed. */
  /** Marks the children that draw a divider: visible ones after the first, not at a wrapped line start. @exception default-path */
  private markDividers(): void {
    const host = getStackHost(this);
    const children = Array.from(this.children).filter(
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
        const line = this.wrap
          ? horizontal
            ? el.offsetTop
            : el.offsetLeft
          : 0;
        return { visible, line };
      }),
    );
    children.forEach((child, i) =>
      child.toggleAttribute('data-war-divided', this.divider && flags[i]!),
    );
  }
  /** Refresh items, run by the default mount. @exception default-path */
  private refreshItems(notify = true): void {
    const host = getStackHost(this);
    const auto =
      this.isolateBidi !== false &&
      this.getAttribute('dir')?.trim().toLowerCase() === 'auto';
    const list =
      enumOr(
        String(this.ariaRole ?? '')
          .trim()
          .toLowerCase(),
        ROLES,
        undefined,
      ) === 'list';
    for (const child of Array.from(this.children)) {
      if (child.hasAttribute('slot')) continue;
      const empty = isEmptyItem(child);
      if (empty !== child.hasAttribute('data-war-empty'))
        child.toggleAttribute('data-war-empty', empty);
      // dir="auto" on the stack: every item resolves its own direction.
      if (auto && !child.hasAttribute('dir')) {
        child.setAttribute('dir', 'auto');
        child.setAttribute('data-war-bidi', '');
      } else if (!auto && child.hasAttribute('data-war-bidi')) {
        child.removeAttribute('dir');
        child.removeAttribute('data-war-bidi');
      }
      // role="list" needs listitem children; roles the author set stay.
      if (list && !child.hasAttribute('role')) {
        child.setAttribute('role', 'listitem');
        child.setAttribute('data-war-listitem', '');
      } else if (!list && child.hasAttribute('data-war-listitem')) {
        child.removeAttribute('role');
        child.removeAttribute('data-war-listitem');
      }
    }
    this.markDividers();
    const previousCount = host.itemCount;
    const count = this.getItemCount();
    host.itemCount = count;
    this.requestUpdate();
    // Order, visibility or size may have changed without a count change.
    if (this.hasDivider()) this.requestUpdate();
    if (notify && count !== previousCount)
      this.emit<WarStackItemsChangeDetail>('items-change', {
        count,
        previousCount,
      });
  }
}
