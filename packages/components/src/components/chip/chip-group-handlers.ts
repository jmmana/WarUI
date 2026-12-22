import type { WarChip } from './war-chip.js';
import { isChipGroupChip } from './chip-group-model.js';
import {
  resolveChipGroupValue,
  applyChipGroupRemoveAt,
  emitChipGroupEvent,
  syncChipGroupFilters,
} from './chip-group-items.js';
import {
  applyChipGroupRecentRemove,
  applyChipGroupRecentPin,
} from './chip-group-recent.js';
import type { WarChipGroupHost } from './chip-group-host.js';

/**
 * Arrow keys move focus between chips along the reading direction of the
 * focused chip: in right-to-left text ArrowLeft goes to the next chip.
 * With `roving` set, `handleRovingKeydown` takes over instead.
 */
export function handleChipGroupKeydown(
  host: WarChipGroupHost,
  event: KeyboardEvent,
): void {
  const { key } = event;
  if (
    host.roving ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)
  )
    return;
  const source = event.target;
  if (
    !(source instanceof HTMLElement) ||
    source.localName !== 'war-chip' ||
    source.parentElement !== host
  )
    return;
  const chips = host.chips.filter(
    (chip) => !chip.hasAttribute('data-war-overflow') && chip.focusableControl,
  );
  const index = chips.indexOf(source as WarChip);
  if (index < 0) return;
  let next: number;
  if (key === 'Home') next = 0;
  else if (key === 'End') next = chips.length - 1;
  else {
    const forward =
      (key === 'ArrowRight') ===
      ((source as WarChip).resolvedDirection === 'ltr');
    next = index + (forward ? 1 : -1);
  }
  const target = chips[next];
  if (!target || target === source) return;
  event.preventDefault();
  target.focusableControl?.focus();
}

/** Handle chip group change. */
export function handleChipGroupChange(
  host: WarChipGroupHost,
  event: Event,
): void {
  const chip = event.target;
  if (!(chip instanceof HTMLElement) || chip.parentElement !== host) return;
  if (chip.localName !== 'war-chip') return;
  const { selected, value } = (
    event as CustomEvent<{
      selected: boolean;
      value: string;
    }>
  ).detail;
  const mode = host.selectionMode;
  if (mode === 'none' || host.disabled || host.readonly) {
    event.preventDefault();
    return;
  }
  let next: string[];
  if (mode === 'single') {
    if (!selected && host.required) {
      event.preventDefault();
      return;
    }
    next = selected ? [value] : [];
  } else if (selected) {
    if (host.maxSelected > 0 && host.value.length >= host.maxSelected) {
      event.preventDefault();
      return;
    }
    next = [...host.value, value];
  } else {
    next = host.value.filter((item) => item !== value);
  }
  host.value = resolveChipGroupValue(host, next);
  host.emit('selection-change', { value: [...host.value], mode });
  syncChipGroupFilters(host, 'select');
  host.emitInteraction('select');
}

/** Handle chip group remove. */
export function handleChipGroupRemove(
  host: WarChipGroupHost,
  event: Event,
): void {
  const chip = event.target;
  if (
    !isChipGroupChip(chip) ||
    chip.parentElement !== host ||
    event.defaultPrevented
  )
    return;
  event.stopPropagation();
  const hadFocus = chip.matches(':focus-within');
  const itemIndex = host.itemChips.indexOf(chip);
  if (itemIndex >= 0) {
    applyChipGroupRemoveAt(host, itemIndex, hadFocus);
    return;
  }
  const recentIndex = host.recentChips.indexOf(chip);
  if (recentIndex >= 0) {
    applyChipGroupRecentRemove(host, chip.resolvedValue);
    return;
  }
  // Chips written in markup: report to the host, which decides.
  emitChipGroupEvent(
    host,
    'remove',
    {
      value: chip.resolvedValue,
      label: chip.label,
      data: chip.data,
      index: host.chips.indexOf(chip),
    },
    true,
  );
}

/** Handle chip group pin. */
export function handleChipGroupPin(host: WarChipGroupHost, event: Event): void {
  const chip = event.target;
  if (!isChipGroupChip(chip) || event.defaultPrevented) return;
  if (!host.recentChips.includes(chip)) return;
  const { pinned } = (event as CustomEvent<{ pinned: boolean }>).detail;
  applyChipGroupRecentPin(host, chip.resolvedValue, pinned);
}

/** Handle chip group click. */
export function handleChipGroupClick(
  host: WarChipGroupHost,
  event: Event,
): void {
  const chip = event.target;
  if (!isChipGroupChip(chip) || event.defaultPrevented) return;
  if (!host.recentChips.includes(chip)) return;
  emitChipGroupEvent(host, 'recent-select', {
    value: chip.resolvedValue,
    label: chip.label,
    data: chip.data,
  });
  host.emitInteraction('recent-select');
}

/** Handle chip group focusin. */
export function handleChipGroupFocusin(
  host: WarChipGroupHost,
  event: Event,
): void {
  if (!host.roving) return;
  const chip = getChipGroupEventChip(host, event);
  if (!chip || chip === host.activeChip) return;
  host.activeChip = chip;
  applyChipGroupRoving(host);
}

/** Resolve the index an arrow, Home or End key moves to; undefined for other keys. */
function getChipGroupRovingTarget(
  key: string,
  index: number,
  count: number,
  isRtl: boolean,
): number | undefined {
  switch (key) {
    case 'ArrowRight':
      return index + (isRtl ? -1 : 1);
    case 'ArrowLeft':
      return index + (isRtl ? 1 : -1);
    case 'ArrowDown':
      return index + 1;
    case 'ArrowUp':
      return index - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}

/** Handle chip group roving keydown. */
export function handleChipGroupRovingKeydown(
  host: WarChipGroupHost,
  event: KeyboardEvent,
): void {
  if (
    !host.roving ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return;
  const inMenu = event
    .composedPath()
    .some(
      (node) =>
        node instanceof HTMLElement && node.getAttribute('part') === 'menu',
    );
  const chip = getChipGroupEventChip(host, event);
  if (!chip || inMenu) return;
  const list = host.chips.filter((candidate) => candidate.focusable);
  const index = list.indexOf(chip);
  if (index < 0) return;
  const target = getChipGroupRovingTarget(
    event.key,
    index,
    list.length,
    host.direction === 'rtl',
  );
  if (target === undefined) return;
  let next = target;
  if (next < 0 || next >= list.length)
    next = host.rovingWrap
      ? (next + list.length) % list.length
      : Math.min(Math.max(next, 0), list.length - 1);
  event.preventDefault();
  list[next]?.focus();
}

/** Get chip group event chip. */
export function getChipGroupEventChip(
  host: WarChipGroupHost,
  event: Event,
): WarChip | undefined {
  return event
    .composedPath()
    .find(
      (node): node is WarChip =>
        isChipGroupChip(node) && node.parentElement === host,
    );
}

/** Makes the active chip the only tab stop once every chip has rendered. */
export function applyChipGroupRoving(host: WarChipGroupHost): void {
  const chips = host.chips;
  if (!host.roving) {
    for (const chip of chips) chip.rovingTabStop = true;
    return;
  }
  void Promise.all(chips.map((chip) => chip.updateComplete)).then(() => {
    if (!host.roving) return;
    const focusable = host.chips.filter((chip) => chip.focusable);
    const active =
      host.activeChip && focusable.includes(host.activeChip)
        ? host.activeChip
        : (focusable.find((chip) => chip.selected) ?? focusable[0]);
    host.activeChip = active;
    for (const chip of host.chips) chip.rovingTabStop = chip === active;
  });
}
