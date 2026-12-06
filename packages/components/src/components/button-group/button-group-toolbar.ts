/**
 * Pure helpers and DOM integration utilities for WarButtonGroup toolbar patterns,
 * roving focus, typeahead/shortcuts, data-driven options, persistence,
 * responsive toolbar priority rules, analytics-free interaction hooks, and
 * imperative API helpers.
 */

import { sameValue, serialize } from './group-selection.js';

export const PATTERNS = [
  'none',
  'format',
  'segmented',
  'pager',
  'range',
] as const;

export type WarButtonGroupPattern = (typeof PATTERNS)[number];

export const PERSIST_STORAGES = ['local', 'session', 'none'] as const;
export type WarButtonGroupPersistStorage = (typeof PERSIST_STORAGES)[number];

export type WarButtonGroupToolbarState = 'expanded' | 'compact' | 'collapsed';

export type WarButtonGroupInteractionKind =
  | 'action'
  | 'select'
  | 'toggle'
  | 'menu'
  | 'shortcut'
  | 'typeahead'
  | 'roving'
  | 'page'
  | 'range'
  | 'split'
  | 'clear'
  | 'reset';

export interface WarButtonGroupOption {
  value: unknown;
  label?: string;
  disabled?: boolean;
  softDisabled?: boolean;
  pressed?: boolean;
  mixed?: boolean;
  tooltip?: string;
  badge?: string;
  badgeLabel?: string;
  shortcut?: string;
  href?: string;
  target?: string;
  priority?: number;
  section?: boolean;
  ariaCurrent?: string;
  data?: unknown;
  [key: string]: unknown;
}

export interface WarButtonGroupOptionFields {
  value?: string;
  label?: string;
  disabled?: string;
  softDisabled?: string;
  pressed?: string;
  mixed?: string;
  tooltip?: string;
  badge?: string;
  badgeLabel?: string;
  shortcut?: string;
  href?: string;
  target?: string;
  priority?: string;
  section?: string;
  ariaCurrent?: string;
  data?: string;
}

export interface WarButtonGroupSplitItem {
  value: unknown;
  label: string;
  disabled?: boolean;
  shortcut?: string;
  data?: unknown;
}

export interface WarButtonGroupDateRange {
  preset: string | null;
  start: string | null;
  end: string | null;
  valid: boolean;
  label?: string;
  data?: unknown;
}

export interface WarButtonGroupToolbarRule {
  id?: string;
  priority: number;
  minWidth?: number;
  maxWidth?: number;
  collapse?: 'overflow' | 'compact' | 'hide';
}

export interface WarButtonGroupPageChange {
  page: number;
  previousPage: number;
  totalPages: number;
}

export interface WarButtonGroupRangeChange {
  preset: string | null;
  start: string | null;
  end: string | null;
  valid: boolean;
  data: unknown;
}

export interface WarButtonGroupSplitSelect {
  value: unknown;
  label: string;
  remembered: boolean;
}

export interface WarButtonGroupRovingChange {
  index: number;
  value: unknown;
  total: number;
}

export interface WarButtonGroupShortcutEvent {
  key: string;
  combo: string;
  value: unknown;
  index: number;
  kind: 'shortcut' | 'typeahead';
}

export interface WarButtonGroupPersistEvent {
  action: 'load' | 'save' | 'clear';
  key: string;
  ok: boolean;
}

export interface WarButtonGroupToolbarCollapse {
  state: WarButtonGroupToolbarState;
  collapsedGroups: string[];
  availableWidth: number;
}

export interface WarButtonGroupInteraction {
  kind: WarButtonGroupInteractionKind;
  value: string | number | boolean | null;
  values: (string | number | boolean)[];
  index: number;
  pattern: string;
  mode: string;
  source: 'pointer' | 'keyboard' | 'api';
  timestamp: number;
}

export interface ToolbarMessages {
  bold: string;
  italic: string;
  underline: string;
  list: string;
  grid: string;
  pagerPrevious: string;
  pagerNext: string;
  pagerPage: (page: number, count: number) => string;
  rangeDay: string;
  rangeWeek: string;
  rangeMonth: string;
  rangeCustom: string;
}

