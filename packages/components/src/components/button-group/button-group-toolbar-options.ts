import { serialize, sameValue } from './group-selection.js';
import type { ParsedShortcut } from './button-group-toolbar-range-shortcuts.js';
import type { WarButtonGroupOption, WarButtonGroupOptionFields } from './button-group-toolbar-patterns.js';

/** Parses a shortcut combo like `Mod+B`, `Ctrl+Shift+1`, or `Alt+K`. */
export function parseShortcutCombo(
  raw: string | null | undefined,
): ParsedShortcut | null {
  if (typeof raw !== 'string') return null;
  const parts = raw
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;

  let mod = false;
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let key = '';

  for (let i = 0; i < parts.length; i++) {
    const token = parts[i]!.toLowerCase();
    if (i < parts.length - 1) {
      if (token === 'mod') mod = true;
      else if (token === 'ctrl' || token === 'control') ctrl = true;
      else if (token === 'meta' || token === 'cmd' || token === 'command')
        meta = true;
      else if (token === 'alt' || token === 'option') alt = true;
      else if (token === 'shift') shift = true;
      else return null;
    } else {
      key = token === 'space' ? ' ' : token;
    }
  }
  if (!key) return null;

  const canonical = joinShortcutCanonical({ mod, ctrl, meta, alt, shift }, key);

  return {
    mod,
    ctrl,
    meta,
    alt,
    shift,
    key,
    canonical,
  };
}

/** Joins the active modifiers and the key into the canonical shortcut text. */
function joinShortcutCanonical(flags: { mod: boolean; ctrl: boolean; meta: boolean; alt: boolean; shift: boolean }, key: string): string {
  const { mod, ctrl, meta, alt, shift } = flags;
  const mods: string[] = [];
  if (mod) mods.push('mod');
  if (ctrl) mods.push('ctrl');
  if (meta) mods.push('meta');
  if (alt) mods.push('alt');
  if (shift) mods.push('shift');
  mods.push(key);
  return mods.join('+');
}


/** True when a KeyboardEvent is part of an active IME composition or dead key. */
export function isImeEvent(event: {
  isComposing?: boolean;
  key?: string;
  keyCode?: number;
}): boolean {
  return (
    Boolean(event.isComposing) ||
    event.key === 'Process' ||
    event.key === 'Dead' ||
    event.keyCode === 229
  );
}


/** Matches a parsed shortcut against a KeyboardEvent across keyboard layouts. */
export function matchesShortcutEvent(
  parsed: ParsedShortcut,
  event: {
    key: string;
    code?: string;
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
    shiftKey?: boolean;
    isComposing?: boolean;
    keyCode?: number;
  },
): boolean {
  if (isImeEvent(event)) return false;

  const hasCtrl = Boolean(event.ctrlKey);
  const hasMeta = Boolean(event.metaKey);
  const hasAlt = Boolean(event.altKey);
  const hasShift = Boolean(event.shiftKey);

  if (parsed.mod) {
    if (!hasCtrl && !hasMeta) return false;
  } else {
    if (hasCtrl !== parsed.ctrl || hasMeta !== parsed.meta) return false;
  }
  if (hasAlt !== parsed.alt || hasShift !== parsed.shift) return false;

  const eventKey = event.key.toLowerCase();
  if (eventKey === parsed.key) return true;

  // Layout resilience: fallback to physical code for Latin letters and digits.
  const code = event.code ?? '';
  if (/^[a-z]$/.test(parsed.key) && code === `Key${parsed.key.toUpperCase()}`) {
    return true;
  }
  if (/^\d$/.test(parsed.key) && code === `Digit${parsed.key}`) {
    return true;
  }
  return false;
}


export interface ShortcutConflict {
  combo: string;
  values: unknown[];
}


/** Detects duplicate normalized shortcut bindings across buttons. */
export function detectShortcutConflicts(
  entries: readonly { shortcut: string; value: unknown }[],
): ShortcutConflict[] {
  const map = new Map<string, unknown[]>();
  for (const entry of entries) {
    const parsed = parseShortcutCombo(entry.shortcut);
    if (!parsed) continue;
    const list = map.get(parsed.canonical) ?? [];
    list.push(entry.value);
    map.set(parsed.canonical, list);
  }
  const conflicts: ShortcutConflict[] = [];
  for (const [combo, values] of map) {
    if (values.length > 1) conflicts.push({ combo, values });
  }
  return conflicts;
}


function normalizeLabel(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}


