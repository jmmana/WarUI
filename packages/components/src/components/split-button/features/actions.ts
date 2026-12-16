/**
 * Guards and filters of menu entries, and the promoted entry.
 * Roadmap IDs: none in source (onBeforeSelect, confirmAction, visibleWhen,
 * context, promoteOnSelect).
 */
import type { WarDropdownItem } from '../../dropdown/war-dropdown.js';
import type { WarSplitButton } from '../war-split-button.js';

export function visible(host: WarSplitButton, item: WarDropdownItem): boolean {
  return host.visibleWhen?.(item, host.context) !== false;
}

/** False when the entry must not run (declined confirmation or guard). */
export async function allow(
  host: WarSplitButton,
  found: WarDropdownItem,
): Promise<boolean> {
  if (
    found.confirmMessage &&
    !(await (host.confirmAction
      ? host.confirmAction(found.confirmMessage, found)
      : (host.ownerDocument.defaultView?.confirm(found.confirmMessage) ??
        false)))
  )
    return false;
  return !host.onBeforeSelect || (await host.onBeforeSelect(found));
}

export function promote(host: WarSplitButton, found: WarDropdownItem): void {
  if (
    host.promoteOnSelect &&
    found.type !== 'checkbox' &&
    found.type !== 'radio'
  )
    host.selectedItemId = found.id;
}
