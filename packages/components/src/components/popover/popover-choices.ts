import type { PopoverHost } from './popover-host.js';
import type { WarPopoverAction, WarPopoverItem } from './popover-types.js';

/** Selects an item and closes, unless the item is disabled. */
export function handleItemChoice(host: PopoverHost, item: WarPopoverItem): void {
  if (item.disabled) return;
  host.value = item.id;
  host.fire('select', { id: item.id });
  void host.hide('select');
}

/** Fires and runs a footer action; a failed run shows as the popover error. */
export function handleFooterAction(host: PopoverHost, action: WarPopoverAction): void {
  host.fire('action', { id: action.id });
  void Promise.resolve()
    .then(() => action.run?.())
    .then(() => {
      if (!action.keepOpen) void host.hide('action');
    })
    .catch((error: unknown) => {
      host.error = String(error);
      host.fire('error', { error: String(error) });
    });
}

/** Fires `confirm` or `cancel` and closes with that reason. */
export function closeWithAnswer(
  host: PopoverHost,
  answer: 'confirm' | 'cancel',
): void {
  host.fire(answer, undefined);
  void host.hide(answer);
}
