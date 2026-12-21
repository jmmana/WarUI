import type { WarAnchorItem } from './anchor-model.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseLocale } from './anchor-base-locale.js';

/** Follow-active and keyboard handling of the anchor.
 *
 * @csspart nav - The landmark.
 * @csspart list - The list.
 * @csspart link - One link.
 * @csspart progress - Reading progress bar.
 * @fires {CustomEvent<WarAnchorChangeDetail>} war-change - The active section changed.
 * @fires {CustomEvent<string>} war-value-change - The new `value`, for two-way binding.
 * @fires {CustomEvent<WarAnchorChangeDetail>} war-active-change - Same as `war-change`.
 * @fires {CustomEvent<WarAnchorNavigateDetail>} war-navigate - A link was chosen; cancel it to route yourself.
 * @fires {CustomEvent<{count: number}>} war-ready - The first list was built.
 * @fires {CustomEvent<{id: string, error: string}>} war-error - A target is missing or loading failed.
 * @fires {CustomEvent<{type: string, id: string}>} war-interaction - Local usage record; nothing is sent.
 */
export abstract class AnchorBaseHandlers extends AnchorBaseLocale {
  private applyFollow(event: MouseEvent, item: WarAnchorItem, href: string): void {
    const host = getAnchorHost(this);
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    host.applyInteraction('click', item.id);
    if (!host.emitValue('navigate', { id: item.id, href }, true)) {
      event.preventDefault();
      return;
    }
    // New tabs, other pages and modified clicks stay with the browser.
    if (
      item.external ||
      !href.startsWith('#') ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      host.routerMode === 'none'
    )
      return;
    event.preventDefault();
    if (host.updateHash)
      host.view?.history[
        host.historyMode === 'push' ? 'pushState' : 'replaceState'
      ](host.view.history.state, '', href);
    void this.goTo(item.id);
  }

  /** Handles the keyboard keys of the list, including the custom keymap. @exception default-path */
  private readonly applyKeys = (event: KeyboardEvent): void => {
    const host = getAnchorHost(this);
    const custom = host.keymap?.[event.key];
    if (custom) {
      event.preventDefault();
      custom();
      return;
    }
    const links = [
      ...this.renderRoot.querySelectorAll<HTMLElement>('[part~="link"]'),
    ];
    const at = links.indexOf(event.composedPath()[0] as HTMLElement);
    if (at < 0) return;
    const horizontal = host.orientation === 'horizontal';
    const rtl = this.direction === 'rtl';
    const next = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    const back = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
    const to =
      event.key === next
        ? at + 1
        : event.key === back
          ? at - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? links.length - 1
              : -1;
    if (!links[to]) return;
    event.preventDefault();
    links[to].focus();
  };
}
