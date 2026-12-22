import { getChipSafeUrl } from '../chip/chip-url.js';
import type {
  WarCommandItem,
  WarCommandSelectDetail,
} from './command-palette-types.js';

/**
 * Announces the chosen item; unless a listener cancels, closes the palette and
 * follows the item's link when it is safe.
 */
export function handleSelection(
  host: HTMLElement,
  dialog: HTMLDialogElement,
  item: WarCommandItem,
  query: string,
): void {
  const event = new CustomEvent<WarCommandSelectDetail>('war-select', {
    detail: { item, query },
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  if (!host.dispatchEvent(event)) return;
  dialog.close();
  const url = getChipSafeUrl(item.href, host.ownerDocument);
  if (url) host.ownerDocument.defaultView?.open(url, '_self');
}
