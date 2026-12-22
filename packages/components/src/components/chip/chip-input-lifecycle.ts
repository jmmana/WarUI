import { type PropertyValues } from 'lit';
import { enumOr } from '../../base/variants.js';
import { DUPLICATE_MODES } from './chip-input-model.js';
import {
  syncChipInputItems,
  resolveChipInputValidation,
} from './chip-input-items.js';
import type { WarChipInputHost } from './chip-input-host.js';

/** Sync chip input before update. */
export function syncChipInputBeforeUpdate(
  host: WarChipInputHost,
  changed: PropertyValues,
): void {
  if (changed.has('duplicates'))
    host.duplicates = enumOr(host.duplicates, DUPLICATE_MODES, 'reject');
  if (changed.has('value') && host.value !== host.syncedValue)
    syncChipInputItems(host, host.value);
  if (changed.has('validator') && !changed.has('value')) {
    for (const item of host.items) item.error = undefined;
    for (const item of host.items) resolveChipInputValidation(host, item);
  }
}

/** Focus chip input after update. */
export function focusChipInputAfterUpdate(
  host: WarChipInputHost,
  changed: PropertyValues,
): void {
  if (changed.has('editingId') && host.editingId !== undefined) {
    const edit =
      host.renderRoot.querySelector<HTMLInputElement>('input[part="edit"]');
    edit?.focus();
    edit?.select();
  }
  const run = host.afterRender;
  host.afterRender = undefined;
  run?.();
}
