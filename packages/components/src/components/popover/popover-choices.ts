import type { PopoverHost } from './popover-host.js';
import type { WarPopoverItem } from './popover-types.js';

/** Selects an item and closes, unless the item is disabled. */
export function handleItemChoice(
  host: PopoverHost,
  item: WarPopoverItem,
): void {
  if (item.disabled) return;
  host.value = item.id;
  host.fire('select', { id: item.id });
  void host.hide('select');
}
