import { getRatingHost } from './rating-host.js';
import { RatingBaseTheme } from './rating-base-theme.js';

/** Custom icon watching of the rating. */
export abstract class RatingBaseIcon extends RatingBaseTheme {
  /** The first light-DOM child with `slot="icon"`, or `null`. @exception default-path */
  private refreshIcon(): void {
    const host = getRatingHost(this);
    const next =
      [...this.children].find(
        (child) => child.getAttribute('slot') === 'icon',
      ) ?? null;
    if (next !== host.customIcon) host.customIcon = next;
  }


  /** Watches the icon source and refreshes the icon when it changes. @exception default-path */
  private watchIcon(): void {
    const host = getRatingHost(this);
    this.refreshIcon();
    if (typeof MutationObserver !== 'function') return;
    host.iconObserver ??= new MutationObserver(() => this.refreshIcon());
    host.iconObserver.observe(this, {
      childList: true,
      attributes: true,
      attributeFilter: ['slot'],
      subtree: true,
    });
  }
}