// ---- Pattern option builders (F01 - F04) ----

/** Default formatting toolbar options (Bold, Italic, Underline) with shortcuts. */
export function defaultFormatOptions(
  messages: Pick<ToolbarMessages, 'bold' | 'italic' | 'underline'>,
): WarButtonGroupOption[] {
  return [
    { value: 'bold', label: messages.bold, shortcut: 'Mod+B' },
    { value: 'italic', label: messages.italic, shortcut: 'Mod+I' },
    { value: 'underline', label: messages.underline, shortcut: 'Mod+U' },
  ];
}

/** Default segmented view switcher options. */
export function defaultSegmentedOptions(
  messages: Pick<ToolbarMessages, 'list' | 'grid'>,
): WarButtonGroupOption[] {
  return [
    { value: 'list', label: messages.list },
    { value: 'grid', label: messages.grid },
  ];
}

export interface PagerItem {
  kind: 'prev' | 'page' | 'ellipsis' | 'next';
  page?: number;
  label: string;
  ariaLabel: string;
  disabled: boolean;
  current: boolean;
}

/** Clamps a numeric value safely into an integer range. */
export function clampPage(page: number, totalPages: number): number {
  const total =
    Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0;
  if (total === 0) return 1;
  const parsed = Number.isFinite(page) ? Math.floor(page) : 1;
  return Math.min(total, Math.max(1, parsed));
}

/**
 * Builds compact pagination items (Previous, numbered pages with ellipsis for
 * large page counts, and Next) while disabling ends safely.
 */
export function buildPagerItems(
  page: number,
  totalPages: number,
  siblingCount: number,
  messages: Pick<ToolbarMessages, 'pagerPrevious' | 'pagerNext' | 'pagerPage'>,
): PagerItem[] {
  const total =
    Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0;
  const current = clampPage(page, total);
  const siblings = Number.isFinite(siblingCount)
    ? Math.max(0, Math.min(5, Math.floor(siblingCount)))
    : 1;

  const items: PagerItem[] = [
    {
      kind: 'prev',
      page: Math.max(1, current - 1),
      label: '‹',
      ariaLabel: messages.pagerPrevious,
      disabled: total === 0 || current <= 1,
      current: false,
    },
  ];

  if (total > 0) {
    const pages = new Set<number>([1, total]);
    for (
      let i = Math.max(1, current - siblings);
      i <= Math.min(total, current + siblings);
      i++
    ) {
      pages.add(i);
    }
    const sorted = [...pages].sort((a, b) => a - b);
    let previous = 0;
    for (const num of sorted) {
      if (num - previous === 2) {
        items.push({
          kind: 'page',
          page: previous + 1,
          label: String(previous + 1),
          ariaLabel: messages.pagerPage(previous + 1, total),
          disabled: false,
          current: previous + 1 === current,
        });
      } else if (num - previous > 2) {
        items.push({
          kind: 'ellipsis',
          label: '…',
          ariaLabel: '…',
          disabled: true,
          current: false,
        });
      }
      items.push({
        kind: 'page',
        page: num,
        label: String(num),
        ariaLabel: messages.pagerPage(num, total),
        disabled: false,
        current: num === current,
      });
      previous = num;
    }
  }

  items.push({
    kind: 'next',
    page: total === 0 ? 1 : Math.min(total, current + 1),
    label: '›',
    ariaLabel: messages.pagerNext,
    disabled: total === 0 || current >= total,
    current: false,
  });

  return items;
}

