import type { DividerBox, WarStackItemsChangeDetail } from './stack-types.js';
import { ROLES } from './stack-shared.js';
import type * as Dividers from './features/dividers.js';
import { enumOr } from '../../base/variants.js';
import { isEmptyItem } from './stack-geometry.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseItems } from './stack-base-items.js';

/** Divider measuring and item refreshing of the stack. */
export abstract class WarStackBaseDividers extends WarStackBaseItems {
  /** One entry per divider with its `hidden` state; derived from the visible items. */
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
  /** Re-reads the children and updates their direction and dividers. */
  private updateItems(notify = true): void {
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
    this.feature<typeof Dividers>('dividers')?.setDividedItems(host);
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
