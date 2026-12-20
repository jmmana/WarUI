import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { getMultiSelectHost } from './multi-select-host.js';
import { groupOffsets, scrollToGroup } from './multi-select-virtual-scroll.js';
import { checkScrollEnd } from './multi-select-virtual-scroll.js';
import { paintTo } from './multi-select-virtual-scroll.js';
import { virtualActive, virtualGroups, axis, measureOption, measureRendered, onScroll, scrollToOption, afterOpenScroll, revealActive } from './multi-select-virtual-scroll.js';
import { MultiSelectBaseValidation } from './multi-select-base-validation.js';

export class MultiSelectBaseVirtualScroll extends MultiSelectBaseValidation {
  /** Top offset in px of every group in the list, from itemHeight and groupHeaderHeight (F24). */
  groupOffsets(): ReadonlyMap<string, number> { return groupOffsets(getMultiSelectHost(this)); }

  /** Scrolls the list so the group header is at the top; false for an unknown key. */
  scrollToGroup(key: string): boolean { return scrollToGroup(getMultiSelectHost(this), key); }

  private checkScrollEnd(): void { checkScrollEnd(getMultiSelectHost(this)); }

  /** Applies the drag state to the options between the start and `to`, undoing those left behind (A13-F06). */
  private paintTo(to: number): void { paintTo(getMultiSelectHost(this), to); }

  private get virtualActive(): boolean { return virtualActive(getMultiSelectHost(this)); }

  private get virtualGroups(): boolean { return virtualGroups(getMultiSelectHost(this)); }

  private axis(): VirtualAxis { return axis(getMultiSelectHost(this)); }

  /** Records the real height of a rendered row and keeps the scroll position anchored (A09-F25). */
  measureOption(index: number, size: number): void { measureOption(getMultiSelectHost(this), index, size); }

  private measureRendered(): void { measureRendered(getMultiSelectHost(this)); }

  private readonly onScroll = (event: Event): void => onScroll(getMultiSelectHost(this), event);

  /** Scrolls to an option by committed value or result index; resolves true when it exists (F07). */
  scrollToOption(target: unknown, align: 'start' | 'center' | 'end' | 'nearest' = 'nearest',): Promise<boolean> { return scrollToOption(getMultiSelectHost(this), target, align); }

  private afterOpenScroll(): void { afterOpenScroll(getMultiSelectHost(this)); }

  private revealActive(): void { revealActive(getMultiSelectHost(this)); }
}
