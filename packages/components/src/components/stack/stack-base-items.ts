import { FOCUSABLE, type Preset, PRESETS } from './stack-shared.js';
import { type WarStackVariant, STACK_VARIANTS, type WarStackDividerInset, DIVIDER_INSETS } from './stack-types.js';
import { enumOr } from '../../base/variants.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseLifecycle } from './stack-base-lifecycle.js';

/** Item queries, focus helpers and variant presets of the stack. */
export abstract class WarStackBaseItems extends WarStackBaseLifecycle {
  /** Items that take space: no `slot`, not `hidden`, not `display: none`, not empty placeholders. @exception default-path */
  private visibleItems(): HTMLElement[] {
    const items: HTMLElement[] = [];
    for (const child of Array.from(this.children)) {
      if (child.hasAttribute('slot')) continue;
      const style = (child as HTMLElement).style;
      if (child.hasAttribute('hidden') || style?.display === 'none') continue;
      if (child.hasAttribute('data-war-empty')) continue;
      items.push(child as HTMLElement);
    }
    return items;
  }
  private focusTargets(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (item) =>
        !item.matches(':disabled') &&
        !item.closest('[hidden],[data-war-empty],[inert]') &&
        (item.closest('war-stack') as unknown) === this,
    );
  }
  /** Moves focus to the first focusable item in DOM order; returns false when there is none. */
  focusFirst(): boolean {
    const target = this.focusTargets()[0];
    target?.focus();
    return target !== undefined;
  }
  /** Moves focus to the last focusable item in DOM order; returns false when there is none. */
  focusLast(): boolean {
    const target = this.focusTargets().at(-1);
    target?.focus();
    return target !== undefined;
  }
  /** Number of items in the stack; children with `hidden`, `display: none` or no content take no space and are not counted. @exception default-path */
  getItemCount(): number {
    return this.visibleItems().length;
  }
  /** Resolved layout variant. @exception default-path */
  getVariant(): WarStackVariant {
    return enumOr(this.variant, STACK_VARIANTS, 'plain');
  }
  /** Resolved divider inset mode. @exception default-path */
  getDividerInset(): WarStackDividerInset {
    return enumOr(this.dividerInset, DIVIDER_INSETS, 'none');
  }
  /** Whether dividers are on: an explicit `divider` wins over the variant preset. @exception default-path */
  hasDivider(): boolean {
    return this.preset('divider', this.divider === true);
  }
  /** Number of dividers that are currently shown (`n - 1` for `n` items, none while hidden on wrap). */
  getDividerCount(): number {
    const host = getStackHost(this);
    return host.renderedDividers().filter((box) => !box.hidden).length;
  }
  /** Preset, run by the default mount. @exception default-path */
  private preset<T>(name: keyof Preset, value: T): T {
    const host = getStackHost(this);
    if (host.explicit.has(name)) return value;
    const preset = PRESETS[this.getVariant()][name];
    return (preset as unknown as T | undefined) ?? value;
  }
}
