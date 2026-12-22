import { name, pageText, isOff, renderEllipsis, slots, slotClass, slotStyle, renderContent, renderItem } from './pagination-render-items.js';
import { getPaginationHost } from './pagination-host.js';
import { type WarPaginationItem } from './pagination-items.js';
import { onKeydown, jump } from './pagination-navigation.js';
import { loadMore, watchSentinel } from './pagination-loading.js';
import { type WarPaginationVariant } from './pagination-types.js';
import { renderMore, renderInfo, renderSize, renderJumper, render } from './pagination-render.js';
import { number, noun, formatInfoText, announce } from './pagination-locale.js';
import { PaginationUpdateBase } from './pagination-base-update.js';

/** Holds the item, info, jumper and render members of the pagination. */
export class PaginationRenderBase extends PaginationUpdateBase {
  /** The canonical name: ready, nodeToggle, selectionChange, ... */
  protected name(): string { return name(getPaginationHost(this)); }

  protected pageText(page: number): string { return pageText(getPaginationHost(this), page); }

  /** Whether a control is unavailable on the current page. */
  protected isOff(item: WarPaginationItem): boolean { return isOff(getPaginationHost(this), item); }

  protected renderEllipsis(item: WarPaginationItem) { return renderEllipsis(getPaginationHost(this), item); }

  /** Slot names that apply to a control. */
  protected slots(item: WarPaginationItem, current: boolean): string[] { return slots(getPaginationHost(this), item, current); }

  /** Extra class names for a control, from `classNames`. */
  protected slotClass(item: WarPaginationItem, current: boolean) { return slotClass(getPaginationHost(this), item, current); }

  /** Extra inline styles for a control, from `partStyles`. */
  protected slotStyle(item: WarPaginationItem, current: boolean) { return slotStyle(getPaginationHost(this), item, current); }

  /** Content of one control: custom render, number, dot or glyph. */
  protected renderContent(item: WarPaginationItem, current: boolean) { return renderContent(getPaginationHost(this), item, current); }

  /** Renders one item row of a list. */
  protected renderItem(item: WarPaginationItem) { return renderItem(getPaginationHost(this), item); }

  protected onKeydown(event: KeyboardEvent): void { onKeydown(getPaginationHost(this), event); }

  /**
   * Loads the next page and keeps the ones already shown.
   * @exception sync-public-contract Synchronous element member; callers: pagination-loading.ts, pagination-render.ts.
   */
  loadMore(): boolean { return loadMore(getPaginationHost(this)); }

  /** Watches the sentinel element that triggers loading more. */
  protected watchSentinel(): void { watchSentinel(getPaginationHost(this)); }

  protected renderMore(variant: WarPaginationVariant) { return renderMore(getPaginationHost(this), variant); }

  protected number(value: number): string { return number(getPaginationHost(this), value); }

  protected noun(count: number | undefined): string { return noun(getPaginationHost(this), count); }

  /**
   * The summary text for the current state.
   * @exception sync-public-contract Synchronous element member; callers: pagination-locale.ts, pagination-render.ts.
   */
  get infoText(): string { return formatInfoText(getPaginationHost(this)); }

  /** Queues a message. Ignored while the host is disconnected. */
  protected announce(): void { announce(getPaginationHost(this)); }

  protected renderInfo() { return renderInfo(getPaginationHost(this)); }

  protected renderSize() { return renderSize(getPaginationHost(this)); }

  /**
   * Validates and applies the text typed in the quick jumper.
   * @exception sync-public-contract Synchronous element member; callers: features/jumper.ts, war-pagination.test.ts.
   */
  jump(value: string = getPaginationHost(this).jumpValue): boolean { return jump(getPaginationHost(this), value); }

  protected renderJumper() { return renderJumper(getPaginationHost(this)); }

  override render() { return render(getPaginationHost(this)); }
}
