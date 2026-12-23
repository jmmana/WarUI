import { type PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import type { WarChip } from './war-chip.js';
import {
  SELECTION_MODES,
  MAX_SKELETONS,
  ITEM_FIELDS,
  type ChipGroupRow,
  parseChipGroupCount,
  getChipGroupText,
} from './chip-group-model.js';
import {
  resolveChipGroupValue,
  parseChipGroupItems,
} from './chip-group-items.js';
import { applyChipGroupRoving } from './chip-group-handlers.js';
import { parseChipGroupRecents } from './chip-group-recent.js';
import {
  syncChipGroupForm,
  loadChipGroupPersisted,
  syncChipGroupStorage,
} from './chip-group-form.js';
import { syncChipGroupScroller } from './chip-group-scroll.js';
import type { WarChipGroup } from './war-chip-group.js';
import type { WarChipGroupHost } from './chip-group-host.js';

/** Pushes group state (selection, disabled, read-only, overflow) into the chips. */
export function syncChipGroupChips(host: WarChipGroupHost): void {
  const chips = host.chips;
  const known = new Set(chips.map((chip) => chip.resolvedValue));
  const selected = new Set(host.value.filter((item) => known.has(item)));
  const limit = host.limit;
  chips.forEach((chip, index) => {
    chip.groupSelectable = host.selectionMode !== 'none';
    chip.groupDisabled = host.disabled;
    chip.groupReadonly = host.readonly;
    chip.groupDisableEmpty = host.disableEmpty;
    if (host.selectionMode !== 'none')
      chip.selected = selected.has(chip.resolvedValue);
    // Item semantics: each chip is a list item that knows its position.
    if (!chip.hasAttribute('role') || chip.hasAttribute('data-war-item')) {
      chip.setAttribute('role', 'listitem');
      chip.setAttribute('data-war-item', '');
    }
    chip.setAttribute('aria-posinset', String(index + 1));
    chip.setAttribute('aria-setsize', String(chips.length));
    chip.toggleAttribute(
      'data-war-overflow',
      limit > 0 && !host.expanded && index >= limit,
    );
  });
  if (host.chipCount !== chips.length) host.chipCount = chips.length;
  applyChipGroupRoving(host);
}

/** Adopts chips that were marked `selected` in markup as the value. */
export function applyChipGroupPreset(host: WarChipGroupHost): void {
  // Chips drawn from data take their selection from `value`: one that is about
  // to be removed must not put its value back.
  const drawn = new Set<WarChip>([...host.itemChips, ...host.recentChips]);
  const preset = host.chips
    .filter((chip) => chip.selected && !drawn.has(chip))
    .map((chip) => chip.resolvedValue);
  if (preset.length > 0) host.value = resolveChipGroupValue(host, preset);
}

/** Creates, updates, reorders and removes the chips that `items` and `recent` describe. */
export function syncChipGroupItems(host: WarChipGroupHost): void {
  const recent = host.recent;
  host.itemChips = syncChipGroupPool(
    host,
    'items',
    host.rows.map((row) => ({
      row,
      apply: (chip: WarChip) => {
        const record = row.record;
        chip.label = row.label;
        chip.value = row.value;
        chip.data = row.data;
        chip.variant = (getChipGroupText(record.variant) ??
          host.itemVariant) as WarChip['variant'];
        const bag = chip as unknown as Record<string, unknown>;
        for (const field of ITEM_FIELDS)
          if (field in record) bag[field] = record[field];
        if ('disabled' in record) chip.disabled = record.disabled === true;
      },
    })),
  );
  host.recentChips = syncChipGroupPool(
    host,
    'recent',
    recent.map((entry) => ({
      row: { value: entry.value } as ChipGroupRow,
      apply: (chip: WarChip) => {
        chip.label = entry.label;
        chip.value = entry.value;
        chip.data = entry.data ?? entry;
        chip.variant = 'input';
        chip.clickable = true;
        chip.pinnable = true;
        chip.pinned = entry.pinned;
      },
    })),
  );
  const managed = [...host.itemChips, ...host.recentChips];
  const set = new Set<Element>(managed);
  const fixed = host.chips.filter((chip) => !set.has(chip));
  let previous: Element | undefined = fixed.at(-1);
  for (const chip of managed) {
    const wanted: Element | null = previous
      ? previous.nextElementSibling
      : host.firstElementChild;
    if (wanted !== chip) host.insertBefore(chip, wanted);
    previous = chip;
  }
}

/** Sync chip group pool. */
export function syncChipGroupPool(
  host: WarChipGroupHost,
  kind: 'items' | 'recent',
  entries: { row: ChipGroupRow; apply: (chip: WarChip) => void }[],
): WarChip[] {
  const old = host.pools[kind];
  const next = new Map<string, WarChip>();
  const seen = new Map<string, number>();
  const result: WarChip[] = [];
  for (const { row, apply } of entries) {
    const occurrence = seen.get(row.value) ?? 0;
    seen.set(row.value, occurrence + 1);
    const key = `${occurrence}:${row.value}`;
    let chip = old.get(key);
    old.delete(key);
    chip ??= host.ownerDocument.createElement('war-chip') as WarChip;
    apply(chip);
    next.set(key, chip);
    result.push(chip);
  }
  for (const stale of old.values()) stale.remove();
  host.pools[kind] = next;
  return result;
}

/** Sync chip group before update. */
export function syncChipGroupBeforeUpdate(
  host: WarChipGroupHost,
  changed: PropertyValues,
): void {
  if (!host.hasUpdated && host.value.length === 0) applyChipGroupPreset(host);
  if (!host.hasUpdated) {
    host.defaults = {
      items: Array.isArray(host.items) ? [...host.items] : [],
      value: Array.isArray(host.value) ? [...host.value] : [],
      recent: Array.isArray(host.recent) ? [...host.recent] : [],
    };
    loadChipGroupPersisted(host);
  }
  parseChipGroupItems(host);
  if (changed.has('recent') || changed.has('maxRecent')) {
    const max = parseChipGroupCount(host.maxRecent, 5);
    host.maxRecent = max > 0 ? max : 5;
    host.recent = parseChipGroupRecents(host, host.recent);
  }
  if (changed.has('selectionMode'))
    host.selectionMode = enumOr(host.selectionMode, SELECTION_MODES, 'none');
  if (changed.has('value')) {
    host.value = Array.isArray(host.value)
      ? host.value.filter((item): item is string => typeof item === 'string')
      : [];
  }
  if (changed.has('maxSelected'))
    host.maxSelected = parseChipGroupCount(host.maxSelected, 0);
  if (changed.has('maxVisible'))
    host.maxVisible = parseChipGroupCount(host.maxVisible, 0);
  if (changed.has('loadingCount'))
    host.loadingCount = parseChipGroupCount(
      host.loadingCount,
      3,
      MAX_SKELETONS,
    );
  if (changed.has('selectionMode') || changed.has('value'))
    host.value = resolveChipGroupValue(host, host.value);
}

/** Sync chip group after update. */
export function syncChipGroupAfterUpdate(
  host: WarChipGroupHost,
  changed: PropertyValues,
): void {
  syncChipGroupItems(host);
  syncChipGroupChips(host);
  if (host.pendingFocus !== undefined) {
    const focusable = host.chips.filter((chip) => chip.focusable);
    focusable[Math.min(host.pendingFocus, focusable.length - 1)]?.focus();
    host.pendingFocus = undefined;
  }
  syncChipGroupForm(host);
  if (
    host.persistReady &&
    (changed.has('items') || changed.has('value') || changed.has('recent'))
  )
    syncChipGroupStorage(host);
  host.persistReady = true;
  if (
    changed.has('selectionMode') &&
    host.selectionMode !== 'none' &&
    !host.label.trim() &&
    !host.hasAttribute('aria-label') &&
    !host.hasAttribute('aria-labelledby')
  ) {
    devWarn(
      'war-chip-group',
      'a selectable chip group needs a label as its accessible name.',
      (host.constructor as typeof WarChipGroup).development || isDevMode(),
    );
  }
  if (host.scrollable) syncChipGroupScroller(host);
  else {
    host.resizeObserver?.disconnect();
    host.resizeObserver = undefined;
  }
}
