import { type PropertyValues } from 'lit';

import { devWarn, isDevMode } from '../../base/dev-warn.js';

import { syncChipLocale } from './chip-locale.js';
import { syncChipObservers } from './chip-runtime.js';
import { getChipHealth } from './chip-faults.js';
import {
  syncChipStates,
  isChipInvalid,
  isChipInteractive,
} from './chip-state.js';
import { getChipAccessibleName } from './chip-a11y.js';
import { emitChipAnnouncement, formatChipVerbose } from './chip-announce.js';

import type { WarChipHost } from './chip-host.js';
import { WarChip } from './war-chip.js';

/** Sync the outside click and outside pointer listeners with the open menu and tooltip. */
function syncChipOutsideListeners(
  host: WarChipHost,
  changed: PropertyValues,
): void {
  if (changed.has('menuOpen')) {
    host.ownerDocument.removeEventListener('click', host.handleOutsideClick);
    if (host.menuOpen)
      host.ownerDocument.addEventListener('click', host.handleOutsideClick);
  }
  if (changed.has('tooltipOpen')) {
    host.ownerDocument.removeEventListener(
      'pointerdown',
      host.handleOutsideTooltip,
    );
    if (host.tooltipOpen && host.touchTooltipOpen) {
      host.ownerDocument.addEventListener(
        'pointerdown',
        host.handleOutsideTooltip,
      );
    }
  }
}

/** Warn in development when an interactive chip has no accessible name. */
function emitChipLabelWarning(
  host: WarChipHost,
  changed: PropertyValues,
): void {
  if (
    (changed.has('label') ||
      changed.has('clickable') ||
      changed.has('variant') ||
      changed.has('ariaLabelText') ||
      changed.has('ariaLabelledbyIds')) &&
    (isChipInteractive(host) || host.variant === 'input') &&
    !getChipAccessibleName(host)
  ) {
    devWarn(
      'war-chip',
      'an interactive chip requires a label or text content as its accessible name.',
      WarChip.development || isDevMode(),
    );
  }
}

/** Sync chip after update. */
export function syncChipAfterUpdate(
  host: WarChipHost,
  changed: PropertyValues,
): void {
  host.toggleAttribute('data-invalid', isChipInvalid(host));
  const invalid = isChipInvalid(host);
  if (host.wasInvalid !== undefined && invalid && !host.wasInvalid)
    emitChipAnnouncement(
      host,
      formatChipVerbose(host, `${getChipAccessibleName(host)} is invalid`),
    );
  host.wasInvalid = invalid;
  syncChipOutsideListeners(host, changed);
  if (
    changed.has('menu') &&
    host.menu &&
    !host.hasMenuContent &&
    !hasChipSlottedMenu(host)
  ) {
    devWarn(
      'war-chip',
      'the menu attribute needs content in the menu slot; no actions button is shown.',
      WarChip.development || isDevMode(),
    );
  }
  syncChipStates(host);
  syncChipLocale(host);
  host.setAttribute('data-health', getChipHealth(host));
  host.toggleAttribute('data-compact', host.compact);
  host.toggleAttribute('data-no-animate', !host.animated);
  if (
    changed.has('lazyParts') ||
    changed.has('resizeMode') ||
    changed.has('minSize') ||
    changed.has('partsReady')
  ) {
    syncChipObservers(host);
  }
  emitChipLabelWarning(host, changed);
}

/** Has chip slotted menu. */
export function hasChipSlottedMenu(host: WarChipHost): boolean {
  return [...host.children].some((child) => child.slot === 'menu');
}