/** Finds the next enabled button matching a typeahead query, cycling on repeats. */
export function findTypeaheadMatch(
  items: readonly { label: string; disabled: boolean }[],
  rawQuery: string,
  currentIndex: number,
): number {
  const query = normalizeLabel(rawQuery);
  if (!query || items.length === 0) return -1;

  const allSameChar =
    query.length > 1 && [...query].every((ch) => ch === query[0]);
  const search = allSameChar ? query[0]! : query;
  const start =
    allSameChar || query.length === 1
      ? (currentIndex + 1 + items.length) % items.length
      : Math.max(0, currentIndex);

  for (let offset = 0; offset < items.length; offset++) {
    const idx = (start + offset) % items.length;
    const item = items[idx]!;
    if (item.disabled) continue;
    if (normalizeLabel(item.label).startsWith(search)) return idx;
  }
  return -1;
}


// ---- Data-driven rendering (F08) ----

export interface NormalizedOption {
  key: string;
  value: unknown;
  label: string;
  disabled: boolean;
  softDisabled: boolean;
  pressed: boolean | undefined;
  mixed: boolean;
  tooltip: string | undefined;
  badge: string | undefined;
  badgeLabel: string | undefined;
  shortcut: string | undefined;
  href: string | undefined;
  target: string | undefined;
  priority: number | undefined;
  section: boolean;
  ariaCurrent: string | undefined;
  data: unknown;
  duplicate: boolean;
}


function fieldValue(
  item: Record<string, unknown>,
  key: string | undefined,
  fallback: string,
): unknown {
  return item[key || fallback];
}


/**
 * Normalizes an arbitrary options array using optional `fieldMap`, handling
 * empty/invalid inputs and duplicate values safely.
 */
export function normalizeOptions(
  options: readonly WarButtonGroupOption[] | null | undefined,
  fields?: WarButtonGroupOptionFields,
): NormalizedOption[] {
  if (!Array.isArray(options) || options.length === 0) return [];
  const counts = new Map<string, number>();
  const seenValues: unknown[] = [];

  return options
    .filter(
      (entry): entry is WarButtonGroupOption =>
        entry !== null && typeof entry === 'object',
    )
    .map((raw) => {
      const { serialized, occurrence, value, label, record, rawPressed, stringOrUndef, priority, duplicate } = computeRecord(raw, fields, counts, seenValues);

      return {
        key: `${serialized}::${occurrence}`,
        value,
        label,
        disabled: Boolean(fieldValue(record, fields?.disabled, 'disabled')),
        softDisabled: Boolean(
          fieldValue(record, fields?.softDisabled, 'softDisabled'),
        ),
        pressed: typeof rawPressed === 'boolean' ? rawPressed : undefined,
        mixed: Boolean(fieldValue(record, fields?.mixed, 'mixed')),
        tooltip: stringOrUndef(fields?.tooltip, 'tooltip'),
        badge: stringOrUndef(fields?.badge, 'badge'),
        badgeLabel: stringOrUndef(fields?.badgeLabel, 'badgeLabel'),
        shortcut: stringOrUndef(fields?.shortcut, 'shortcut'),
        href: stringOrUndef(fields?.href, 'href'),
        target: stringOrUndef(fields?.target, 'target'),
        priority,
        section: Boolean(fieldValue(record, fields?.section, 'section')),
        ariaCurrent: stringOrUndef(fields?.ariaCurrent, 'ariaCurrent'),
        data: fields?.data ? record[fields.data] : (record.data ?? raw),
        duplicate,
      };
    });
}

/** Computes record for normalizeOptions. */
function computeRecord(raw: WarButtonGroupOption, fields: WarButtonGroupOptionFields | undefined, counts: Map<string, number>, seenValues: unknown[]) {
  const record = raw as Record<string, unknown>;
  const value = fieldValue(record, fields?.value, 'value');
  const rawLabel = fieldValue(record, fields?.label, 'label');
  const label = typeof rawLabel === 'string'
    ? rawLabel
    : rawLabel !== undefined && rawLabel !== null
      ? serialize(rawLabel)
      : serialize(value);
  const serialized = serialize(value) || label;
  const occurrence = counts.get(serialized) ?? 0;
  counts.set(serialized, occurrence + 1);
  const duplicate = seenValues.some((prev) => sameValue(prev, value));
  if (!duplicate) seenValues.push(value);

  const rawPriority = fieldValue(record, fields?.priority, 'priority');
  const priority = typeof rawPriority === 'number' && Number.isFinite(rawPriority)
    ? rawPriority
    : undefined;
  const rawPressed = fieldValue(record, fields?.pressed, 'pressed');

  const stringOrUndef = (k: string | undefined, fallback: string) => {
    const val = fieldValue(record, k, fallback);
    return typeof val === 'string' && val !== '' ? val : undefined;
  };
  return { serialized, occurrence, value, label, record, rawPressed, stringOrUndef, priority, duplicate };
}