/** Default quick date range options. */
export function defaultRangeOptions(
  messages: Pick<
    ToolbarMessages,
    'rangeDay' | 'rangeWeek' | 'rangeMonth' | 'rangeCustom'
  >,
): WarButtonGroupOption[] {
  return [
    {
      value: 'day',
      label: messages.rangeDay,
      data: { preset: 'day', days: 1 },
    },
    {
      value: 'week',
      label: messages.rangeWeek,
      data: { preset: 'week', days: 7 },
    },
    {
      value: 'month',
      label: messages.rangeMonth,
      data: { preset: 'month', days: 30 },
    },
    {
      value: 'custom',
      label: messages.rangeCustom,
      data: { preset: 'custom' },
    },
  ];
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseIsoDate(raw: string | null | undefined): Date | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function toIsoDate(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatRangeDisplay(
  start: Date,
  end: Date,
  locale?: string,
): string {
  try {
    const formatter = new Intl.DateTimeFormat(locale || undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const first = formatter.format(start);
    const second = formatter.format(end);
    return first === second ? first : `${first} – ${second}`;
  } catch {
    const first = toIsoDate(start);
    const second = toIsoDate(end);
    return first === second ? first : `${first} – ${second}`;
  }
}

/**
 * Resolves and validates a preset or custom date range. Rejects malformed
 * calendar dates and inverted ranges (`start > end`) with `valid: false`.
 */
export function resolveDateRange(
  preset: string | null | undefined,
  customStart?: string | null,
  customEnd?: string | null,
  referenceDate?: Date,
  locale?: string,
  extraData?: unknown,
): WarButtonGroupDateRange {
  const normalizedPreset =
    typeof preset === 'string' && preset.trim() ? preset.trim() : null;
  if (!normalizedPreset) {
    return {
      preset: null,
      start: null,
      end: null,
      valid: false,
      data: extraData,
    };
  }

  if (normalizedPreset === 'custom') {
    const start = parseIsoDate(customStart);
    const end = parseIsoDate(customEnd);
    if (!start || !end || start.getTime() > end.getTime()) {
      return {
        preset: 'custom',
        start: customStart?.trim() || null,
        end: customEnd?.trim() || null,
        valid: false,
        data: extraData,
      };
    }
    return {
      preset: 'custom',
      start: toIsoDate(start),
      end: toIsoDate(end),
      valid: true,
      label: formatRangeDisplay(start, end, locale),
      data: extraData ?? { preset: 'custom', start: toIsoDate(start), end: toIsoDate(end) },
    };
  }

  const ref = referenceDate && !Number.isNaN(referenceDate.getTime())
    ? new Date(
        Date.UTC(
          referenceDate.getUTCFullYear(),
          referenceDate.getUTCMonth(),
          referenceDate.getUTCDate(),
        ),
      )
    : new Date(
        Date.UTC(
          new Date().getUTCFullYear(),
          new Date().getUTCMonth(),
          new Date().getUTCDate(),
        ),
      );

  const daysBack =
    normalizedPreset === 'day'
      ? 0
      : normalizedPreset === 'week'
        ? 6
        : normalizedPreset === 'month'
          ? 29
          : typeof (extraData as { days?: unknown } | undefined)?.days === 'number'
            ? Math.max(0, Math.floor((extraData as { days: number }).days) - 1)
            : null;

  if (daysBack === null) {
    return {
      preset: normalizedPreset,
      start: null,
      end: null,
      valid: extraData !== undefined,
      data: extraData,
    };
  }

  const start = new Date(ref.getTime());
  start.setUTCDate(start.getUTCDate() - daysBack);
  return {
    preset: normalizedPreset,
    start: toIsoDate(start),
    end: toIsoDate(ref),
    valid: true,
    label: formatRangeDisplay(start, ref, locale),
    data: extraData ?? {
      preset: normalizedPreset,
      start: toIsoDate(start),
      end: toIsoDate(ref),
    },
  };
}

// ---- Roving tabindex navigation (F06) ----

/**
 * Computes the next focusable index for roving toolbar navigation, respecting
 * orientation, RTL direction, disabled items, Home/End, and wrapping.
 */
export function nextRovingIndex(
  items: readonly { disabled: boolean }[],
  currentIndex: number,
  key: string,
  axis: 'x' | 'y',
  direction: 'ltr' | 'rtl',
  wrap: boolean,
): number {
  const enabled = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0);
  if (enabled.length === 0) return -1;

  if (key === 'Home') return enabled[0]!;
  if (key === 'End') return enabled.at(-1)!;

  let step = 0;
  if (axis === 'x') {
    if (key === 'ArrowRight') step = direction === 'rtl' ? -1 : 1;
    else if (key === 'ArrowLeft') step = direction === 'rtl' ? 1 : -1;
  } else {
    if (key === 'ArrowDown') step = 1;
    else if (key === 'ArrowUp') step = -1;
  }
  if (step === 0) return -1;

  const pos = enabled.indexOf(currentIndex);
  if (pos === -1) return step > 0 ? enabled[0]! : enabled.at(-1)!;

  const nextPos = pos + step;
  if (nextPos < 0) return wrap ? enabled.at(-1)! : enabled[0]!;
  if (nextPos >= enabled.length) return wrap ? enabled[0]! : enabled.at(-1)!;
  return enabled[nextPos]!;
}

// ---- Typeahead and shortcuts (F07) ----

export interface ParsedShortcut {
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
  canonical: string;
}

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

  const mods: string[] = [];
  if (mod) mods.push('mod');
  if (ctrl) mods.push('ctrl');
  if (meta) mods.push('meta');
  if (alt) mods.push('alt');
  if (shift) mods.push('shift');
  mods.push(key);

  return {
    mod,
    ctrl,
    meta,
    alt,
    shift,
    key,
    canonical: mods.join('+'),
  };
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
      const record = raw as Record<string, unknown>;
      const value = fieldValue(record, fields?.value, 'value');
      const rawLabel = fieldValue(record, fields?.label, 'label');
      const label =
        typeof rawLabel === 'string'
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
      const priority =
        typeof rawPriority === 'number' && Number.isFinite(rawPriority)
          ? rawPriority
          : undefined;
      const rawPressed = fieldValue(record, fields?.pressed, 'pressed');

      const stringOrUndef = (k: string | undefined, fallback: string) => {
        const val = fieldValue(record, k, fallback);
        return typeof val === 'string' && val !== '' ? val : undefined;
      };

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

function syncOptAttr(el: Element, name: string, val: string | undefined): void {
  if (val === undefined) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== val) {
    el.setAttribute(name, val);
  }
}

function syncOptBool(el: Element, name: string, on: boolean): void {
  if (on) {
    if (!el.hasAttribute(name)) el.setAttribute(name, '');
  } else if (el.hasAttribute(name)) {
    el.removeAttribute(name);
  }
}

/**
 * Reconciles `<war-button data-war-group-option>` children in place by key,
 * minimizing DOM mutations for large lists and removing stale generated items.
 */
export function reconcileOptionButtons(
  host: HTMLElement,
  items: readonly NormalizedOption[],
  dataMap: WeakMap<HTMLElement, unknown>,
  managedAttr = 'data-war-group-option',
): HTMLElement[] {
  const existingByKey = new Map<string, HTMLElement>();
  const existing = [
    ...host.querySelectorAll<HTMLElement>(`:scope > war-button[${managedAttr}]`),
  ];
  for (const el of existing) {
    const key = el.getAttribute('data-war-group-key');
    if (key) existingByKey.set(key, el);
  }

  const doc = host.ownerDocument;
  const wantedNodes: HTMLElement[] = [];
  const used = new Set<HTMLElement>();

  for (const item of items) {
    let el = existingByKey.get(item.key);
    if (!el) {
      el = doc.createElement('war-button');
      el.setAttribute(managedAttr, '');
      el.setAttribute('data-war-group-key', item.key);
    }
    used.add(el);
    dataMap.set(el, item.data);

    if (el.textContent !== item.label) {
      // Preserve generated group decorator spans if any exist by updating text node or replacing when clean.
      const hasDecorators = el.querySelector(
        ':scope > [data-war-group-badge], :scope > [data-war-group-newtab], :scope > [data-war-group-check]',
      );
      if (!hasDecorators) {
        el.textContent = item.label;
      } else {
        const textNode = [...el.childNodes].find(
          (node) => node.nodeType === 3,
        );
        if (textNode) {
          if (textNode.textContent !== item.label)
            textNode.textContent = item.label;
        } else {
          el.prepend(doc.createTextNode(item.label));
        }
      }
    }

    const propEl = el as HTMLElement & { value?: unknown };
    if (!sameValue(propEl.value, item.value)) propEl.value = item.value;
    if (
      typeof item.value === 'string' ||
      typeof item.value === 'number' ||
      typeof item.value === 'boolean'
    ) {
      syncOptAttr(el, 'value', String(item.value));
    }

    syncOptBool(el, 'disabled', item.disabled);
    syncOptBool(el, 'soft-disabled', item.softDisabled);
    syncOptAttr(
      el,
      'pressed',
      item.pressed === undefined ? undefined : String(item.pressed),
    );
    syncOptBool(el, 'data-war-group-option-mixed', item.mixed);
    syncOptAttr(el, 'tooltip', item.tooltip);
    syncOptAttr(el, 'badge', item.badge);
    syncOptAttr(el, 'badge-label', item.badgeLabel);
    syncOptAttr(el, 'shortcut', item.shortcut);
    syncOptAttr(el, 'href', item.href);
    syncOptAttr(el, 'target', item.target);
    syncOptAttr(
      el,
      'data-priority',
      item.priority === undefined ? undefined : String(item.priority),
    );
    syncOptBool(el, 'data-group-section', item.section);
    syncOptAttr(el, 'aria-current', item.ariaCurrent);

    wantedNodes.push(el);
  }

  for (const el of existing) {
    if (!used.has(el)) el.remove();
  }

  // Reorder only mismatched positions to keep DOM writes minimal.
  let cursor = host.firstElementChild;
  for (const node of wantedNodes) {
    while (
      cursor &&
      !cursor.hasAttribute(managedAttr)
    ) {
      cursor = cursor.nextElementSibling;
    }
    if (cursor === node) {
      cursor = cursor.nextElementSibling;
    } else {
      host.insertBefore(node, cursor);
    }
  }

  return wantedNodes;
}

// ---- Persistence of choice (F09) ----

export interface PersistedChoiceEnvelope {
  v: 1;
  mode: string;
  values: unknown[];
  splitValue?: unknown;
  page?: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Safely resolves browser storage, returning `null` in private mode or when disabled. */
export function resolveStorage(
  kind: WarButtonGroupPersistStorage,
  win?: Window | null,
): StorageLike | null {
  if (kind === 'none' || !win) return null;
  try {
    const store = kind === 'session' ? win.sessionStorage : win.localStorage;
    if (!store) return null;
    const probe = '__war_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

/** Reads and validates a persisted choice envelope against the v1 schema. */
export function readPersistedChoice(
  storage: StorageLike | null,
  key: string | null | undefined,
): PersistedChoiceEnvelope | null {
  const cleanKey = key?.trim();
  if (!storage || !cleanKey) return null;
  try {
    const raw = storage.getItem(cleanKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;
    if (record.v !== 1) return null;
    if (typeof record.mode !== 'string') return null;
    if (!Array.isArray(record.values)) return null;
    if (
      record.page !== undefined &&
      (typeof record.page !== 'number' || !Number.isFinite(record.page))
    ) {
      return null;
    }
    return {
      v: 1,
      mode: record.mode,
      values: record.values,
      ...(record.splitValue !== undefined
        ? { splitValue: record.splitValue }
        : {}),
      ...(record.page !== undefined ? { page: record.page } : {}),
    };
  } catch {
    return null;
  }
}

/** Safely writes a persisted choice envelope. Returns `false` if storage fails. */
export function writePersistedChoice(
  storage: StorageLike | null,
  key: string | null | undefined,
  payload: PersistedChoiceEnvelope,
): boolean {
  const cleanKey = key?.trim();
  if (!storage || !cleanKey) return false;
  try {
    storage.setItem(cleanKey, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** Safely clears a persisted choice entry. */
export function clearPersistedChoice(
  storage: StorageLike | null,
  key: string | null | undefined,
): boolean {
  const cleanKey = key?.trim();
  if (!storage || !cleanKey) return false;
  try {
    storage.removeItem(cleanKey);
    return true;
  } catch {
    return false;
  }
}

// ---- Responsive toolbar priority integration (F10) ----

export interface ToolbarGroupMetric {
  id: string;
  width: number;
  priority: number;
  minWidth?: number;
}

/**
 * Evaluates responsive toolbar states (`expanded` | `compact` | `collapsed`)
 * for a set of toolbar groups using data-driven priority rules.
 */
export function evaluateToolbarGroups(
  groups: readonly ToolbarGroupMetric[],
  availableWidth: number,
  rules: readonly WarButtonGroupToolbarRule[] = [],
): Map<string, WarButtonGroupToolbarState> {
  const result = new Map<string, WarButtonGroupToolbarState>();
  if (groups.length === 0) return result;

  const ruleById = new Map<string, WarButtonGroupToolbarRule>();
  for (const rule of rules) {
    if (rule.id) ruleById.set(rule.id, rule);
  }

  for (const group of groups) result.set(group.id, 'expanded');

  if (!Number.isFinite(availableWidth) || availableWidth <= 0) {
    return result;
  }

  // Apply explicit maxWidth rules first.
  for (const group of groups) {
    const rule = ruleById.get(group.id);
    if (
      rule?.maxWidth !== undefined &&
      Number.isFinite(rule.maxWidth) &&
      availableWidth < rule.maxWidth
    ) {
      result.set(
        group.id,
        rule.collapse === 'compact' ? 'compact' : 'collapsed',
      );
    }
  }

  const widthOf = (): number =>
    groups.reduce((sum, g) => {
      const state = result.get(g.id) ?? 'expanded';
      if (state === 'collapsed') return sum;
      if (state === 'compact') {
        return sum + Math.max(0, g.minWidth ?? Math.round(g.width * 0.55));
      }
      return sum + Math.max(0, g.width);
    }, 0);

  if (widthOf() <= availableWidth) return result;

  // Sort lowest priority first; ties break by later position in toolbar.
  const order = groups
    .map((group, index) => {
      const rule = ruleById.get(group.id);
      const priority = Number.isFinite(rule?.priority)
        ? rule!.priority
        : Number.isFinite(group.priority)
          ? group.priority
          : 0;
      return { group, index, priority, rule };
    })
    .sort((a, b) => a.priority - b.priority || b.index - a.index);

  // First downgrade lowest-priority groups to compact if not already collapsed.
  for (const entry of order) {
    if (widthOf() <= availableWidth) break;
    if (result.get(entry.group.id) === 'expanded') {
      const target: WarButtonGroupToolbarState =
        entry.rule?.collapse === 'hide' || entry.rule?.collapse === 'overflow'
          ? 'collapsed'
          : 'compact';
      result.set(entry.group.id, target);
    }
  }

  // Next collapse remaining compact/expanded groups (except the highest priority one).
  for (let i = 0; i < order.length - 1; i++) {
    if (widthOf() <= availableWidth) break;
    const entry = order[i]!;
    if (result.get(entry.group.id) !== 'collapsed') {
      result.set(entry.group.id, 'collapsed');
    }
  }

  return result;
}

// ---- Analytics-free interaction payload (F11) ----

function sanitizePrimitive(
  value: unknown,
  redacted = false,
): string | number | boolean | null {
  if (redacted) return '[redacted]';
  if (value === null || value === undefined) return null;
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return typeof value === 'number' && !Number.isFinite(value) ? null : value;
  }
  const text = serialize(value);
  return text === '' ? null : text;
}

/**
 * Builds a strictly plain, JSON-serializable interaction event payload with
 * zero DOM references and zero network side effects.
 */
export function createInteractionPayload(input: {
  kind: WarButtonGroupInteractionKind;
  value: unknown;
  values: readonly unknown[];
  index: number;
  pattern: string;
  mode: string;
  source: 'pointer' | 'keyboard' | 'api';
  redacted?: boolean;
  timestamp?: number;
}): WarButtonGroupInteraction {
  const safeValues: (string | number | boolean)[] = [];
  if (!input.redacted) {
    for (const item of input.values) {
      const clean = sanitizePrimitive(item, false);
      if (clean !== null) safeValues.push(clean);
    }
  }
  return {
    kind: input.kind,
    value: sanitizePrimitive(input.value, input.redacted),
    values: safeValues,
    index: Number.isFinite(input.index) ? Math.floor(input.index) : -1,
    pattern: String(input.pattern || 'none'),
    mode: String(input.mode || 'action'),
    source: input.source,
    timestamp:
      typeof input.timestamp === 'number' && Number.isFinite(input.timestamp)
        ? input.timestamp
        : Date.now(),
  };
}
