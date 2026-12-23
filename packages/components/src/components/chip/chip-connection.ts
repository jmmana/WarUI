import { syncChipObservers, closeChipObservers } from './chip-runtime.js';
import { featureModule } from '../../base/features.js';
import type * as Announce from './features/announce.js';
import {
  hasChipSlottedTooltip,
  closeChipTooltipTimer,
} from './chip-tooltip.js';
import { closeChipRemoveTimer } from './chip-removal.js';
import type { WarChipHost } from './chip-host.js';

/** Sync chip connection. */
export function syncChipConnection(host: WarChipHost): void {
  host.disposables.add(() => closeChipObservers(host));
  host.disposables.add(() => {
    if (host.announceTimer !== undefined)
      featureModule<typeof Announce>(host, 'announce')?.syncChipAnnouncements(
        host,
      );
  });
  host.addEventListener('click', host.handleMenuClick);
  host.addEventListener('keydown', host.handleMenuKeydown);
  host.hasSlottedTooltipContent = hasChipSlottedTooltip(host);
  host.disposables.add(() => {
    host.removeEventListener('click', host.handleMenuClick);
    host.removeEventListener('keydown', host.handleMenuKeydown);
  });
  syncChipObservers(host);
}

/** Close chip connection. */
export function closeChipConnection(host: WarChipHost): void {
  host.ownerDocument.removeEventListener('click', host.handleOutsideClick);
  host.ownerDocument.removeEventListener(
    'pointerdown',
    host.handleOutsideTooltip,
  );
  closeChipTooltipTimer(host);
  closeChipRemoveTimer(host);
  closeChipObservers(host);
  host.menuOpen = false;
  host.tooltipOpen = false;
  host.touchTooltipOpen = false;
}
