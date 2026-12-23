import {
  PERSIST_VERSION,
  type WarChipRecent,
  type WarChipStorage,
  isChipGroupRecord,
} from './chip-group-model.js';
import {
  getChipGroupActiveValues,
  emitChipGroupEvent,
} from './chip-group-items.js';
import type { WarChipGroupHost } from './chip-group-host.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Sync chip group form. */
export function syncChipGroupForm(host: WarChipGroupHost): void {
  if (!host.internals) return;
  if (host.disabled || host.formDisabled || !host.name) {
    setInternalsFormValue(host.internals, null);
    return;
  }
  const data = new FormData();
  for (const value of getChipGroupActiveValues(host))
    data.append(host.name, value);
  setInternalsFormValue(host.internals, data);
}

/** Reset chip group form. */
export function applyChipGroupFormReset(host: WarChipGroupHost): void {
  host.items = [...host.defaults.items];
  host.recent = [...host.defaults.recent];
  host.value = [...host.defaults.value];
  emitChipGroupEvent(host, 'items-change', {
    items: [...host.items],
    reason: 'reset',
  });
}

/** Restore chip group form state. */
export function applyChipGroupFormState(
  host: WarChipGroupHost,
  state: string | File | FormData | null,
): void {
  if (!(state instanceof FormData) || !host.name) return;
  const values = state
    .getAll(host.name)
    .filter((value): value is string => typeof value === 'string');
  if (host.selectionMode !== 'none') host.value = values;
  else if (host.items.length === 0 && host.chips.length === 0)
    host.items = values;
}

/** Get chip group store. */
export function getChipGroupStore(
  host: WarChipGroupHost,
): WarChipStorage | undefined {
  if (host.storage !== undefined) return host.storage ?? undefined;
  try {
    return host.ownerDocument.defaultView?.localStorage;
  } catch {
    return undefined; // storage blocked, for example in private mode
  }
}

/** Restore chip group persisted. */
export function loadChipGroupPersisted(host: WarChipGroupHost): void {
  const key = host.persistKey;
  if (!key) return;
  try {
    const raw = getChipGroupStore(host)?.getItem(key);
    if (!raw) return;
    const data: unknown = JSON.parse(raw);
    if (!isChipGroupRecord(data) || data.version !== PERSIST_VERSION) return;
    if (
      Array.isArray(data.value) &&
      data.value.every((item) => typeof item === 'string')
    )
      host.value = data.value;
    if (Array.isArray(data.items)) host.items = data.items as unknown[];
    if (Array.isArray(data.recent))
      host.recent = data.recent as WarChipRecent[];
  } catch {
    /* unreadable or foreign data: keep the initial state */
  }
}

/** Persist chip group. */
export function syncChipGroupStorage(host: WarChipGroupHost): void {
  const key = host.persistKey;
  if (!key) return;
  try {
    getChipGroupStore(host)?.setItem(
      key,
      JSON.stringify({
        version: PERSIST_VERSION,
        items: host.items,
        value: host.value,
        recent: host.recent,
      }),
    );
  } catch {
    /* storage full, blocked or the data is not serialisable */
  }
}

/** Forgets what `persist-key` stored. */
export function applyChipGroupPersistedClear(host: WarChipGroupHost): void {
  const key = host.persistKey;
  if (!key) return;
  try {
    getChipGroupStore(host)?.removeItem(key);
  } catch {
    /* storage blocked */
  }
}

/** Focuses the active chip, or the first one that can take focus. Does nothing before the chips exist. */
export function focusChipGroup(
  host: WarChipGroupHost,
  options?: FocusOptions,
): void {
  const focusable = host.chips.filter((chip) => chip.focusable);
  const target =
    host.activeChip && focusable.includes(host.activeChip)
      ? host.activeChip
      : focusable[0];
  if (target) target.focus(options);
}
