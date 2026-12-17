import type * as Hooks from './features/hooks.js';
import type { WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem } from '../dropdown/dropdown-model.js';
import { WarMenuItem } from './war-menu-item.js';
import type { WarSplitButtonTrackDetail } from './split-button-types.js';
import { asSplitButton, type SplitButtonHost } from './split-button-host.js';
import type { WarSplitButton } from './war-split-button.js';

/** Executes track for WarSplitButton. */
export function track(host: SplitButtonHost, type: WarSplitButtonTrackDetail['type'], id: string): void {
  const detail = { type, id };
  host.fire('track', detail);
  host.feature<typeof Hooks>('hooks')?.track(asSplitButton(host), detail);
}

/** Executes failed for WarSplitButton. */
export function failed(host: SplitButtonHost, id: string, error: unknown): void {
  host.fire('action-error', { id, error: String(error) });
  host.feature<typeof Hooks>('hooks')?.failed(asSplitButton(host), id, error);
}

/** Executes completed for WarSplitButton. */
export function completed(host: SplitButtonHost, id: string): void {
  host.fire('action-complete', { id });
  host.feature<typeof Hooks>('hooks')?.completed(asSplitButton(host), id);
}

/** Executes declarative for WarSplitButton. */
export function declarative(host: SplitButtonHost): WarDropdownItem[] {
  return (host.declarativeCache ??= [...host.children]
    .filter((child): child is WarMenuItem => child instanceof WarMenuItem)
    .map((child) => {
      const label = child.label || child.textContent?.trim() || '';
      return {
        id: child.itemId || label,
        label,
        icon: child.icon,
        shortcut: child.shortcut,
        description: child.description,
        badge: child.badge,
        disabled: child.disabled,
        destructive: child.destructive,
        confirmMessage: child.confirmMessage,
      };
    }));
}

/** Computes selectedItem for WarSplitButton. */
export function selectedItem(host: SplitButtonHost): WarDropdownItem | undefined {
  const id = host.selectedItemId || host.defaultAction;
  return id ? findItem(host.source, id) : undefined;
}

/** Computes primaryText for WarSplitButton. */
export function primaryText(host: SplitButtonHost): string {
  return host.selectedItem?.label ?? host.label;
}

/** Executes runPrimary for WarSplitButton. */
export async function runPrimary(host: SplitButtonHost): Promise<void> {
  if (host.disabled || host.busy) return;
  if (host.open) void host.hide('action');
  const item = host.selectedItem;
  const id = item?.id ?? '';
  if (!host.fire('click', { id }, true)) return;
  host.track('primary', id);
  if (item) return host.activateItem(item);
  const form = host.closest('form');
  if (host.type === 'submit') form?.requestSubmit();
  else if (host.type === 'reset') form?.reset();
  await host.run(id, host.primaryAction);
}

/** Executes run for WarSplitButton. */
export async function run(host: SplitButtonHost, id: string, action?: () => unknown): Promise<void> {
  if (!action) return;
  try {
    const result = action();
    if (result instanceof Promise) {
      host.busy = true;
      await result;
    }
    host.completed(id);
  } catch (error) {
    host.failed(id, error);
  } finally {
    host.busy = false;
  }
}
